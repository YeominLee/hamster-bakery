// Chrome uses native emulated touch. WebKit uses DOM touch sequences for swipes.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {guestBake,work,handOver}=require('../gesture-test.cjs')
async function run(engine){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 const id=engine.name()
 try {
  const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},locale:'ko-KR'})
  await p.route(/^https?:/,r=>r.abort())
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  p.setDefaultTimeout(8000)
  const tap=sel=>p.locator(sel).first().tap()
  const snap=async key=>{
   await p.waitForTimeout(370)
   await p.screenshot({path:'output/nav-'+id+'-'+key+'.png'})
  }
  const client=engine===chromium?await p.context().newCDPSession(p):null
  const swipe=async(dx,dy=0,y=291)=>{
   const positions=Array.from({length:8},(_,i)=>({x:195+(i/7-.5)*dx,y:y+dy*i/7}))
   if(client){
    for(const [i,pos] of positions.entries())await client.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[pos]})
    await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   }else await p.evaluate(path=>{
    const t=document.elementFromPoint(path[0].x,path[0].y)
    for(const [i,pos] of [...path,path.at(-1)].entries()){
     const ev=new Event(i===path.length?'touchend':i?'touchmove':'touchstart',{bubbles:true,cancelable:true,composed:true})
     ev.changedTouches=[{clientX:pos.x,clientY:pos.y}]
     ev.touches=i===path.length?[]:ev.changedTouches
     t.dispatchEvent(ev)
    }
   },positions)
   await p.waitForTimeout(275)
  }
  await p.goto(pathToFileURL(process.cwd()+'/index.html').href);await require('./first-visit.cjs')(p)
  await tap('#trial')
  const checkArrows=async selector=>{
   const rail=p.locator(selector)
   assert(await rail.isVisible(),selector)
   assert(await rail.evaluate(el=>{
    const arrows=Array.from(el.querySelectorAll('.navArrow'))
    return arrows.length===2&&arrows.every(a=>{
     const box=a.getBoundingClientRect()
     const parent=a.parentElement
     return box.width>=22&&box.height>=10&&box.x>=0&&box.right<=innerWidth+1&&
      parent.scrollWidth<=parent.clientWidth+1&&a.getAttribute('aria-hidden')==='true'
    })
   }),selector+' arrow alignment')
  }
  await checkArrows('#storefront .frontRail')
  const which=()=>p.evaluate(()=>$('pagePick').value)
  await swipe(28)
  await swipe(63,93)
  assert.equal(await which(),'bakery:0')
  for(const [k,dest] of ['collect:0','attic:0','collect:6','bakery:0','collect:6','attic:0','collect:0','bakery:0'].entries()){
   await swipe(k<4?154:-154)
   assert.equal(await which(),dest,id+' swipe '+k)
   if(dest!=='bakery:0'){
    assert(await p.isVisible('#pager.tabRail'))
    await checkArrows('#pager')
    assert.equal(await p.locator('#beads button').count(),4)
    assert.equal(await p.evaluate(()=>[...$('dock').children].findIndex(el=>el.ariaPressed==='true')===[...$('beads').children].findIndex(el=>el.ariaCurrent==='page')),true)
   }
  }
  assert(await p.evaluate(()=>!s.job&&s.gold===0&&s.orders===0))
  await tap('#storefront .menu')
  await snap('menu')
  assert.equal(await p.locator('#storeReturn,.manageShop,[data-route^="orders:"]').count(),0)
  assert.equal(await p.locator('#storefront .spot').count(),4)
  assert.equal(await p.locator('#menuDrawer summary').count(),4)
  for(const [j,route] of ['bakery:1','collect:5','interior:0','daily:0'].entries()){
   if(j)await p.locator('#menuDrawer summary').nth(j).tap()
   await tap('[data-route="'+route+'"]')
   assert.equal(await which(),route)
   assert(!await p.isVisible('#menuDrawer')&&!await p.isVisible('#pagePick'))
   await tap('#pageBar .routeMenu')
  }
  await tap('.dismissMenu')
  await tap('#routeHome')
  await tap('#storefront .accept')
  await p.waitForSelector('.startGuestBake')
  await snap('hall')
  await checkArrows('.serviceWay')
  const ledger=()=>p.evaluate(()=>[s.gold,s.orders,s.memories.counter.rep,s.orderIds,s.sold])
  const wait=await ledger()
  await swipe(-160)
  assert(await p.isHidden('#serviceFloor'))
  assert.deepEqual(await ledger(),wait)
  assert(await p.isVisible('#storefront .character'))
  await guestBake(p)
  for(let i=0;i<12&&await p.locator('#ingredientButtons .wanted').count();i++)await tap('#ingredientButtons .wanted')
  await tap('#specialBakeButton')
  for(let i=0;i<14&&await p.evaluate(()=>s.kitchenStage<3);i++)await work(p)
  await tap('#plainFinish')
  await handOver(p)
  await snap('receipt')
  await checkArrows('.receiptWay')
  const paid=await ledger()
  await tap('#celebrateClose')
  await snap('plate')
  await checkArrows('.benchWay')
  await swipe(-156)
  assert(await p.isVisible('.receiptHome'))
  await tap('.receiptHome')
  await p.waitForSelector('#storefront .character')
  assert.deepEqual(await ledger(),paid)
  for(const lang of ['ko','en','ru']){
   await p.evaluate(l=>{
    $('language').value=l;$('language').onchange()
    s.gold=3491484997649;render();$('celebrate').hidden=true
   },lang)
   for(const [width,height] of [[320,568],[360,740],[390,844],[430,932],[1280,820]]){
    await p.setViewportSize({width,height})
    await p.waitForTimeout(140)
    const sizes=await p.evaluate(()=>{
     const root=$('storefront').shadowRoot
     const gold=root.querySelector('.gold span'),rail=root.querySelector('.frontRail')
     return [gold.textContent,gold.scrollWidth<=gold.clientWidth+1,rail.offsetHeight<=25,
      document.documentElement.scrollWidth<=innerWidth+1,root.querySelector('.accept').getBoundingClientRect().bottom<=rail.getBoundingClientRect().top+1]
    })
    assert.deepEqual(sizes,['3,491,484,997,649',true,true,true,true],lang+' '+width+': '+JSON.stringify(sizes))
    await checkArrows('#storefront .frontRail')
    if(width===390&&lang==='ko')await snap('gold')
    await tap('#storefront .menu')
    await p.waitForTimeout(360)
    assert(await p.evaluate(()=>$('menuDrawer').scrollWidth<=$('menuDrawer').clientWidth+1&&
     [...$('menuDrawer').querySelectorAll('button,summary,select')].every(b=>!b.offsetWidth||b.offsetHeight>=44&&b.scrollWidth<=b.clientWidth+1)))
    await tap('.dismissMenu')
   }
  }
  assert.deepEqual(errors,[])
  console.log(id,'drawer, gestures, receipt replay, counter, 15 gold and menu layouts passed')
 }finally{await browser.close()}
}
run(process.argv.includes('--webkit')?webkit:chromium).catch(err=>{console.error(err);process.exitCode=1})
