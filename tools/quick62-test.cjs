// Offline trial. The first two customers use real gestures, packing and handoff.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const {guestBake,work,handOver}=require('../gesture-test.cjs')
const url=require('node:url').pathToFileURL(require('node:path').join(__dirname,'../index.html')).href
const cases=[
 ['ko-KR',390,844,'간편 제작','숙련도'],
 ['en-US',360,667,'Quick bake','mastery'],
 ['ru-RU',320,568,'Быстрая выпечка','мастерства']
]
async function firstDay(p){
 await guestBake(p)
 assert(!await p.isVisible('#quickBake'))
 await p.tap('.toriBreads button:nth-child(2)')
 for(let n=0;n<12&&await p.locator('#ingredientButtons .wanted').count();n++)await p.tap('#ingredientButtons .wanted')
 for(let n=0;n<12&&await p.evaluate(()=>s.kitchenStage<3);n++)await work(p)
 await p.tap('#finishChoices button:nth-child(2)')
 await handOver(p)
 assert(await p.evaluate(()=>s.orders===1&&s.memories.book[7].hand&&!s.path.mastery[7]&&s.memories.tori.rows.length===1))
 await p.tap('.receiptNext')
 await p.tap('.startGuestBake')
 await p.waitForSelector('#quickBake')
 assert.match(await p.innerText('#quickTerms'),/새내기 수당 80 G.*없어요/)
 assert(await p.evaluate(()=>s.kitchenRecipe===7&&s.memories.book[7].times===1&&s.memories.tori.rows[0].date===day()))
 await p.tap('#ingredientButtons button')
 assert(!await p.isVisible('#quickBake'))
 await p.tap('#undoMix')
 await p.tap('#quickBake')
 assert(await p.evaluate(()=>s.kitchenStage===2&&shapeGoal()===1&&s.fest.batch.quick&&!s.job))
 await p.reload()
 await p.tap('#resumeBakery')
 await guestBake(p)
 assert(await p.evaluate(()=>s.fest.batch.quick&&s.kitchenStage===2&&shapeGoal()===1))
 await work(p)
 assert(await p.evaluate(()=>s.job.end-s.job.start===specialDuration(7)&&$('heatControl').hidden))
 await p.waitForSelector('[data-mode="parcel"] .wrapAction')
 assert(await p.evaluate(()=>s.fest.batch.parcel.pick==='plain'&&s.orders===1))
 await handOver(p)
 assert(await p.evaluate(()=>s.orders===2&&s.memories.book[7].times===2&&s.memories.book[7].quick&&
  !s.memories.book[7].hand&&!s.path.mastery[7]&&s.memories.tori.rows.length===1&&!finishWork(Date.now(),0)))
 await p.tap('#celebrateClose')
 console.log('First-day cookie, one shape, reload, handoff OK')
}
async function checks(p,[locale,w,h,title,terms]){
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route(/^https?:/,r=>r.abort())
 p.setDefaultTimeout(13000)
 await p.goto(url)
 await require('./first-visit.cjs')(p)
 await p.tap('#trial')
 if(locale==='ko-KR')await firstDay(p)
 await p.evaluate(()=>{
  const check=(ok,msg)=>{if(!ok)throw Error(msg)}
  const visible=()=>{tori.panel();return !$('toriChoice').hidden&&!!$('quickBake')}
  function setup(i=0,level=3,times=1){
   s=fresh();s.ovenLevel=10;s.orders=4;s.tasting.next=-1;ensureOrders()
   s.orderRecipe[1]=i;s.orderQty[1]=3
   s.memories.book[i]={i,card:-1,date:day(),times,best:2,bits:5,baker:0}
   s.path.mastery[i]=level
   check(acceptOrder(1,1)&&initKitchen(i,1),'ordinary ticket')
   s.fest.batch.front=true
  }
  setup(0,0)
  check(!visible(),'no experience')
  setup(0,0,2)
  check(visible(),'two bakes')
  for(let i=0;i<9;i++){
   setup(i,1)
   check(visible(),'missing recipe '+i)
   $('quickBake').click()
   check(s.kitchenStage===2&&shapeGoal()===1&&!s.job&&kitchenAction(),'one shape '+i)
   check(s.job.end-s.job.start===specialDuration(i)&&!kitchenAction(),'oven '+i)
  }
  setup(9)
  check(!visible(),'cake')
  setup()
  s.calm[1]=false;s.orderDue[1]=Date.now()+40000
  check(!visible(),'timed')
  s.calm[1]=true;s.orderDue[1]=0
  s.memories.counter.rep=7
  check(!visible(),'struggling bakery')
  s.memories.counter.rep=0
  check(!visible(),'recovery')
  setup()
  s.tasting.regulars[1]=0
  check(!visible(),'Tori story')
  s.memories.tori.rows=[{i:0,date:day(),top:0}]
  check(!visible(),'Tori after a letter')
  setup()
  s.tasting.cards[1]=8
  check(!visible(),'seasonal')
  setup()
  s.stock[0]=LIMIT
  check(!visible(),'full stock')
  setup()
  s.orders=0
  check(!visible(),'first lesson')
  setup()
  home.navigate('orders',1);render.prev='';render()
  const previous=$('quickBake')
  check(previous&&initKitchen(0,1),'previous batch')
  s.fest.batch.front=true;s.fest.fever=2
  s.energy=0;render.prev='';render()
  check($('quickBake').disabled,'exhausted')
  s.energy=100
  workbench.clock(Date.now())
  previous.click()
  check(!s.job&&!$('quickBake').disabled,'stale button or rest')
 })
 assert.match(await p.innerText('#quickBake'),new RegExp(title))
 assert.match(await p.innerText('#quickTerms'),new RegExp(terms))
 assert(await p.evaluate(()=>{
  const rect=$('quickBake').getBoundingClientRect()
  return rect.height>=44&&rect.top>=0&&rect.bottom<=innerHeight&&$('toriChoice').scrollWidth<=$('toriChoice').clientWidth+1
 }))
 await p.tap('#quickBake')
 await p.evaluate(()=>{
  const check=(ok,msg)=>{if(!ok)throw Error(msg)}
  check(s.fest.batch.quick&&s.kitchenStage===3&&s.energy===100-growth.cost()&&s.job.qty===specialYield(),'one tap')
  const old=s.job
  $('quickBake').click()
  check(s.job===old&&!kitchenAction()&&!festival.controlHeat(old.start+.75*(old.end-old.start)),'double click or heat')
  s=normalize(JSON.parse(JSON.stringify(s)))
  check(s.fest.batch.quick&&s.kitchenStage===3&&s.job.end===old.end,'restore oven')
  advance(s.job.end)
  check(s.fest.batch.parcel.pick==='plain'&&s.orders===4,'wait for handover')
  s=normalize(JSON.parse(JSON.stringify(s)))
  const d=s.fest.batch,p=d.parcel,o=order(1),before=s.gold,base=bakerPath.quote(o,true)
  check(d.quick&&p&&!finishWork(Date.now(),0),'restore parcel')
  // Forged skill flags and a second delivery must not affect the receipt.
  Object.assign(d,{beats:2,proof:true,secret:true,hand:4})
  s.fest.heat=2;p.pick=festival.target();p.packed=true
  check(finishWork(Date.now(),p.pick,null,p),'pay')
  check(!finishWork(Date.now(),p.pick,null,p)&&!deliverOrder(1,true),'double handoff')
  check(s.gold-before===base&&s.orders===5&&s.stock[0]===old.qty-o.qty,'base pay and stock')
  check(!s.fest.heat&&!d.onTime&&!d.extra&&!d.postmark&&d.grade===0&&d.topping===-1,'no skill bonuses')
  check(s.fest.fever===2&&!s.fest.chain&&s.path.mastery[0]===3&&!s.path.perfect&&!s.empire.freshOrders,'fever and mastery')
  const entry=s.memories.book[0]
  check(entry.best===2&&entry.quick&&!entry.bits&&!entry.hand&&entry.times===2,'preserved record')
 })
 assert.deepEqual(errors,[])
 console.log(locale,w+'x'+h,'quick eligibility, layout, oven, restoration, safeguards OK')
}
;(async()=>{
 for(const engine of [chromium,webkit]){
  if(process.argv.includes('--chrome')&&engine!==chromium)continue
  if(process.argv.includes('--webkit')&&engine!==webkit)continue
  const b=await engine.launch(engine===chromium?{channel:'chrome'}:{})
  try{
   console.log(engine.name())
   for(const c of cases){
    const [locale,width,height]=c
    const p=await b.newPage({locale,viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'})
    try{await checks(p,c)}finally{await p.close()}
   }
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1})
