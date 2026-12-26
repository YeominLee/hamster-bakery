// Offline Firebase API fixture. Never connects to the live project.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const fixture=require('node:fs').readFileSync(__dirname+'/rank-fixture.mjs','utf8')
const engine=process.argv.includes('--webkit')?webkit:chromium
const login=process.argv.includes('--login')
const preview=process.env.RANK_PREVIEW
const privacy=process.argv.includes('--privacy')&&!preview&&login
const locale=process.argv[2]||'ko'
const tag='rank-'+locale+(login?'-login':'-join')+(preview?'-preview':'')
async function test(){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 const errors=[]
 const [width,height]=({ko:[390,844],en:[360,640],ru:[320,568]})[locale]
 const p=await browser.newPage({viewport:{width,height},locale,isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'})
 const tap=q=>p.locator(q).tap()
 const snap=n=>p.screenshot({path:'output/'+tag+'-'+n+'.png'})
 const visible=q=>p.locator(q).waitFor({state:'visible'})
 const money=()=>p.evaluate(()=>s.gold)
 const mark=async q=>{
  await visible(q+'.tourMark')
  assert.equal(await p.locator(q).evaluate(el=>getComputedStyle(el).outlineStyle),'solid')
 }
 const start=async()=>{
  await tap('#storefront .menu')
  await tap('#menuDrawer .rankLink')
 }
 p.setDefaultTimeout(6200)
 p.on('pageerror',e=>errors.push(e.message))
 await p.route(/^https?:/,route=>{
  const url=route.request().url()
  if(preview&&url.startsWith(preview))return route.continue()
  if(!preview&&url.startsWith('https://www.gstatic.com/firebasejs/'))
   return route.fulfill({body:fixture,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}})
  return route.abort()
 })
 try{
  await p.goto(preview||pathToFileURL(process.cwd()+'/index.html').href);await require('./first-visit.cjs')(p)
  await tap('#trial')
  await start()
  await mark('.rankLesson .rankAction')
  await snap('offer')
  await tap('.rankLesson .rankSkip')
  assert(await p.evaluate(()=>home.guest&&!s.rankTourDone))
  await p.evaluate(()=>{s.gold=317;save()})
  if(privacy)await p.evaluate(()=>{
   const uid='local-demo-baker'
   const payload=JSON.stringify({...s,gold:0,rankTourDone:false,syncRev:'seed',bakeryHidden:true})
   localStorage.setItem(scopeKey(uid),payload)
   localStorage.setItem('hb.tour.fixture',JSON.stringify({['saves/'+uid]:{payload}}))
  })
  await start()
  await tap(login?'.rankLesson .rankAlt':'.rankLesson .rankAction')
  await visible('.rankGate')
  await snap('form')
  if(!preview){
   await mark('#gateMail')
   await p.fill('#gateMail','baker@example.invalid')
   await mark('#gatePass')
   await p.fill('#gatePass','fixture-only')
  }
  await mark('#authenticate')
  if(privacy){
   await p.evaluate(()=>window.rankTest={authError:true})
   await tap('#authenticate')
   await visible('#gateMessage:not(:empty)')
   assert(await p.evaluate(()=>!home.active&&!s.rankTourDone))
   await p.evaluate(()=>window.rankTest={})
  }
  await tap('#authenticate')
  await mark('#rankNickname')
  assert.equal(await money(),login?0:317)
  const base=await money()
  await snap('nick')
  await p.fill('#rankNickname','A')
  await tap('.rankLesson .rankAction')
  await visible('.rankError:not(:empty)')
  await p.fill('#rankNickname','Bori 7')
  await mark('.rankLesson .rankAction')
  await tap('.rankLesson .rankAction')
  await p.waitForSelector('#rankNickname',{state:'detached'})
  await mark('.rankLesson .rankAction')
  if(privacy){
   const hidden=()=>p.evaluate(()=>!JSON.parse(localStorage.getItem('hb.tour.fixture'))['profiles/'+scopeUid])
   assert(await hidden())
   await tap('.rankLesson .rankSkip')
   assert(await hidden())
   await start()
   await p.fill('#rankNickname','Bori 7')
   await tap('.rankLesson .rankAction')
   await p.waitForSelector('#rankNickname',{state:'detached'})
   assert(await hidden())
   await tap('.rankLesson .rankAction')
   await p.waitForFunction(()=>document.querySelector('.rankPhase').textContent.startsWith('3/3'))
   assert(!await hidden())
  }
  assert.equal(await money(),base)
  await snap('check')
  const check='.rankLesson .rankAction'
  if(!preview){
   for(const fault of ['cached','missing','stranger','offline','deny']){
    await p.evaluate(k=>window.rankTest={[k]:true},fault)
    await tap(check)
    await p.waitForFunction(()=>!document.querySelector('.rankLesson .rankAction').disabled&&!!document.querySelector('.rankError').textContent)
    assert.equal(await money(),base,fault)
    assert.equal(await p.evaluate(()=>!!s.rankTourDone),false)
   }
   if(privacy){
    const remote=await p.evaluate(()=>{
     window.rankTest={}
     const k='hb.tour.fixture',raw=localStorage.getItem(k),docs=JSON.parse(raw),doc=docs['saves/'+scopeUid]
     doc.payload=JSON.stringify({...JSON.parse(doc.payload),syncRev:'another-device',gold:9876})
     localStorage.setItem(k,JSON.stringify(docs))
     return raw
    })
    await tap(check)
    assert(await p.evaluate(()=>JSON.parse(JSON.parse(localStorage.getItem('hb.tour.fixture'))['saves/'+scopeUid].payload).gold===9876))
    assert.equal(await money(),base)
    await p.evaluate(raw=>{localStorage.setItem('hb.tour.fixture',raw);window.rankTest={hold:true}},remote)
    await tap(check)
    await p.waitForFunction(()=>!!window.continueRank)
    await p.evaluate(()=>{social.seq++;social.user={uid:'other-account'};window.continueRank()})
    await p.waitForSelector('.rankLesson',{state:'detached'})
    assert.equal(await money(),base)
    await p.evaluate(()=>{social.seq++;social.user=social.auth.currentUser;window.rankTest={}})
    await start()
    await p.fill('#rankNickname','Bori 7')
    await tap('.rankLesson .rankAction')
    await p.waitForSelector('#rankNickname',{state:'detached'})
   }
   await p.evaluate(()=>window.rankTest={ahead:74})
  }
  await p.locator(check).evaluate(b=>{b.click();b.click()})
  await p.waitForFunction(()=>s.rankTourDone)
  assert.equal(await money(),base+200)
  assert.match(await p.innerText('.rankPhase'),preview?/#1 \/ 1/:/#75 \/ 75/)
  await snap('paid')
  assert(await p.evaluate(()=>{
   const docs=JSON.parse(localStorage.getItem('hb.tour.fixture'))
   const player=JSON.parse(docs['saves/'+scopeUid].payload)
   const profile=docs['profiles/'+scopeUid]
   return player.gold===s.gold&&player.rankTourDone===true&&profile.nick==='Bori 7'&&!('rankTourDone' in profile)
  }))
  await tap(check)
  await visible('#socialMyRank')
  await snap('board')
  if(!preview)assert(!await p.locator('#socialBoard').getByText('Bori 7',{exact:false}).count())
  if(privacy){
   // An older device cannot collect again by clearing its local flag.
   await p.evaluate(async()=>{
    delete s.rankTourDone
    const o=s,proof=await socialRank(true)
    const result=await bakerySync.run('rankReward',{...proof,owner:o})
    if(!result.claimed||!s.rankTourDone)throw Error('duplicate claim')
   })
   assert.equal(await money(),base+200)
  }
  await p.reload();await visible('#storefront .menu')
  await tap('#storefront .menu')
  assert(!await p.isVisible('#menuDrawer .rankLink'))
  assert.equal(await money(),base+200)
  assert.deepEqual(errors,[])
  console.log(tag,'opt-in, auth, nickname, rank, one payment, reload, no page errors')
 }catch(e){console.error(errors);await snap('failure').catch(()=>{});throw e}
 finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
