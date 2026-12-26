// Recreate the large apple-pie order in a local trial. Use genuine pointer events for rubbing.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').join(__dirname,'../index.html')).href
const sizes=[[320,568],[360,640],[375,667],[393,790],[390,844],[393,852],[430,932]]
async function check(engine){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  const p=await browser.newPage({viewport:{width:393,height:790},isMobile:true,hasTouch:true,locale:'ko-KR'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route(/^https?:/,r=>r.abort())
  await p.goto(url);await require('./first-visit.cjs')(p);await p.tap('#trial')
  const fixture=(st,language='ko')=>p.evaluate(([st,language])=>{
   lang=language
   s=fresh();s.ovenLevel=10;s.orders=25;s.tools[1]=12;s.tutorialSeen=true;ensureOrders()
   s.tasting.cards[0]=-1;s.orderRecipe[0]=8;s.orderQty[0]=34;s.orderKind[0]=3
   if(!acceptOrder(0,s.orderIds[0])||!initKitchen(8,0))throw Error('pie setup')
   s.kitchenStage=Math.min(st,2)
   if(st===3){s.kitchenHits=shapeGoal();s.fest.batch.rise=Date.now()}
   home.navigate('orders',1);render.prev='';render()
   window.scrollTo(0,0)
  },[st,language])
  const snap=async name=>{
   await p.waitForTimeout(220)
   await p.screenshot({path:'output/thumb-'+engine.name()+'-'+name+'.png'})
  }
  const metrics=()=>p.evaluate(()=>{
   const box=$('workArt').getBoundingClientRect()
   const bottom=document.querySelector('.benchWay').getBoundingClientRect().top
   const action=$('specialBakeButton').getBoundingClientRect()
   return {center:Math.round(box.top+box.height/2),width:Math.round(box.width),end:Math.round(box.bottom),
    dock:Math.round(bottom),button:Math.round(action.bottom),buttonHeight:Math.round(action.height),
    overflow:document.documentElement.scrollWidth>innerWidth+1}
  })
  let checked=0
  for(const [width,height] of sizes){
   await p.setViewportSize({width,height})
   for(const language of ['ko','en','ru']){
    let prev
    for(const st of [1,2,3]){
     await fixture(st,language)
     const m=await metrics(),label=JSON.stringify({width,height,language,st,m})
     if(st!==3){
      assert(m.center>=height*.55&&m.end<=m.dock,label)
      if(prev)assert(Math.abs(m.center-prev.center)<=5,label)
      prev=m
     }else assert(m.buttonHeight>=44&&m.button<=m.dock+1&&m.button<=height,label)
     assert(!m.overflow,label);checked++
     if(language==='ko'&&width===393&&height===790)await snap(st)
     if(width===320&&language==='ru'&&st===2)await snap('small')
    }
   }
  }
  await p.setViewportSize({width:393,height:790})
  const cdp=engine===chromium?await p.context().newCDPSession(p):null
  const state=()=>p.evaluate(()=>[s.kitchenStage,s.kitchenHits,!!s.job,s.orders,s.gold])
  for(const stage of [1,2]){
   await fixture(stage)
   const r=await p.locator('#workArt').boundingBox()
   const x=Math.round(r.x+r.width*.81),y=Math.round(r.y+r.height*.79)
   assert(x>=280&&y>590)
   const touch=(type,dx)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:dx==null?[]:[{x:x+dx,y,id:1}]})
   const move=dx=>cdp?touch('touchMove',dx):p.mouse.move(x+dx,y,{steps:4})
   const original=await state()
   await p.touchscreen.tap(x,y)
   assert.deepEqual(await state(),original)
   if(cdp)await touch('touchStart',0)
   else{await p.mouse.move(x,y);await p.mouse.down()}
   await move(-12)
   assert.deepEqual(await state(),original)
   await move(-41)
   assert.equal((await state())[1],1)
   await move(-70)
   assert.equal((await state())[1],1)
   await move(-26)
   if(cdp)await touch('touchEnd')
   else await p.mouse.up()
   await p.waitForTimeout(150)
   assert.deepEqual(await state(),[stage,2,false,original[3],original[4]])
  }
  await p.tap('#specialBakeButton')
  assert.equal((await state())[0],3)
  assert.deepEqual(errors,[])
  console.log(engine.name(),checked,'layouts OK, lower-right strokes at',await p.evaluate(()=>innerWidth),'px, no tap-through or extra reward')
 }finally{await browser.close()}
}
;(async()=>{for(const e of [chromium,webkit])await check(e)})().catch(e=>{console.error(e);process.exitCode=1})
