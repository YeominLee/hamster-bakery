// Private preview or local files only. A real pointer sequence, including lifts.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.BAKERY_PREVIEW||require('node:url').pathToFileURL(process.cwd()+'/index.html').href
const wk=process.argv.includes('--webkit')
;(async()=>{
 const b=await (wk?webkit:chromium).launch(wk?{}:{channel:'chrome'})
 try{
  const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},locale:'ko-KR'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(url))errors.push(r.url())})
  await p.route(/^https?:/,r=>r.request().url().startsWith(url)?r.continue():r.abort())
  p.setDefaultTimeout(7500)
  const art=p.locator('#workArt')
  const snap=async tag=>{
   await p.waitForTimeout(tag==='shape'?780:270)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&$('kitchenStatus').getBoundingClientRect().bottom<=innerHeight+1),tag+' layout')
   await p.screenshot({path:'output/glaze-'+(wk?'wk-':'')+tag+'.png'})
  }
  const point=async(x,y)=>{
   const box=await art.boundingBox()
   return {x:box.x+x*box.width/360,y:box.y+y*box.height/360}
  }
  const tap=async(x,y)=>{const a=await point(x,y);await p.touchscreen.tap(a.x,a.y)}
  const cdp=wk?null:await p.context().newCDPSession(p)
  async function swipe(start,end,cancel=false){
   const n=Math.ceil(Math.abs(end-start)/10)
   for(let j=0;j<=n;j++){
    const angle=(start+(end-start)*j/n)*Math.PI/180
    const pos=await point(169+93*Math.sin(angle),148-68*Math.cos(angle))
    if(cdp)await cdp.send('Input.dispatchTouchEvent',{type:j?'touchMove':'touchStart',touchPoints:[pos]})
    else{await p.mouse.move(pos.x,pos.y);if(!j)await p.mouse.down()}
   }
   if(cdp)await cdp.send('Input.dispatchTouchEvent',{type:cancel?'touchCancel':'touchEnd',touchPoints:[]})
   else await p.mouse.up()
  }
  const mask=()=>p.evaluate(()=>s.fest.batch.glaze)
  await p.goto(url);await require('./tools/first-visit.cjs')(p);await p.tap('#trial')
  await p.evaluate(()=>{
   s.ovenLevel=10;s.orders=8;s.tasting.next=7
   initKitchen(4);s.kitchenStage=2;home.navigate('orders',1);render()
  })
  await snap('shape')
  await tap(20,32);assert.equal(await p.evaluate(()=>s.kitchenHits),0)
  await tap(180,180)
  assert(await p.evaluate(()=>s.kitchenHits===shapeGoal()&&s.fest.batch.hand===1))
  await snap('ring')
  await p.tap('#specialBakeButton')
  await p.waitForFunction(()=>$('heatControl').classList.contains('idealHeat'))
  await p.tap('#heatControl')
  await p.waitForSelector('#workArt[data-glaze]')
  assert(await p.evaluate(()=>!finishWork(Date.now(),'plain')&&!finishWork(Date.now(),1)&&$('finishChoices').hidden&&$('freshTiming').hidden&&$('plainFinish').hidden))
  await snap('start')
  await tap(169,148);await tap(22,48);assert.equal(await mask(),0)
  await swipe(0,125)
  const partial=await mask()
  assert(partial>0&&await p.evaluate(()=>donutGlaze.pending()&&s.fest.heat===2))
  await snap('partial')
  await swipe(120,0)
  assert.equal(await mask(),partial,'already painted')
  await p.reload();await p.tap('#resumeBakery')
  await p.evaluate(()=>home.navigate('orders',1))
  await p.waitForSelector('#workArt[data-glaze]')
  assert.equal(await mask(),partial,'resumed glaze')
  await swipe(0,-72,true)
  assert(await mask()!==partial&&await p.evaluate(()=>donutGlaze.pending()&&!finishWork(Date.now(),2)))
  await snap('remaining')
  await swipe(-70,-240)
  await p.waitForSelector('#finishChoices button')
  const pick=await p.evaluate(()=>{
   if(donutGlaze.pending()||Date.now()-s.kitchenReadyAt>1200)throw Error('fresh timer')
   return festival.target()+1
  })
  await snap('toppings')
  await p.tap('#finishChoices button:nth-child('+pick+')')
  assert(await p.evaluate(()=>s.kitchenStage===5&&s.fest.batch.onTime&&!finishWork(Date.now(),0)&&s.memories.book[4].ribbon))
  await p.tap('#celebrateClose');await snap('done')
  await p.emulateMedia({reducedMotion:'reduce'})
  for(const [width,height,locale,re] of [[320,568,'ru',/кольцу/],[360,740,'en',/Swipe/]]){
   await p.setViewportSize({width,height})
   await p.evaluate(l=>{
    lang=l;initKitchen(4);s.kitchenStage=4;s.kitchenQty=4;s.kitchenReadyAt=Date.now()
    const old=JSON.parse(JSON.stringify(s));delete old.fest.batch.glaze
    const legacy=normalize(old)
    old.kitchenStage=2;old.kitchenHits=3;old.fest.batch.rise=0
    const shaping=normalize(old)
    if(shaping.kitchenHits!==1||!shaping.fest.batch.rise||shaping.fest.batch.glaze!==0)throw Error('legacy shaping')
    if(legacy.fest.batch.glaze!==(1<<30)-1)throw Error('legacy tray')
    render.prev='';render()
   },locale)
   await p.waitForSelector('#workArt[data-glaze]')
   assert.match(await p.innerText('#kitchenStatus'),re)
   await snap(locale)
   await art.focus()
   for(let n=0;n<6;n++)await p.keyboard.press('Enter')
   assert(await p.isVisible('#finishChoices button:first-child'))
   await p.tap('#plainFinish')
   if(await p.isVisible('#celebrateClose'))await p.tap('#celebrateClose')
  }
  assert.deepEqual(errors,[])
  console.log(wk?'WebKit':'Chrome touch','hole, oven, coverage, overlap, resume, reverse, toppings, duplicate guard, old save, keyboard, ko/en/ru')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
