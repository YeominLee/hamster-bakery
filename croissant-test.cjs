const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(process.cwd()+'/index.html').href
async function run(engine,width){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  const p=await browser.newPage({viewport:{width,height:844},hasTouch:true,isMobile:true,locale:'ko-KR'})
  await p.route(/^http/,r=>r.abort())
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url);await require('./tools/first-visit.cjs')(p)
  const tap=q=>p.locator(q).first().tap()
  await tap('#trial');await require('./gesture-test.cjs').guestBake(p)
  const seed=()=>p.evaluate(()=>{
   s.orders=50;s.orderKind[0]=2;s.orderQty[0]=36;s.tools[1]=6
   s.kitchenStage=2;s.kitchenHits=0;s.fest.batch.hand=0;s.fest.batch.rise=0
   render.prev='';render()
   return [s.kitchenRecipe,shapeGoal(),validKitchenOrder(),s.gold]
  })
  const cd=engine===chromium?await p.context().newCDPSession(p):null
  const state=()=>p.evaluate(()=>[s.kitchenHits,s.orders,s.gold,s.kitchenStage])
  for(const [x,y,end] of [[.5,.73,.12],[.26,.73,.43],[.5,.73,.43],[.75,.7,.53],[.5,.7,.8],[.5,.7,.68]]){
   const [recipe,goal,valid,gold]=await seed()
   assert.deepEqual([recipe,goal,valid],[0,2,true])
   const box=await p.locator('#workArt').boundingBox()
   const at=t=>({x:box.x+box.width*x,y:box.y+box.height*t})
   if(cd){
    for(let j=0;j<=7;j++)await cd.send('Input.dispatchTouchEvent',{
     type:j===0?'touchStart':j===7?'touchEnd':'touchMove',
     touchPoints:j===7?[]:[at(y+(end-y)*j/6)]})
   }else{
    await p.mouse.move(at(y).x,at(y).y);await p.mouse.down()
    await p.mouse.move(at(end).x,at(end).y,{steps:6});await p.mouse.up()
   }
   const expected=y-end>.1?2:0
   assert.deepEqual(await state(),[expected,50,gold,2],JSON.stringify([x,y,end]))
   if(expected)assert.equal(await p.evaluate(()=>s.fest.batch.hand),2)
  }
  const gold=(await seed())[3]
  assert(!await p.isVisible('#specialBakeButton'))
  await p.locator('#workArt').press('Enter');assert.deepEqual(await state(),[1,50,gold,2])
  await p.locator('#workArt').press('Space');assert.deepEqual(await state(),[2,50,gold,2])
  await tap('#specialBakeButton');assert.deepEqual(await state(),[2,50,gold,3])
  assert.deepEqual(errors,[])
  console.log(engine.name(),width,'VIP x36, four rolls, two rejected gestures, keyboard access and oven OK')
 }finally{await browser.close()}
}
;(async()=>{await run(chromium,390);await run(webkit,390)})()
