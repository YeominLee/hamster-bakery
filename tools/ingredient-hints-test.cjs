// Two consecutive guest deliveries with normal timers. No game state injection.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const {guestBake,handOver,work}=require('../gesture-test.cjs')
const url=require('node:url').pathToFileURL(require('node:path').join(__dirname,'../index.html')).href
const mini='assets/renewal/chocolate-chip-mini.webp'
const full='assets/renewal/chocolate-chip.webp'

async function play(browser){
 const engine=browser.browserType().name()
 const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},locale:'ko-KR'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route(/^https?:/,r=>r.abort())
 p.setDefaultTimeout(12000)
 const tap=selector=>p.locator(selector).first().tap()
 const snap=async label=>{
  await p.waitForTimeout(250)
  await p.screenshot({path:'output/cookie-'+engine+'-'+label+'.png'})
 }
 const ingredient=i=>tap('#ingredientButtons button:nth-child('+(i+1)+')')
 const wanted=()=>p.locator('#ingredientButtons .wanted').count()
 const loaded=async(selector,asset)=>{
  const el=p.locator(selector+'[src="'+asset+'"]').first()
  await el.waitFor({state:'visible'})
  assert(await el.evaluate(async el=>{await el.decode();return el.naturalWidth>0}))
 }
 const bake=async()=>{
  await tap('#specialBakeButton')
  assert(!await p.isVisible('#ingredientHint'))
  for(let k=0;k<14&&await p.evaluate(()=>s.kitchenStage<3);k++)await work(p)
  await tap('#heatControl.idealHeat')
  await p.waitForSelector('#finishChoices button:enabled')
 }
 const hint='#ingredientHint'
 await p.goto(url);await require('./first-visit.cjs')(p)
 await tap('#trial')
 await guestBake(p)
 await loaded('.toriBreads img',mini)
 assert.equal(await wanted(),3)
 assert(!await p.isVisible(hint))
 await snap('choice')
 // Follow the paper recipe, including two scoops of flour.
 for(const i of [0,0,2,3])await ingredient(i)
 await bake()
 await tap('#finishChoices button:nth-child(2)')
 await handOver(p)
 await tap('.receiptNext')
 await p.waitForSelector('.startGuestBake')
 await loaded('#serviceFloor img',mini)
 await snap('counter')
 await tap('.startGuestBake')
 await p.waitForSelector(hint)
 assert.equal(await p.evaluate(()=>s.kitchenRecipe),7)
 assert.equal(await wanted(),0)
 assert.equal((await p.locator('#ingredientButtons small').allTextContents()).join(''),'')
 assert.deepEqual(await p.locator('#needGrid .needchip').allTextContents(),['밀가루 0/2','버터 0/1','초코 0/1','설탕 0/1'])
 assert.equal(await p.getAttribute(hint,'aria-pressed'),'false')
 await snap('recipe')
 for(const [width,height,lang] of [[320,568,'en'],[360,667,'ru'],[390,844,'ko']]){
  await p.setViewportSize({width,height})
  if(await p.evaluate(()=>lang)!==lang)await p.evaluate(l=>{$('language').value=l;$('language').onchange()},lang)
  assert.equal(await p.evaluate(()=>lang),lang)
  assert(await p.evaluate(()=>{
   const b=$('ingredientHint').getBoundingClientRect()
   return b.width>=44&&b.height>=44&&b.x>=0&&b.right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth
  }),lang+' hint layout')
  assert.equal(await wanted(),0)
  await tap(hint)
  assert.equal(await wanted(),4)
  assert.equal(await p.getAttribute(hint,'aria-pressed'),'true')
  assert(await p.locator('#ingredientButtons .wanted small').evaluateAll(nodes=>nodes.every(el=>
   el.getClientRects().length===1&&el.scrollWidth<=el.parentElement.clientWidth)))
  await snap('help-'+lang)
  const layout=await p.evaluate(()=>['specialBakeButton','saveStatus','.benchWay'].map(q=>{
   const r=(q[0]==='.'?document.querySelector(q):$(q)).getBoundingClientRect()
   return [Math.round(r.top),Math.round(r.bottom)]
  }))
  console.log(engine,lang,layout)
  assert(layout[1][1]<=layout[2][0]+1,'save message under swipe strip')
  await tap(hint)
  assert.equal(await wanted(),0)
 }
 await ingredient(1) // An egg does not belong in this recipe.
 assert(await p.isVisible('#ingredientButtons .wrong'))
 assert.match(await p.innerText('#kitchenStatus'),/되돌리기/)
 await tap('#undoMix')
 assert.equal(await p.locator('#ingredientButtons .wrong').count(),0)
 await ingredient(0)
 await tap(hint)
 assert.equal(await p.innerText('#ingredientButtons button:first-child small'),'1/2')
 await ingredient(0)
 assert.equal(await wanted(),3)
 await tap(hint)
 assert.equal(await wanted(),0)
 assert.equal(await p.locator('#ingredientButtons .filled').count(),1)
 for(const i of [2,5,7])await ingredient(i)
 await bake()
 await loaded('#workArt .keptBase',full)
 await snap('baked')
 await tap('#plainFinish')
 await handOver(p)
 await loaded('#celebrate .keptBase',full)
 await snap('receipt')
 assert.deepEqual(await p.evaluate(()=>[s.orders,s.memories.book[7].card,s.memories.book[7].times]),[2,1,1])
 assert(await p.evaluate(()=>bakerPath.dishArt({i:7,card:-1,id:3}).getAttribute('src')===BREAD_ART[7]))
 await tap('.receiptNext')
 await tap('.startGuestBake')
 await p.waitForSelector(hint)
 assert.equal(await wanted(),0)
 await tap(hint)
 assert(await wanted()>0)
 const ongoing=await p.evaluate(()=>[s.kitchenOrderId,s.kitchenRecipe,s.kitchenStage])
 await p.reload()
 await tap('#resumeBakery')
 await guestBake(p)
 assert.deepEqual(await p.evaluate(()=>[s.kitchenOrderId,s.kitchenRecipe,s.kitchenStage]),ongoing)
 await p.waitForSelector(hint)
 assert.equal(await wanted(),0)
 assert.deepEqual(await p.evaluate(()=>[s.orders,s.memories.book[7].times]),[2,1])
 assert.deepEqual(errors,[])
 console.log(engine,'two real deliveries, hints in three languages, undo, plain cookie, next batch and reload OK')
}
;(async()=>{
 for(const engine of [chromium,webkit]){
  const b=await engine.launch(engine===chromium?{channel:'chrome'}:{})
  try{await play(b)}finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1})
