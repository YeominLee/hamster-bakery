// PREVIEW must be the root URL of the game. No external requests or real user data.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const fixture=require('node:fs').readFileSync(__dirname+'/rank-fixture.mjs','utf8')
const base=process.env.PREVIEW
assert(base?.endsWith('/'),'Set PREVIEW to the bakery URL ending in /')
const engine=process.argv.includes('--webkit')?webkit:chromium
const standard='hb.studio.local.1',promise='hb.together.local.1'
;(async()=>{
 const b=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 const p=await b.newPage({viewport:engine===webkit?{width:390,height:844}:{width:360,height:740},
   isMobile:true,hasTouch:true,locale:engine===webkit?'ru':'ko',serviceWorkers:'block',reducedMotion:'reduce'})
 const errors=[]
 p.setDefaultTimeout(17000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',d=>d.accept())
 await p.route(/^https?:/,r=>{
  const url=r.request().url()
  if(url.startsWith('https://www.gstatic.com/firebasejs/'))
   return r.fulfill({body:fixture,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}})
  if(url.includes('/hb-insights.js'))return r.fulfill({body:'',contentType:'text/javascript'})
  return url.startsWith(base)?r.continue():r.abort()
 })
 const tap=q=>p.locator(q).tap()
 const enter=async()=>{await p.goto(base);await p.locator('#openShop').waitFor()}
 const read=key=>p.evaluate(k=>localStorage.getItem(k),key)
 const cloud=()=>p.evaluate(()=>JSON.parse(JSON.parse(localStorage.getItem('hb.tour.fixture'))['saves/local-demo-baker'].payload))
 try{
  await enter()
  assert.equal(await p.evaluate(()=>bakeryReleases[0].build),73)
  await p.evaluate(([ordinary,extra])=>{
   const old={...s,gold:7821,orders:12,bread:8,stock:[...s.stock],syncRev:'before',bakeryName:'Baker',bakeryHidden:true}
   old.stock[0]=8
   old.memories.counter.people[1].heart=35
   delete old.sunset
   localStorage.setItem(ordinary,JSON.stringify({...old,gold:210}))
   localStorage.setItem(extra,JSON.stringify({...old,gold:320,sunset:{calendar:1,guide:'off',labels:true}}))
   localStorage.setItem(scopeKey('local-demo-baker'),JSON.stringify(old))
   localStorage.setItem('hb.tour.fixture',JSON.stringify({'saves/local-demo-baker':{payload:JSON.stringify(old)}}))
  },[standard,promise])
  const original=await read(standard),other=await read(promise)
  await enter()
  assert.match(await p.innerText('#openShop'),/210/)
  await tap('.promiseSwitch')
  assert.match(await p.innerText('#openShop'),/320/)
  await tap('.promiseSwitch')
  await tap('#openShop')
  assert.equal(await p.evaluate(()=>s.gold),210)
  assert.equal(await read(promise),other)
  await p.goto(base+'season2/')
  await p.waitForURL(base+'?save=promise')
  // pagehide advances the previous bakery clock one last time.
  const afterDay=await read(standard)
  assert.equal(JSON.parse(afterDay).gold,210)
  await tap('#openShop')
  assert.deepEqual(await p.evaluate(()=>[s.gold,s.sunset.labels,s.sunset.guide]),[320,true,'off'])
  assert.equal(await read(standard),afterDay)
  await enter()
  const afterNight=await read(promise)
  assert.equal(JSON.parse(afterNight).gold,320)
  await tap('#promiseLogin')
  await p.fill('#gateMail','user@example.invalid')
  await p.fill('#gatePass','local-test-only')
  await p.evaluate(()=>window.rankTest={authError:true})
  await tap('#authenticate')
  await p.locator('#authenticate:enabled').waitFor()
  assert(await p.evaluate(()=>!home.active&&!scopeUid&&!!$('gateMessage').textContent))
  await p.evaluate(()=>window.rankTest={})
  await tap('#authenticate')
  const ready=()=>p.waitForFunction(()=>home.active&&!home.guest&&scopeUid==='local-demo-baker'&&social.user?.uid===scopeUid&&!!$('syncNotice').textContent)
  await ready()
  assert.deepEqual(await p.evaluate(()=>[s.gold,s.orders,s.stock[0],s.memories.counter.people[1].heart,s.sunset.paid.length,!document.getElementById('socialShow').hidden]),[7821,12,8,35,42,true])
  await p.evaluate(async()=>{s.gold+=2;s.sunset.labels=true;save();await bakerySync.run()})
  const saved=await cloud()
  assert.equal(saved.gold,7823)
  assert.equal(saved.sunset.labels,true)
  assert.equal(saved.bakeryHidden,true)
  await p.reload()
  await ready()
  assert.equal(await p.locator('#togetherWelcome[open]').count(),0)
  assert.deepEqual(await p.evaluate(()=>[s.gold,s.sunset.labels]),[7823,true])
  await p.evaluate(async()=>{
   const store=JSON.parse(localStorage.getItem('hb.tour.fixture')),k='saves/local-demo-baker'
   store[k].payload=JSON.stringify({...JSON.parse(store[k].payload),syncRev:'newer-device',gold:8876})
   localStorage.setItem('hb.tour.fixture',JSON.stringify(store))
   await bakerySync.run()
  })
  assert.equal((await cloud()).gold,8876)
  assert.equal(await p.evaluate(()=>s.gold),7823)
  async function loadBackup(){
   await tap('#storefront .menu')
   await tap('#menuDrawer .menuAccount')
   await tap('#socialRestore')
   await p.waitForFunction(()=>s.gold===8876)
   await p.evaluate(()=>bakerySync.run())
  }
  await loadBackup()
  assert.deepEqual(await p.evaluate(()=>[s.gold,s.sunset.labels,JSON.parse(localStorage.getItem(saveScope+'-before-cloud-restore')).gold]),[8876,true,7823])
  // A browser with only the cloud copy must not replace it with a level-one save.
  await p.context().addInitScript(()=>{
   if(window===top&&sessionStorage.getItem('deviceTest')==='next'){
    localStorage.removeItem('hamster-bakery-web-v01-account-local-demo-baker')
    sessionStorage.removeItem('deviceTest')
   }
  })
  await p.evaluate(()=>sessionStorage.setItem('deviceTest','next'))
  await p.reload();await ready()
  assert.equal((await cloud()).gold,8876)
  if(await p.evaluate(()=>s.gold!==8876))await loadBackup()
  assert.deepEqual(await p.evaluate(()=>[s.gold,s.orders,s.sunset.labels,s.stock[0]]),[8876,12,true,8])
  assert.equal(await read(standard),afterDay)
  assert.equal(await read(promise),afterNight)
  assert.equal(JSON.parse(original).orders,JSON.parse(afterDay).orders)
  assert.deepEqual(errors,[])
  console.log(engine.name(), 'two saves, old bookmark, invalid login, account, sync, reload, conflict, restore, pre-restore backup OK')
 }catch(e){console.error(errors,await p.title());throw e}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
