// Run with node tools/oven-touch-test.cjs. Test the actual workshop handlers on a local trial.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const url=pathToFileURL(path.join(__dirname,'../index.html')).href

async function run(engine){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  const p=await browser.newPage({isMobile:true,hasTouch:true,locale:'ko-KR',viewport:{width:390,height:844}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route(/^https?:/,r=>r.abort())
  await p.clock.install({time:new Date(2026,10,10,12)})
  await p.goto(url);await require('./first-visit.cjs')(p)
  await p.tap('#trial')
  // First guest, normal packing flow. Only shorten the oven wait in this fixture.
  await require('../gesture-test.cjs').guestBake(p)
  await p.evaluate(()=>{
   s.kitchenStage=2;s.kitchenHits=shapeGoal()
   if(!startSpecialBake())throw Error('first guest bake')
   s.job.end=Date.now();completeBatch()
   render.prev='';render()
  })
  const unchosen=()=>p.evaluate(()=>!s.fest.batch.parcel&&!s.memories.book[0]&&
   !s.memories.tori.rows.length&&!s.orders&&s.kitchenStage===4)
  await p.touchscreen.tap(197,544)
  assert(await unchosen())
  await p.waitForTimeout(800)
  await p.touchscreen.tap(197,544)
  assert(await unchosen())
  await p.locator('#finishChoices button').nth(2).tap()
  await require('../gesture-test.cjs').handOver(p)
  assert.deepEqual(await p.evaluate(()=>[s.orders,s.memories.book[0].top,s.memories.tori.rows[0].top]),[1,2,2])
  console.log(engine.name(),'Tori: ignored heat tap, only explicit chocolate recorded OK')
  await p.reload()
  await p.tap('#resumeBakery')
  await p.clock.pauseAt(new Date(2026,10,10,12,1))
  const oven=async(language='ko')=>{
   await p.evaluate(language=>{
    lang=language
    s=fresh();s.tutorialSeen=true;s.ovenLevel=10;ensureOrders()
    initKitchen(0);s.kitchenStage=2;s.kitchenHits=shapeGoal()
    if(!startSpecialBake())throw Error('oven setup')
    home.navigate('orders',1)
    render.prev='';render()
   },language)
   return p.locator('#heatControl').boundingBox()
  }
  const finish=()=>p.evaluate(()=>{
   s.job.end=Date.now()
   completeBatch()
   render.prev='';render()
  })
  const locked=()=>p.evaluate(()=>[...$('finishChoices').children,$('plainFinish')].every(b=>b.disabled))
  const ledger=()=>p.evaluate(()=>[s.kitchenStage,s.fest.batch.topping??null,s.orders,s.gold,s.stock[0],s.memories.book[0]?.times??0,s.memories.tori.rows.length])
  const center=async selector=>{
   const box=await p.locator(selector).boundingBox()
   return [box.x+box.width/2,box.y+box.height/2]
  }
  const berry='#finishChoices button:nth-child(2)'
  const cdp=engine===chromium?await p.context().newCDPSession(p):null
  const down=async(x,y)=>{
   if(cdp)return cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]})
   await p.mouse.move(x,y);await p.mouse.down()
  }
  const up=()=>cdp?cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}):p.mouse.up()
  const advance=ms=>p.clock.runFor(ms)
  const tap=(...xy)=>p.touchscreen.tap(...xy)
  const heat=await oven()
  await tap(...await center('#heatControl'))
  assert.equal(await p.evaluate(()=>s.fest.heat),0,'early heat must permit a retry')
  assert.equal(await p.locator('#breadSignal:visible').getAttribute('data-mode'),'wait')
  assert.equal(await p.evaluate(()=>getComputedStyle($('heatControl')).backgroundColor),'rgb(136, 97, 71)')
  const toGreen=await p.evaluate(()=>Math.round((s.job.end-s.job.start)*.75))
  await advance(toGreen)
  assert.equal(await p.locator('#breadSignal:visible').getAttribute('data-mode'),'now')
  await tap(...await center('#heatControl'))
  assert.equal(await p.evaluate(()=>s.fest.heat),2,'retry in green')
  await finish()
  const before=await ledger()
  assert.equal(before[0],4)
  const pos=await center(berry)
  assert(await locked())
  await tap(...pos)
  await tap(...await center('#plainFinish'))
  await advance(499)
  assert(await locked())
  await tap(...pos)
  assert.deepEqual(await ledger(),before)
  await advance(1)
  assert(!await locked())
  await tap(197,544)
  await tap(heat.x+heat.width/2,heat.y+heat.height/2)
  assert.deepEqual(await ledger(),before,'a late tap on the old heat button must have no effect')
  await tap(...pos)
  const picked=await ledger()
  assert.equal(picked[0],5)
  assert.equal(picked[1],1)
  assert.equal(picked[5],1)
  console.log(engine.name(),'500 ms boundary, previous location, explicit berry and single settlement OK')
  for(const origin of ['oven',berry,'#plainFinish']){
   await oven()
   if(origin==='oven')await down(...await center('#heatControl'))
   await finish()
   if(origin!=='oven')await down(...await center(origin))
   const state=await ledger()
   await advance(700)
   assert(await locked(),'finish must wait for release of '+origin)
   await up()
   await advance(50)
   assert.deepEqual(await ledger(),state,'release must not commit '+origin)
   assert(!await locked(),'still locked after '+origin)
   await tap(...await center('#plainFinish'))
   assert.deepEqual((await ledger()).slice(0,2),[5,-1])
  }
  console.log(engine.name(),'held press across stages, late release and fresh plain tap OK')
  await oven()
  await finish()
  const target=await p.evaluate(()=>festival.target()+1)
  await advance(2400)
  const button=p.locator('#finishChoices button').nth(target-1)
  await button.focus()
  await p.keyboard.press('Enter')
  assert(await p.evaluate(()=>s.kitchenStage===5&&s.fest.batch.onTime))
  await oven()
  await finish()
  await advance(2701)
  const late=await p.evaluate(()=>festival.target()+1)
  await p.locator('#finishChoices button').nth(late-1).focus()
  await p.keyboard.press('Enter')
  assert(await p.evaluate(()=>s.kitchenStage===5&&!s.fest.batch.onTime))
  console.log(engine.name(),'keyboard, full 2.2 s bonus window and expiry after unlock OK')
  for(const [width,height] of [[320,568],[360,640],[375,667],[360,740],[390,844],[393,852],[430,932],[1280,800],[1920,1080]]){
   await p.setViewportSize({width,height})
   for(const language of ['ko','en','ru']){
    const previous=await oven(language)
    await finish()
    const b=await p.locator('#finishChoices').boundingBox()
    const plain=await p.locator('#plainFinish').boundingBox()
    const dock=await p.locator('.benchWay').first().boundingBox()
    const bottom=dock?.y??height
    const layout={width,height,language,previous,b,plain,bottom}
    assert(previous.height>=44&&b.y>=previous.y+previous.height,JSON.stringify(layout))
    assert(b.y+b.height<=bottom&&plain.y+plain.height<=bottom+1,JSON.stringify(layout))
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   }
  }
  assert.deepEqual(errors,[])
  console.log(engine.name(),'27 layout checks with separate hit areas OK')
 }finally{await browser.close()}
}
;(async()=>{for(const engine of [chromium,webkit])await run(engine)})().catch(e=>{console.error(e);process.exitCode=1})
