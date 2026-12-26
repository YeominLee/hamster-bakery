const assert=require('node:assert/strict')
// Exercise the real work surface. No game actions or hit counters are called from here.
async function stroke(p,x1,y1,x2,y2){
 const box=await p.locator('#workArt').boundingBox()
 const xy=(x,y)=>[box.x+x*box.width/360,box.y+y*box.height/360]
 await p.mouse.move(...xy(x1,y1));await p.mouse.down()
 await p.mouse.move(...xy(x2,y2),{steps:8});await p.mouse.up()
}
async function work(p){
 const [stage,i,n,goal]=await p.evaluate(()=>[s.kitchenStage,s.kitchenRecipe,s.kitchenHits,shapeGoal()])
 if(stage===0||stage===2&&n>=goal)return p.tap('#specialBakeButton')
 assert([1,2].includes(stage))
 assert(!await p.isVisible('#specialBakeButton'))
 if(stage===1)await stroke(p,105,180,255,180)
 else if(i===0)await stroke(p,180,265-110*n/goal,180,158-105*n/goal)
 else if(i===8)await stroke(p,80,180,280,180)
 else{
  const [a,b]=await p.evaluate(()=>studio.line(s.kitchenRecipe,s.kitchenHits))
  const box=await p.locator('#workArt').boundingBox()
  const xy=(x,y)=>[box.x+box.width*x/360,box.y+box.height*y/360]
  if(i===4){
   await p.mouse.move(...xy(180,98));await p.mouse.down()
   for(let j=1;j<=20;j++)await p.mouse.move(...xy(180+82*Math.sin(j*.29),180-82*Math.cos(j*.29)))
   await p.mouse.up()
  }else if(i===5)await p.mouse.click(...xy(180,160),{delay:400})
  else if(i===7||i===9)await p.touchscreen.tap(...xy(...a))
  else await stroke(p,...a,...b)
 }
 assert(await p.evaluate(([st,h])=>s.kitchenStage!==st||s.kitchenHits>h,[stage,n]),'gesture '+[stage,i,n])
}
async function decorateCake(p){
 await p.waitForSelector('#workArt[data-cake=cream]')
 assert(await p.isHidden('#finishChoices'))
 for(let k=0;k<3;k++)await stroke(p,k%2?265:95,100+k*42,k%2?95:265,100+k*42)
 await p.waitForSelector('#workArt[data-cake=fruit]')
 const box=await p.locator('#workArt').boundingBox()
 for(const [x,y] of [[138,122],[222,122],[180,188]])await p.touchscreen.tap(box.x+box.width*x/360,box.y+box.height*y/360)
 await p.waitForSelector('#finishChoices button')
 assert(await p.evaluate(()=>s.fest.batch.cream===3&&s.fest.batch.marks.length===3))
}
async function glaze(p){
 await p.waitForSelector('#workArt[data-glaze]')
 assert(await p.isHidden('#finishChoices'))
 const b=await p.locator('#workArt').boundingBox()
 for(let j=0;j<=32;j++){
  const t=j*Math.PI/16
  await p.mouse.move(b.x+b.width*(169+93*Math.sin(t))/360,b.y+b.height*(148-68*Math.cos(t))/360)
  if(!j)await p.mouse.down()
 }
 await p.mouse.up()
 await p.waitForSelector('#finishChoices button')
 assert(await p.evaluate(()=>!donutGlaze.pending()&&s.kitchenStage===4))
}
module.exports={stroke,work,decorateCake,glaze}
// Customer orders now begin in the shop and settle only at the counter.
async function guestBake(page){
 const current=()=>page.evaluate(()=>s.kitchenRecipe>=0&&s.kitchenStage<5&&!s.fest.batch.parcel?
  [s.kitchenOrderId,s.kitchenRecipe,s.activeOrder]:null)
 const resumed=await current()
 await page.locator('#storefront .accept').first().tap()
 if(!resumed)await page.tap('.startGuestBake')
 await page.waitForSelector('#leaveBench')
 if(resumed)assert.deepEqual(await current(),resumed,'resume the same ticket without another greeting')
}
async function handOver(page){
 await page.waitForSelector('[data-mode="parcel"] .wrapAction')
 // Production income may tick during packing. Check the delivery ledger separately.
 const ledger=()=>page.evaluate(()=>[s.orders,s.empire.handmadeOrders,s.kitchenStage,s.orderIds,s.sold])
 const before=await ledger()
 assert.equal(before[2],4)
 await page.tap('[data-mode="parcel"] .wrapAction')
 assert.deepEqual(await ledger(),before)
 await page.tap('[data-mode="give"] .wrapAction')
 await page.waitForSelector('.receiptNext')
 assert.equal(await page.evaluate(()=>s.orders),before[0]+1)
}
module.exports.guestBake=guestBake
module.exports.handOver=handOver
