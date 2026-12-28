// Isolated mobile profiles. The only network allowed is the selected private build.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const {work}=require('../gesture-test.cjs')
const url=process.env.BAKE_PREVIEW||require('node:url').pathToFileURL(process.cwd()+'/index.html').href
async function test(engine,locale,width,height){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 const account=process.argv.includes('--account')
 const short=locale.slice(0,2),tag=engine.name()+'-'+short+(account?'-mock':'')
 const errors=[]
 let p
 try{
  p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,locale,serviceWorkers:'block',
   reducedMotion:short==='ko'?'no-preference':'reduce'})
  p.setDefaultTimeout(6500)
  p.on('pageerror',e=>errors.push(e.message))
  await p.route(/^https?:/,r=>r.request().url().startsWith(url)?r.continue():r.abort())
  const snap=async name=>{
   await p.evaluate(async()=>Promise.all(document.getAnimations().filter(a=>a.effect?.getComputedTiming().endTime<=500).map(a=>a.finished.catch(()=>{}))))
   await p.evaluate(async()=>{
    await document.fonts.ready
    await Promise.all([...document.images].filter(el=>el.getClientRects().length&&el.getBoundingClientRect().top<innerHeight&&el.getBoundingClientRect().bottom>0).map(el=>el.decode().catch(()=>{})))
   })
   await p.screenshot({path:'output/tour-'+tag+'-'+name+'.png'})
  }
  const tap=q=>p.locator(q).tap()
  const mark=async q=>{
   const target=p.locator(q)
   await target.waitFor({state:'visible'})
   const style=await target.evaluate(el=>{
    const c=getComputedStyle(el)
    return [c.outlineStyle,c.outlineWidth,c.animationName]
   })
   assert.deepEqual(style,['solid','3px',short==='ko'?'lessonPulse':'none'],q)
  }
  const signIn=()=>p.evaluate(()=>{
   const user={uid:'mock-tour-player'}
   switchSaveScope(user.uid)
   social.user=user
   home.session(user)
  })
  const resume=async()=>{await p.reload();if(account)await signIn();else await tap('#resumeBakery')}
  await p.goto(url);await require('./first-visit.cjs')(p)
  if(account)await signIn()
  else{await mark('#trial');await tap('#trial')}
  await mark('#storefront .accept');await tap('#storefront .accept')
  await mark('.startGuestBake');await tap('.startGuestBake')
  await mark('#ingredientButtons .tourMark')
  await p.waitForFunction(()=>document.querySelectorAll('#ingredientButtons img').length===8&&[...document.querySelectorAll('#ingredientButtons img')].every(el=>el.naturalWidth>0))
  await snap('mix')
  await tap('#ingredientButtons button:nth-child(2)')
  await mark('#undoMix')
  assert.equal(await p.locator('#ingredientButtons .tourMark').count(),0)
  await tap('#undoMix')
  await mark('#ingredientButtons .tourMark')
  assert.equal(await p.locator('#undoMix.tourMark').count(),0)
  for(let i=0;i<4;i++)await tap('#ingredientButtons .tourMark')
  assert.equal(await p.locator('#ingredientButtons .tourMark').count(),0)
  await mark('#specialBakeButton');await tap('#specialBakeButton')
  for(let i=0;i<8&&await p.evaluate(()=>s.kitchenStage===1||s.kitchenStage===2&&s.kitchenHits<shapeGoal());i++){
   await mark('#workArt')
   await work(p)
  }
  // Use the real touch point immediately on the cue. Locator.tap can wait for
  // animation stability past the bonus window, especially on mobile WebKit.
  const hitBread=async signal=>{
   await p.waitForSelector(signal)
   const b=await p.locator('#workArt').boundingBox()
   await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2)
  }
  await hitBread('#breadSignal[data-mode=now]:visible')
  assert(await p.evaluate(()=>s.kitchenStage===3&&s.fest.batch.proof))
  await hitBread('#heatControl.idealHeat')
  assert.equal(await p.evaluate(()=>s.fest.heat),2)
  await p.waitForSelector('#finishChoices .tourMark:enabled,#finishChoices.tourMark button:enabled')
  if(await p.evaluate(()=>tori.active())){
   assert.equal(await p.locator('#finishChoices.tourMark button:enabled').count(),3)
   assert.equal(await p.locator('#finishChoices button.tourMark').count(),0)
   await tap('#finishChoices button:nth-child(2)')
  }else await tap('#finishChoices .tourMark')
  for(let i=0;i<2;i++){
   await mark('.wrapAction');await tap('.wrapAction')
  }
  await p.waitForSelector('#serviceFloor',{state:'detached'})
  await mark('.tourAccept')
  await snap('question')
  assert.equal(await p.evaluate(()=>s.orders),1)
  const initial=await p.evaluate(()=>s.gold)
  assert(!(await p.isVisible('#menuDrawer')))
  if(short==='ru'){
   await tap('.tourLater')
   assert.equal(await p.evaluate(()=>menuTour.running()),false)
   await tap('.receiptHome')
   await tap('#storefront .menu')
   await tap('.tourLink')
  }else await tap('.tourAccept')
  const visible=()=>p.locator('#menuDrawer[open] .menuItem.tourMark:visible')
  const total=await p.evaluate(()=>home.categories().flatMap(g=>g.items).length+3)
  assert.equal(total,account?28:25)
  const seen=new Set()
  const read=()=>p.evaluate(()=>[s.gold,s.menuTour.seen.length,s.menuTour.complete])
  for(let i=1;i<=total;i++){
   const object=['character','spot-oven','spot-shelf','spot-trophy','spot-calendar'][i-1]
   const target=object?'#storefront .'+object:'#menuDrawer .tourMark'
   if(!object)await visible().waitFor()
   await mark(target)
   const id=object?['manage','orders:1','orders:0','contest:0','daily:0'][i-1]:await visible().evaluate(el=>el.dataset.route)
   assert(!seen.has(id),id)
   if(i===1||i===15)await snap('menu'+i)
   if(i===1&&account){
    // Holding a pet through the nuzzle must still count, without a second reward on release.
    await p.locator(target).click({delay:560})
   }else await tap(target)
   if(i===2||i===3){
    await p.waitForSelector('#shopSheet[open]')
    assert.equal(await p.getAttribute('#shopSheet','data-station'),i===2?'oven':'shelf')
    await mark('.stationClose')
    await tap('.stationClose')
   }
   seen.add(id)
   await p.waitForSelector('.tourNote .tourMore:visible')
   const current=await p.evaluate(()=>$('pagePick').value)
   assert.equal(current,i<=3?'bakery:0':id)
   assert.deepEqual(await read(),[initial+i*10+(i===total?100:0),i,i===total],id)
   const fit=await p.locator('.tourMore').evaluate(el=>{
    const b=el.getBoundingClientRect()
    return document.documentElement.scrollWidth<=innerWidth+1&&b.height>=44&&b.top>=0&&b.bottom<=innerHeight&&el.contains(document.elementFromPoint(b.left+b.width/2,b.top+12))
   })
   assert(fit,'next button '+id)
   if(id==='collect:4'||id==='collect:6'){
    const root=id==='collect:4'?'#tales':'#pages'
    const invitation=p.locator(root+' .breakfastHint')
    assert.equal(await invitation.locator('.morningStamps span').count(),7)
    assert.equal(await invitation.locator('.today').innerText(),'1')
    assert(await invitation.locator('img').evaluate(img=>img.width>0&&img.width<=78))
    assert(await p.isVisible(root+' .replyPreview'))
   }
   if(i===1||i===12||i===total)await snap('page'+i)
   if(i===2){
    const prev=await read()
    await tap('.tourMore')
    await tap('#storefront .spot-oven')
    await tap('.stationClose')
    assert.deepEqual(await read(),prev)
    await tap('.tourNote .tourPause')
    assert.equal(await p.isVisible('.tourNote'),false)
    await resume()
    assert.deepEqual(await read(),prev)
    await tap('#storefront .menu')
    assert(await p.locator('.tourLink').evaluate(el=>getComputedStyle(el).backgroundColor==='rgb(65, 108, 84)'&&el.getBoundingClientRect().bottom<=innerHeight))
    await snap('resume')
    await tap('.tourLink')
   }else await tap('.tourMore')
  }
  await resume()
  assert.deepEqual(await read(),[initial+total*10+100,total,true])
  await tap('#storefront .menu')
  assert.equal(await p.isVisible('.tourLink'),false)
  assert.deepEqual(errors,[])
  console.log(tag,'full order, choice, '+total+' menus, pause/reload, duplicate guard, completion +'+(total*10+100)+' G')
 }catch(e){
  console.log(errors)
  if(p)await p.screenshot({path:'output/tour-fail-'+tag+'.png'}).catch(()=>{})
  throw e
 }finally{await browser.close()}
}
const lang=process.argv[2]||'ko'
test(process.argv.includes('--webkit')?webkit:chromium,...({ko:['ko-KR',390,844],ru:['ru-RU',320,568],en:['en-US',360,640]})[lang])
 .catch(e=>{console.error(e);process.exitCode=1})
