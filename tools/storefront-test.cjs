// Isolated, local saves only. Never contact the production account service.
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const engine=process.argv.includes('--webkit')?webkit:chromium
const url=process.env.BAKERY_PREVIEW||require('node:url').pathToFileURL(process.cwd()+'/index.html').href
async function run(){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  const p=await browser.newPage({locale:'ko-KR',isMobile:true,hasTouch:true,viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route(/^https?:/,r=>r.request().url().startsWith(url)?r.continue():r.abort())
  p.setDefaultTimeout(6000)
  const tap=q=>p.locator(q).first().tap()
  const shot=name=>p.screenshot({path:'output/illustrated-'+engine.name()+'-'+name+'.png'})
  await p.goto(url);await require('./first-visit.cjs')(p);await tap('#trial')
  await p.waitForSelector('#storefront .character')
  const visit=async id=>{
   await tap('#storefront .spot-'+id)
   await p.waitForSelector('#shopSheet[data-station="'+id+'"][open]')
  }
  const back=()=>tap('.stationClose')
  const read=()=>p.evaluate(()=>[s.gold,s.ovenLevel,s.stock.reduce((a,b)=>a+b),s.sold,s.orders])
  const start=await read()
  await tap('#storefront .character')
  await p.waitForSelector('#storefront .nuzzle')
  assert.deepEqual(await read(),start)
  assert.equal(await p.evaluate(()=>!!s.job),false)
  await tap('#storefront .menu')
  assert.equal(await p.locator('#menuDrawer .manageShop,#menuDrawer [data-route^="orders:"]').count(),0)
  await tap('.dismissMenu')
  await p.evaluate(()=>{s.memories.counter.coachDone=true;s.stock[1]=5;s.stock[4]=3;s.gold=1000;render()})
  for(const [width,height,locale] of [[390,844,'ko'],[320,568,'ru'],[360,640,'en'],[393,852,'ko'],[430,932,'ru'],[640,320,'en'],[1920,1080,'ko']]){
   await p.setViewportSize({width,height})
   await p.evaluate(l=>{lang=l;applyLanguage();render()},locale)
   await p.waitForTimeout(120)
   const issues=await p.evaluate(async()=>{
    const root=$('storefront').shadowRoot
    const issues=[]
    for(const el of root.querySelectorAll('.spot,.name,.accept')){
     const pic=el.querySelector('img')
     if(pic)await pic.decode()
     const r=el.getBoundingClientRect()
     if(r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1||r.width<44||r.height<44||
       !el.contains(root.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))issues.push([el.className,r.left,r.top,r.width,r.height])
     if(el.matches('.spot')){
      const l=el.querySelector('span').getBoundingClientRect()
      if(l.width&&(l.left<r.left-.5||l.right>r.right+.5||l.left<0||l.right>innerWidth+.5))issues.push(el.className+' label')
     }
    }
    return issues
   })
   assert.deepEqual(issues,[],width+' '+JSON.stringify(issues))
   if(width===390)await shot('home')
   for(const id of ['oven','shelf']){
    await visit(id)
    await p.locator('.stationLine img').first().evaluate(i=>i.decode())
    if(width===390)await shot(id)
    assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#shopSheet button')].filter(b=>b.scrollWidth>b.clientWidth+1||b.offsetHeight<44).map(b=>b.className)),[])
    await back()
   }
  }
  await p.setViewportSize({width:390,height:844})
  assert.deepEqual(await read(),[1000,1,8,0,0])
  await visit('shelf')
  const expected=await p.evaluate(()=>growth.sale())
  await tap('.stationSell')
  assert.deepEqual(await read(),[1000+expected,1,0,8,0])
  assert(await p.isDisabled('.stationSell'))
  await p.evaluate(()=>document.querySelector('.stationSell').click())
  assert.deepEqual(await read(),[1000+expected,1,0,8,0])
  await tap('.stationOven')
  const cost=await p.evaluate(()=>ovenCost())
  await tap('.stationUpgrade')
  assert.deepEqual(await read(),[1000+expected-cost,2,0,8,0])
  await back()
  for(const [spot,page] of [['calendar','daily:0'],['trophy','contest:0']]){
   await tap('#storefront .spot-'+spot)
   assert.equal(await p.evaluate(()=>$('pagePick').value),page)
   await tap('#routeHome')
  }
  await visit('oven');await tap('.stationQuick')
  await p.waitForFunction(()=>s.job&&s.job.mode!=='special')
  await p.waitForFunction(()=>!s.job&&s.sold>8)
  await p.evaluate(()=>{s.energy=42;render()})
  await visit('oven');await tap('.stationRest')
  assert(await p.evaluate(()=>s.restUntil>Date.now()))
  await back()
  console.log(engine.name(),'7 layouts, affection, stock, no double sale, oven, cup, calendar, quick bake, rest OK')
  await p.evaluate(()=>{s=fresh();s.memories.counter.coachDone=true;ensureOrders();tastingMenu.welcome();home.navigate('bakery');render()})
  await tap('#storefront .accept')
  const timed=p.locator('.timeChoice')
  await timed.tap()
  assert.equal(await timed.getAttribute('aria-pressed'),'true')
  assert(await p.evaluate(()=>s.orderDue[0]===0&&s.orderState[0]==='WAITING'))
  await tap('.response')
  assert.equal(await timed.getAttribute('aria-pressed'),'true')
  await tap('.startGuestBake')
  await p.waitForSelector('#leaveBench')
  const until=await p.evaluate(()=>s.orderDue[0])
  assert(await p.evaluate(()=>!s.calm[0]&&s.orderDue[0]>Date.now()))
  await tap('#ingredientButtons button')
  await tap('#leaveBench')
  await tap('#storefront .accept')
  assert.deepEqual(await p.evaluate(()=>[s.orderDue[0],s.mix[0],s.activeOrder]),[until,1,0])
  await tap('#leaveBench')
  await p.reload()
  await tap('#resumeBakery')
  await visit('oven')
  assert(await p.isDisabled('.stationQuick'))
  await tap('.stationFree')
  assert.deepEqual(await p.evaluate(()=>[s.orderDue[0],s.mix[0],s.activeOrder]),[until,1,0])
  assert.deepEqual(errors,[])
  console.log('Timed opt-in, no early timer, chat, resume via guest and oven after reload, no errors OK')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
