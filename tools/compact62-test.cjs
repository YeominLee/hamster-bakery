// Offline touch, focus and save-owner regressions for the compact drawer.
const {chromium,webkit}=require('playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const assert=require('node:assert/strict')
const engine=process.argv.includes('--webkit')?webkit:chromium
const file=pathToFileURL(resolve(__dirname,'../index.html')).href

async function isolated(browser,locale,width,height){
 const p=await browser.newPage({locale,viewport:{width,height},isMobile:true,hasTouch:true,
  reducedMotion:'reduce',serviceWorkers:'block',timezoneId:'Asia/Seoul'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route(/^https?:/,r=>r.abort())
 p.setDefaultTimeout(6500)
 await p.goto(file)
 await require('./first-visit.cjs')(p)
 return {p,errors}
}

async function drawer(browser,locale,width,height){
 const {p,errors}=await isolated(browser,locale,width,height)
 const menu=p.locator('#menuDrawer'),groups=menu.locator('summary')
 const settle=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))))
 const usable=async loc=>{
  const box=await loc.evaluate(el=>{
   const {x,y,width:w,height:h,right,bottom}=el.getBoundingClientRect()
   const hit=el.getRootNode().elementFromPoint(x+w/2,y+h/2)
   return {x,y,w,h,visible:el.contains(hit)&&x>=-1&&y>=-1&&right<=innerWidth+1&&bottom<=innerHeight+1}
  })
  assert(box.visible&&box.w>=43.99&&box.h>=43.99,loc+' '+JSON.stringify(box))
  return box
 }
 const touch=async loc=>{
  const {x,y,w,h}=await usable(loc)
  await p.touchscreen.tap(x+w/2,y+h/2)
  await settle()
 }
 await p.tap('#trial')
 await p.tap('#storefront .menu')
 await settle()
 assert.equal(await groups.count(),4)
 await p.keyboard.press('End')
 await settle()
 assert(await groups.last().evaluate(e=>e===document.activeElement&&e.parentElement.open))
 assert(await menu.locator('.menuKeys').isVisible())
 await p.keyboard.press('ArrowRight')
 await settle()
 assert(await groups.first().evaluate(e=>e===document.activeElement&&e.parentElement.open))
 await p.keyboard.press('ArrowLeft')
 await p.keyboard.press('Home')
 await settle()
 assert(await groups.first().evaluate(e=>e===document.activeElement&&e.parentElement.open))
 for(let i=0;i<4;i++){
  await touch(groups.nth(i))
  assert.deepEqual(await menu.locator('details').evaluateAll(list=>list.map(e=>e.open)),[0,1,2,3].map(k=>k===i))
  await usable(menu.locator('.drawerSettings'))
  await usable(menu.locator('.dismissMenu'))
  assert(await menu.evaluate(m=>m.scrollWidth<=m.clientWidth+1))
 }
 const settings=menu.locator('[data-route="daily:3"]')
 await settings.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
 await settle()
 await touch(settings)
 assert.equal(await p.inputValue('#pagePick'),'daily:3')
 assert.equal(await p.evaluate(()=>document.activeElement.id),'sfx')
 for(let n=0;n<2;n++){
  await p.tap('#pageBar .routeMenu')
  await settle()
  assert.equal(await settings.getAttribute('aria-current'),'page')
  await usable(settings)
  if(height<=360)for(const g of await groups.all())await usable(g)
  if(n===0){
   await touch(menu.locator('.drawerSettings'))
   assert.equal(await p.evaluate(()=>document.activeElement.id),'sfx')
  }else{
   await menu.evaluate(e=>e.scrollTop=e.scrollHeight)
   await settle()
   await touch(menu.locator('.dismissMenu'))
   assert(!await menu.isVisible())
  }
 }
 assert.deepEqual(errors,[])
 await p.close()
 console.log(engine.name(),locale,width,height,'drawer OK')
}

async function swap(browser){
 const {p,errors}=await isolated(browser,'ko-KR',390,844)
 await p.evaluate(()=>{
  localStorage.setItem(scopeKey('mock-B'),JSON.stringify({version:8,gold:6555,bread:15,workers:0,ovenLevel:3,room:2,orders:117,baked:256}))
  switchSaveScope('mock-A');social.user={uid:'mock-A'};home.session(social.user)
  s.gold=222;save()
 })
 await p.tap('#storefront .accept')
 await p.tap('.startGuestBake')
 await p.waitForSelector('#ingredientButtons button')
 await p.evaluate(()=>{
  const now=Date.now()
  s.kitchenStage=4;s.kitchenQty=s.orderQty[s.activeOrder];s.kitchenReadyAt=now;s.fest.heat=2
  if(!finishWork(now,festival.target()))throw Error('bake')
  save()
 })
 await p.tap('[data-mode=parcel] .wrapAction')
 await p.waitForSelector('[data-mode=give] .wrapAction')
 function change(uid){
  if(uid==='mock-B'){
   document.querySelector('.wrapAction').click()
   if($('serviceFloor').dataset.mode!=='handoff')throw Error('expected handoff')
  }
  social.seq++;switchSaveScope(uid);social.user={uid};home.session(social.user);render.prev='';render()
 }
 const state=()=>p.evaluate(()=>[s.gold,s.orders,document.querySelector('main').inert,
  ...['mock-A','mock-B'].map(id=>JSON.parse(localStorage.getItem(scopeKey(id))).gold)])
 await p.evaluate(change,'mock-B')
 // Let the previous owner's handoff timer expire.
 await p.waitForTimeout(2400)
 assert.deepEqual(await state(),[6555,117,false,222,6555])
 await p.tap('#storefront .accept')
 await p.waitForSelector('#serviceFloor .startGuestBake')
 await p.tap('.hallBack')
 await p.evaluate(change,'mock-A')
 await p.tap('#storefront .accept')
 await p.waitForSelector('[data-mode=give] .wrapAction')
 await p.evaluate(()=>{const b=document.querySelector('.wrapAction');for(let n=0;n<12;n++)b.click()})
 await p.waitForSelector('.receiptNext')
 const [cash,orders,,,other]=await state()
 assert.deepEqual([cash,orders,other],[326,1,6555])
 assert.deepEqual(errors,[])
 await p.close()
 console.log(engine.name(),'switch at handoff, restore and single payment OK')
}

async function run(){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  for(const locale of ['ko-KR','en-US','ru-RU']){
   for(const [w,h] of [[320,568],[360,640],[568,320]])await drawer(browser,locale,w,h)
  }
  await swap(browser)
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
