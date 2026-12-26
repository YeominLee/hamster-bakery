// Run on local fixtures, never access live accounts.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict'),fs=require('node:fs')
const url=require('node:url').pathToFileURL(process.cwd()+'/index.html').href
const path=require('node:path')
fs.mkdirSync('output',{recursive:true})
async function check(engine,width,height,locale){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  const p=await browser.newPage({viewport:{width,height},locale,hasTouch:true,isMobile:true,deviceScaleFactor:1})
  await p.route(/^https?:/,r=>r.abort())
  const errors=[],images=new Set()
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(r.url().includes('assets/finish/'))images.add(r.url().split('/').pop())})
  const tap=q=>p.locator(q).first().tap({timeout:4500})
  const snap=async tag=>{await p.waitForTimeout(310);await p.screenshot({path:'output/artisan-'+width+'-'+tag+'.png'})}
  await p.goto(url);await require('./tools/first-visit.cjs')(p);await tap('#trial');await require('./gesture-test.cjs').guestBake(p)
  await p.evaluate(()=>{
   s.orderIds[0]=75;s.orderRecipe[0]=8;s.orderQty[0]=33;s.orderKind[0]=4;s.orders=51;s.tools[0]=15;s.tools[1]=15
   s.tasting.cards[0]=-1;s.tasting.regulars[0]=-1
   s.ovenLevel=10;s.workers=40
   if(!initKitchen(8,0))throw Error('Apple order not accepted')
   // Initializing this fixture replaces the counter batch created by guestBake.
   s.fest.batch.front=true;s.mix=kitchenNeeds();render.prev='';render()
  })
  await tap('#specialBakeButton')
  const cd=engine===chromium?await p.context().newCDPSession(p):null
  async function rub(turns){
   const box=await p.locator('#workArt').boundingBox(),y=box.y+box.height*.5
   const x=v=>box.x+box.width*(.26+.48*v)
   const touch=(type,u)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x(u),y}]})
   if(cd)await touch('touchStart',0)
   else{await p.mouse.move(x(0),y);await p.mouse.down()}
   for(let i=0;i<turns;i++){
    if(cd)for(let k=1;k<=8;k++)await touch('touchMove',i%2?1-k/8:k/8)
    else await p.mouse.move(x(i%2?0:1),y,{steps:8})
   }
   if(cd)await touch('touchEnd')
   else await p.mouse.up()
  }
  const state=()=>p.evaluate(()=>[s.kitchenStage,s.kitchenHits,s.fest.batch.hand||0])
  assert(!await p.isVisible('#specialBakeButton'))
  await snap('mix')
  assert([...images].every(id=>['lattice.webp','ribbons.webp'].includes(id)))
  await rub(await p.evaluate(()=>kneadGoal()))
  assert.deepEqual(await state(),[2,0,0])
  assert(!await p.isVisible('#specialBakeButton'))
  await snap('start')
  await rub(1);assert.deepEqual(await state(),[2,1,1])
  await snap('weave')
  await p.reload();await tap('#resumeBakery');await require('./gesture-test.cjs').guestBake(p)
  assert.deepEqual(await state(),[2,1,1])
  await rub(2)
  assert.deepEqual(await state(),[2,2,2])
  await snap('lattice')
  await tap('#specialBakeButton')
  await p.waitForSelector('#finishChoices button',{timeout:15000})
  await p.evaluate(()=>Promise.all([...document.querySelectorAll('#finishChoices img')].map(img=>img.decode())))
  assert.deepEqual([...images].sort(),['8-0.webp','8-1.webp','8-2.webp','lattice.webp','ribbons.webp'])
  await snap('choose')
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...$('finishChoices').children].every(b=>b.offsetHeight>=44&&b.scrollWidth<=b.clientWidth+1)))
  await tap('#finishChoices button:nth-child(2)')
  await require('./gesture-test.cjs').handOver(p);await p.waitForSelector('.receiptNext',{timeout:4000});await snap('receipt')
  assert(await p.evaluate(()=>s.orders===52&&!finishWork(Date.now(),1)&&document.querySelector('#celebrate .keptBase').src.endsWith('/8-1.webp')&&!document.querySelector('.icingDrop')))
  await tap('.receiptNext');await p.waitForSelector('.startGuestBake');await tap('.hallBack');await tap('#storefront nav button:nth-child(4)')
  assert(await p.locator('.bakePrint img[src$="8-1.webp"]').count())
  await tap('.bakePrint');await tap('.bakeViewer .pinBake')
  assert(await p.locator('#storefront .displayBake img[src$="8-1.webp"]').count())
  assert.deepEqual(errors,[])
  console.log(engine.name(),width,locale,'apple rub, one-shot progress, reload, lattice, three finishes, album and display OK')
 }finally{await browser.close()}
}
;(async()=>{
 await check(chromium,390,844,'ko-KR')
 await check(chromium,320,568,'ru-RU')
 await check(webkit,360,740,'en-US')
})()
