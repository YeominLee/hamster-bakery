// First order, isolated trial. Keep Date fixed only at the proofing checkpoints.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const {guestBake,handOver,work}=require('../gesture-test.cjs')
const url=require('node:url').pathToFileURL(require('node:path').join(__dirname,'../index.html')).href

async function order(browser,locale,width,elapsed,capped=false){
 const p=await browser.newPage({viewport:{width,height:width===390?844:667},hasTouch:true,isMobile:true,locale,serviceWorkers:'block'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(7000)
 await p.route(/^https?:/,r=>r.abort())
 const ko=locale==='ko-KR',win=elapsed===2000
 const snap=name=>p.screenshot({path:'output/feedback-'+name+'.png'})
 try{
  await p.goto(url);await require('./first-visit.cjs')(p)
  await p.tap('#trial')
  await guestBake(p)
  assert.equal(await p.evaluate(()=>lang),locale.slice(0,2))
  for(let i=0;i<12&&await p.locator('#ingredientButtons .wanted').count();i++)await p.locator('#ingredientButtons .wanted').first().tap()
  await p.tap('#specialBakeButton')
  for(let i=0;i<12&&await p.evaluate(()=>s.kitchenStage===1||s.kitchenStage===2&&s.kitchenHits<shapeGoal());i++)await work(p)
  assert.deepEqual(await p.evaluate(()=>[s.kitchenStage,s.kitchenRecipe,s.kitchenHits===shapeGoal()]),[2,0,true])
  await p.clock.setFixedTime(new Date())
  const phase=ms=>p.evaluate(ms=>{
   s.fest.batch.rise=Date.now()-ms
   festival.timer(Date.now())
   const button=$('specialBakeButton').getBoundingClientRect()
   return {y:button.top,ready:$('timingZone').classList.contains('onBeat'),hint:$('timingHint').innerText,
    visible:$('timingHint').getBoundingClientRect().height>0&&button.height>=44&&document.documentElement.scrollWidth<=innerWidth}
  },ms)
  const start=await phase(200),green=await phase(2000),late=await phase(3500)
  assert.deepEqual([start.ready,green.ready,late.ready],[false,true,false])
  for(const step of [start,green,late]){
   assert(step.visible,JSON.stringify(step))
   assert(Math.abs(step.y-start.y)<1,JSON.stringify([start,green,late]))
  }
  assert.match(start.hint,/초록|green|зелёном/)
  assert.match(green.hint,/\+1/)
  assert.match(late.hint,/보너스 종료|Bonus over|Бонус окончен/)
  if(ko){
   await phase(200)
   await snap('proof')
   await phase(2000)
   await snap('green')
  }
  await phase(elapsed)
  await p.tap('#specialBakeButton')
  await p.evaluate(()=>{
   s.job.end=Date.now()
   completeBatch()
   render.prev='';render()
  })
  assert.equal(await p.evaluate(()=>s.fest.batch.proof),win)
  await p.tap('#finishChoices button:nth-child(2)')
  const before=await p.evaluate(capped=>{
   if(capped)s.gold=LIMIT-41
   // Baked quantity = batch plus two for Tori's topping, any rhythm hit,
   // and exactly one additional pastry only for the green proofing window.
   return {gold:s.gold,baked:s.baked+s.kitchenQty+2+Number(s.fest.batch.beats===2)}
  },capped)
  await handOver(p)
  await p.waitForTimeout(360)
  if(ko)await snap(win?'receipt':'late')
  const payout=await p.evaluate(()=>({
   credit:s.gold,orders:s.orders,
   labels:[...document.querySelectorAll('.receiptSplit span small')].map(el=>el.textContent),
   amounts:[...document.querySelectorAll('.receiptSplit b')].map(el=>parseInt(el.textContent,10)),
   total:document.querySelector('.payLine strong').textContent,
   fits:[document.querySelector('.celebrate-card'),document.querySelector('.receiptSplit')].every(e=>e.scrollWidth<=e.clientWidth+1)
  }))
  assert.equal(payout.orders,1)
  assert(payout.fits,JSON.stringify(payout))
  assert.deepEqual(payout.amounts,capped?[36,5]:[36,36,18])
  assert.equal(payout.credit-before.gold,capped?41:90)
  assert.equal(await p.evaluate(()=>s.baked)-before.baked,Number(win))
  assert.equal(payout.total,'+'+(payout.credit-before.gold)+' G')
  if(ko)assert.deepEqual(payout.labels,['기본','수제 수당','토핑'])
  assert.equal(await p.isVisible('.receiptSplit .capNote'),capped)
  assert(await p.isVisible('.receiptSplit'))
  for(const q of ['.keepLocal','.friendNote','.craftScore'])assert(!await p.isVisible(q),q)
  await p.tap('.receiptDetails summary')
  for(const q of ['.keepLocal','.friendNote','.craftScore'])assert(await p.isVisible(q),q)
  assert.match(await p.innerText('.riseResult'),win?/성공|earned|получен/:/없음|No extra|Без дополнительной/)
  if(ko&&win)await snap('details')
  assert.deepEqual(await p.evaluate(()=>[s.orders,s.gold,finishWork(Date.now(),0)]),[1,payout.credit,false])
  assert.deepEqual(errors,[])
  console.log(browser.browserType().name(),locale,width,elapsed,'ms',payout.labels,payout.amounts,'OK')
 }finally{await p.close()}
}
;(async()=>{
 for(const engine of [chromium,webkit]){
  const b=await engine.launch(engine===chromium?{channel:'chrome'}:{})
  try{
   await order(b,'ko-KR',390,2000)
   await order(b,'ko-KR',390,3500)
   await order(b,'en-US',320,200)
   await order(b,'ru-RU',360,3500,true)
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1})
