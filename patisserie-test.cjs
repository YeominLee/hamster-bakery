const assert=require('node:assert/strict')
const fs=require('node:fs')
const {chromium,webkit,devices}=require('playwright')
const {pathToFileURL}=require('node:url')
const wk=process.argv.includes('--webkit')
const tag=wk?'webkit':'chrome'
const url=process.env.BAKERY_PREVIEW||pathToFileURL(process.cwd()+'/index.html').href
async function run(){
 const browser=await (wk?webkit:chromium).launch(wk?{}:{channel:'chrome'})
 try{
  fs.mkdirSync('output',{recursive:true})
  const p=await browser.newPage({...devices['iPhone 13'],deviceScaleFactor:1,locale:'ko-KR'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(url))errors.push(r.url())})
  await p.route(/^https?:/,r=>r.request().url().startsWith(url)?r.continue():r.abort())
  p.setDefaultTimeout(6400)
  const tap=q=>p.locator(q).first().tap()
  const middle=async q=>{
   const r=await p.locator(q).first().boundingBox()
   return {x:r.x+r.width/2,y:r.y+r.height/2}
  }
  const snap=async name=>{
   await p.waitForTimeout(250)
   await p.screenshot({path:'output/patisserie-'+tag+'-'+name+'.png'})
  }
  const drag=async(a,b)=>{
   await p.mouse.move(a.x,a.y);await p.mouse.down()
   await p.mouse.move(b.x,b.y,{steps:10});await p.mouse.up()
  }
  await p.goto(url);await require('./tools/first-visit.cjs')(p);await tap('#trial')
  await snap('shop')
  await require('./gesture-test.cjs').guestBake(p)
  const flour=await middle('#ingredientButtons button'),bowl=await middle('#workArt')
  await drag(flour,{x:flour.x+55,y:flour.y})
  assert.equal(await p.evaluate(()=>s.mix[0]),0,'cancelled drag')
  await drag(flour,bowl)
  assert.equal(await p.evaluate(()=>s.mix[0]),1,'one drag, one ingredient')
  await tap('#undoMix')
  assert.equal(await p.evaluate(()=>s.mix[0]),0)
  await snap('prep')
  for(const n of [1,1,3,4])await tap('#ingredientButtons button:nth-child('+n+')')
  await tap('#specialBakeButton')
  const {x,y}=await middle('#workArt')
  await p.mouse.move(x-76,y);await p.mouse.down()
  await p.mouse.move(x+76,y,{steps:16})
  assert.equal(await p.evaluate(()=>s.kitchenHits),1,'no repeated hits from a long stroke')
  await p.mouse.move(x-76,y,{steps:16});await p.mouse.up()
  assert.deepEqual(await p.evaluate(()=>[s.kitchenStage,s.kitchenHits]),[2,0],'knead in one motion')
  await snap('rolling')
  await drag({x:x-42,y},{x:x+55,y})
  await snap('half')
  await drag({x:x+55,y},{x:x-42,y})
  assert(await p.evaluate(()=>s.fest.batch.rise>0))
  await snap('raw')
  await tap('#leaveBench')
  await require('./gesture-test.cjs').guestBake(p)
  assert(await p.evaluate(()=>s.activeOrder===0&&s.kitchenStage===2&&s.kitchenHits===shapeGoal()))
  await p.evaluate(()=>{
   const now=Date.now()
   s.kitchenStage=4;s.kitchenQty=4;s.kitchenReadyAt=now
   s.fest.batch.beats=2;s.fest.batch.proof=true;s.fest.heat=2
   render.prev='';render()
  })
  await p.waitForSelector('#finishChoices button:enabled')
  const topping=await p.evaluate(()=>festival.target()+1),spot=await middle('#workArt')
  await drag(await middle('#finishChoices button:nth-child('+topping+')'),{x:spot.x+18,y:spot.y-23})
  await require('./gesture-test.cjs').handOver(p);await p.waitForSelector('.receiptNext')
  await snap('card')
  const scores=await p.evaluate(()=>{
   const r=s.memories.book[0],b=normalize(JSON.parse(JSON.stringify(s)))
   return [r.bits,r.times,r.best,b.memories.book[0].drop[0]===r.drop[0],b.fest.batch.drop[0]===r.drop[0],finishWork(Date.now(),1)]
  })
  assert.deepEqual(scores,[15,1,4,true,true,false])
  await tap('.receiptNext');await p.waitForSelector('.startGuestBake');await tap('.hallBack')
  await tap('#storefront nav button:nth-child(4)')
  await tap('.bakePrint')
  assert.equal(await p.locator('.bakeViewer .earned').count(),4)
  await p.tap('.bakeViewer button.quiet')
  // Rehydrate a partially decorated cake in each locale. Keep the stored marks
  // all the way through a later bake, its receipt, and the private album.
  for(const [j,language] of ['ko','en','ru'].entries()){
   await p.setViewportSize({width:[390,360,320][j],height:[844,740,568][j]})
   await p.evaluate(l=>{
    $('language').value=l;$('language').onchange()
    s.ovenLevel=10;initKitchen(9);s.kitchenStage=4;s.kitchenReadyAt=Date.now()-2000;s.kitchenQty=4;s.fest.batch.cream=3
    home.navigate('orders',1);render()
   },language)
   const c=await middle('#workArt')
   const cakeBox=await p.locator('#workArt').boundingBox()
   for(const offset of [-42,42])await p.touchscreen.tap(c.x+offset*cakeBox.width/360,c.y-58*cakeBox.height/360)
   assert(await p.evaluate(()=>{
    const d=s.fest.batch
    if(d.marks.length!==2)return false
    s=normalize(JSON.parse(JSON.stringify(s)))
    render.prev='';render()
    return JSON.stringify(d.marks)===JSON.stringify(s.fest.batch.marks)
   }))
   await snap('cake-'+language)
   assert(await p.evaluate(()=>!finishWork(Date.now(),'plain')))
   await p.touchscreen.tap(c.x,c.y+8*cakeBox.height/360)
   await p.evaluate(()=>{
    if(!finishWork(Date.now(),'plain'))throw Error('cake finish')
    render()
    home.navigate('collect',6);memories.album()
   })
   assert.equal(await p.locator('.bakePrint').count(),2)
   assert.equal(await p.locator('.bakePrint .keptMark').count(),3)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   if(!j){
    await snap('album')
    await tap('.bakePrint:has(.keptMark)')
    await tap('.bakeViewer .pinBake')
    await p.waitForSelector('#storefront .displayBake')
    assert.equal(await p.locator('#storefront .displayBake .keptMark').count(),3)
    assert(await p.evaluate(()=>normalize(JSON.parse(JSON.stringify(s))).memories.display===9))
    await snap('display')
    assert(await p.evaluate(()=>Math.abs($('storefront').offsetHeight-visualViewport.height)<2),'shop should fill resized viewport after leaving the album')
    await tap('#storefront .displayBake')
    await tap('.bakePrint:has(.keptMark)')
    await tap('.bakeViewer .pinBake')
    assert(!await p.isVisible('#storefront .displayBake'))
   }
  }
  assert(await p.evaluate(()=>{
   const a=JSON.parse(JSON.stringify(s))
   delete a.memories.book;delete a.fest.batch.marks
   const legacy=normalize(a)
   a.memories.book={9:{...s.memories.book[9],marks:[[-100,800],null,['x','y']]},45:s.memories.book[0]}
   const copy=normalize(a)
   return !Object.keys(legacy.memories.book).length&&legacy.gold===s.gold&&
    Object.keys(copy.memories.book).length===1&&copy.memories.book[9].marks.length===1&&
    copy.memories.book[9].marks[0][0]===70&&s.memories.book[9].times===3
  }))
  assert.deepEqual(errors,[])
  console.log(tag,'pantry drag/cancel/undo, continuous strokes, resume, 4 techniques, album, placements, three languages, legacy and malformed saves OK')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
