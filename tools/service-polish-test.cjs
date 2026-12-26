// Local or private preview only. Exercise real controls with an isolated guest save.
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {pathToFileURL}=require('node:url')
const {work,guestBake,handOver,decorateCake}=require('../gesture-test.cjs')
const url=process.env.BAKE_PREVIEW||pathToFileURL(process.cwd()+'/index.html').href
const engine=process.argv.includes('--webkit')?webkit:chromium
async function test(){
 const b=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  const p=await b.newPage({locale:'ko-KR',isMobile:true,hasTouch:true,serviceWorkers:'block',viewport:{width:390,height:844},reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(12000)
  await p.route(/^https?:/,r=>r.request().url().startsWith(url)?r.continue():r.abort())
  const tap=q=>p.locator(q).first().tap(),which=()=>p.evaluate(()=>$('pagePick').value)
  const snap=id=>p.screenshot({path:'output/polish-'+engine.name()+'-'+id+'.png'})
  await p.goto(url);await require('./first-visit.cjs')(p);await tap('#trial')
  for(const [width,height] of [[320,568],[360,780],[390,844]]){
   await p.setViewportSize({width,height})
   await p.waitForSelector('#storefront .frontRail')
   await p.evaluate(async()=>{
    await document.fonts.ready
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
   })
   const rail='#storefront .frontRail '
   assert.equal(await p.locator(rail+'.railDot').count(),4)
   if(width===390)await snap('home')
   const rect=await p.locator(rail+'button:last-child').boundingBox()
   const x=width===320?216:width===390?251:width/2+56
   assert(x>=rect.x&&x<rect.x+rect.width,'arrow hit box '+width+' '+JSON.stringify(rect))
   await p.touchscreen.tap(x,rect.y+rect.height/2)
   await p.waitForFunction(()=>$('pagePick').value==='collect:0')
   assert.equal(await which(),'collect:0','arrow at '+width)
   await tap('#forwardDot')
   assert.equal(await which(),'attic:0')
   await p.evaluate(()=>document.fonts.ready)
   assert(await p.evaluate(()=>{
    const dock=$('bottomBar').getBoundingClientRect().top
    return [...$('roomItems').children].slice(0,5).every(item=>{
     const r=item.getBoundingClientRect()
     return r.left>=0&&r.right<=innerWidth&&r.bottom<=dock&&r.height>=44
    })
   }),'furniture visible at '+width)
   if(width===320)await snap('attic')
   await tap('#photoMode');await p.keyboard.press('Tab')
   assert(await p.evaluate(()=>document.activeElement===$('roomScene')))
   await p.keyboard.press('Escape')
   await tap('#routeHome')
   await tap(rail+'button:first-child')
   assert.equal(await which(),'collect:6')
   await tap('#routeHome')
   await tap(rail+'.railDot:nth-child(4)')
   assert.equal(await which(),'attic:0')
   await tap('#routeHome')
  }
  await tap('#storefront .spot-oven')
  assert.match(await p.innerText('.stationBenefit'),/3\.200 → 3\.178/)
  await snap('upgrade')
  await tap('.stationClose')
  const hit=async q=>{
   // Sample the visible cue and dough in the same animation frame. A second
   // layout round trip on mobile WebKit can consume the entire green beat.
   const point=await p.waitForFunction(selector=>{
    const cue=document.querySelector(selector)
    if(!cue||getComputedStyle(cue).visibility!=='visible')return false
    const r=cue.getBoundingClientRect(),a=document.getElementById('workArt').getBoundingClientRect()
    if(!r.width||!r.height||!a.width||!a.height)return false
    return [a.x+a.width/2,a.y+a.height/2]
   },q.replace(/:visible$/,''))
   const [x,y]=await point.jsonValue()
   await p.touchscreen.tap(x,y)
   await point.dispose()
  }
  const days=[]
  for(const [n,i] of [0,7,9].entries()){
   if(!n)await guestBake(p)
   else{
    await tap('.receiptNext')
    await p.waitForSelector('.startGuestBake')
    if(n===1)assert.match(await p.innerText('.serviceBonus'),/토핑 4초 안에 정답 \+80 G/)
    if(n===2){
     const line=await p.innerText('.serviceBonus')
     assert.match(line,/시식 수제 수당 36 G.*케이크 ×3.*피버 ×3/)
     assert.match(line,/완벽 예상 977 G/)
     await snap('cake')
    }
    await tap('.startGuestBake')
   }
   assert.equal(await p.evaluate(()=>s.kitchenRecipe),i)
   days.push(await p.evaluate(()=>counter.portrait(order(s.activeOrder),false)))
   if(n)await tap('#ingredientHint')
   for(let j=0;j<14&&await p.locator('#ingredientButtons .wanted').count();j++)await tap('#ingredientButtons .wanted')
   await tap('#specialBakeButton')
   assert.equal(await p.evaluate(()=>kneadGoal()),n===0?2:4)
   if(!n){
    for(let beat=1;beat<=2;beat++){
     // A heavily loaded browser may deliver pointerup after a beat.
     // Wait for a fresh window rather than crediting a missed beat.
     for(let j=0;j<3&&await p.evaluate(()=>s.fest.batch.beats)<beat;j++){
      await hit('#breadSignal[data-mode=now]:visible')
     }
     assert.equal(await p.evaluate(()=>s.fest.batch.beats),beat)
    }
   }
   if(n===1)await snap('cookie')
   for(let k=0;k<12&&await p.evaluate(()=>s.kitchenStage===1||s.kitchenStage===2&&s.kitchenHits<shapeGoal());k++)await work(p)
   if(!n)await hit('#breadSignal[data-mode=now]:visible')
   else await tap('#specialBakeButton')
   await p.waitForSelector('#heatControl.idealHeat')
   if(!n){
    await p.waitForTimeout(1400)
    assert(await p.isVisible('#heatControl.idealHeat'))
    await snap('heat')
   }
   await hit('#heatControl.idealHeat')
   assert.equal(await p.evaluate(()=>s.fest.heat),2)
   if(i===9)await decorateCake(p)
   await p.waitForSelector('#finishChoices button:enabled')
   const top=!n?1:await p.evaluate(()=>festival.target())
   await tap('#finishChoices button:nth-child('+(top+1)+')')
   await handOver(p)
   await p.waitForSelector('#serviceFloor',{state:'detached'})
   console.log('delivery',await p.evaluate(()=>[s.orders,s.gold,s.fest.chain,s.fest.fever,s.fest.batch.grade]))
   assert.equal(await p.evaluate(()=>s.orders),n+1)
   if(!n){
    assert.equal(await p.locator('.tourOffer').count(),0)
    assert.match(await p.innerText('.skillResult'),/4\/4.*\+2/)
    assert.equal(await p.evaluate(()=>s.gold),104)
    await snap('receipt')
    await p.waitForSelector('.tourOffer')
    await tap('.tourLater')
   }
   if(n===2){
    assert.match(await p.innerText('.craftFactors'),/89 G.*피버 ×3.*케이크 ×3 = 801 G/)
    await snap('payout')
    assert(await p.evaluate(()=>{
     const bottom=document.querySelector('.celebrate-card').getBoundingClientRect().bottom
     return ['.receiptHome','#celebrateClose','.receiptNext','.dayGift'].every(q=>{
      const box=document.querySelector(q)?.getBoundingClientRect()
      return box&&box.height>=44&&box.bottom<=bottom
     })
    }),'all day-one cake actions visible before scrolling')
   }
  }
  assert.equal(new Set(days).size,3)
  const read=()=>p.evaluate(()=>[s.orders,s.gold,s.stock,s.orderIds,s.memories.tori.rows])
  const saved=await read()
  assert.equal(saved[1],1404)
  await p.reload();await tap('#resumeBakery')
  assert.deepEqual(await read(),saved)
  assert.deepEqual(errors,[])
  console.log(engine.name(),'3 sizes, room, arrows, oven, 3 orders, 3 faces, 1404 G and reload OK')
 }finally{await b.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
