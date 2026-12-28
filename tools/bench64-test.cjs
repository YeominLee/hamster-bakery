// File URL, local trial only. Exercise the regular bench through real pointer and keyboard events.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {work}=require('../gesture-test.cjs')
const url=pathToFileURL(path.join(__dirname,'../index.html')).href

async function run(engine){
 const b=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 const errors=[]
 try{
  const p=await b.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,locale:'ko-KR',serviceWorkers:'block',reducedMotion:'reduce'})
  p.setDefaultTimeout(6000)
  p.on('pageerror',e=>errors.push(e.message))
  await p.route(/^https?:/,r=>r.abort())
  await p.goto(url);await require('./first-visit.cjs')(p);await p.tap('#trial')
  await p.clock.setFixedTime(new Date())
  async function batch(i,stage,locale='ko'){
   await p.evaluate(([i,stage,locale])=>{
    lang=locale
    s=fresh();s.ovenLevel=10;s.orders=25;s.tutorialSeen=true;ensureOrders()
    if(!initKitchen(i))throw Error('kitchen fixture')
    s.mix=kitchenNeeds();kitchenAction()
    if(stage>=2){s.kitchenStage=2;s.kitchenHits=0}
    if(stage===3){s.kitchenHits=shapeGoal();s.fest.batch.rise=Date.now()-250}
    home.navigate('orders',1);render.prev='';render()
   },[i,stage,locale])
  }
  for(const i of [5,9]){
   await batch(i,1)
   const box=await p.locator('#workArt').boundingBox()
   for(let j=0;j<=32;j++){
    const a=j*Math.PI/16
    await p.mouse.move(box.x+box.width*(.5+Math.cos(a)*.26),box.y+box.height*(.5+Math.sin(a)*.26))
    if(!j)await p.mouse.down()
   }
   await p.mouse.up()
   assert.equal(await p.evaluate(()=>s.kitchenHits),2)
   await p.locator('#workArt').press('Enter')
   assert.equal(await p.evaluate(()=>s.kitchenHits),3)
  }
  for(const i of [1,5,7]){
   await batch(i,2)
   await work(p)
   assert.deepEqual(await p.evaluate(()=>[s.kitchenHits,s.fest.batch.hand,s.fest.batch.marks.length]),[1,1,i===1?0:1])
  }
  for(const locale of ['ko','en','ru']){
   for(const i of [0,4,5,6,7,8,9]){
    await batch(i,3,locale)
    const info=await p.evaluate(()=>{
     const button=$('specialBakeButton').getBoundingClientRect()
     return [festival.restKind(s.kitchenRecipe),$('timingHint').textContent.startsWith(festival.restLabel(s.kitchenRecipe)),button.height>=44&&button.bottom<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1]
    })
    assert.deepEqual(info,[i===6?'boil':i===0||i===4?'proof':i===5||i===9?'preheat':'chill',true,true],locale+' '+i+' '+info)
   }
  }
  await batch(1,3,'en')
  await p.tap('#specialBakeButton')
  await p.waitForFunction(()=>$('ovenNote').textContent==='Rising in the oven')
  await p.evaluate(()=>{const j=s.job;j.start=Date.now()-3000;j.end=Date.now()+1000;festival.timer(Date.now())})
  await p.waitForFunction(()=>$('ovenNote').textContent==='Golden brown')
  await p.tap('#heatControl')
  assert.equal(await p.evaluate(()=>s.fest.heat),2)
  await batch(4,3,'en')
  await p.tap('#specialBakeButton')
  await p.waitForFunction(()=>$('ovenNote').textContent==='Flip in green')
  await p.evaluate(()=>{const j=s.job;j.start=Date.now()-3000;j.end=Date.now()+1000;festival.timer(Date.now())})
  await p.tap('#heatControl')
  await p.waitForFunction(()=>$('ovenNote').textContent==='Frying the other side')
  assert.equal(await p.evaluate(()=>s.fest.heat),2)
  assert.deepEqual(errors,[])
  console.log(engine.name(),'circular whisk, keyboard, single cuts and deposits, proof/chill/boil/preheat, three locales, oven and frying feedback OK')
 }finally{await b.close()}
}
;(async()=>{for(const engine of [chromium,webkit])await run(engine)})().catch(e=>{console.error(e);process.exitCode=1})
