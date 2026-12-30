const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await (process.argv.includes('--webkit')?webkit:chromium).launch(process.argv.includes('--webkit')?{}:{channel:'chrome'})
 try{
 for(const [width,locale] of [[360,'ko-KR'],[390,'ru-RU'],[360,'en-US']]){
 const p=await b.newPage({viewport:{width,height:800},isMobile:true,hasTouch:true,locale})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route(/^https?:/,r=>r.abort())
 p.setDefaultTimeout(4000)
 await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href);await require('./tools/first-visit.cjs')(p)
 assert.equal(await p.evaluate(()=>lang),locale.slice(0,2))
 if(await p.isVisible('#installOffer'))await p.tap('#offerLater')
 const start=Date.now()
 await p.tap('#trial')
 await require('./gesture-test.cjs').guestBake(p)
 assert(Date.now()-start<30000)
 assert(await p.isVisible('#ingredientButtons')&&await p.evaluate(()=>s.activeOrder===0))
 await p.tap('#leaveBench')
 const costs=await p.evaluate(()=>{
 const ok=(v,msg)=>{if(!v)throw Error(msg)}
 ok(s.calm[0]&&s.orderState[0]==='ACCEPTED','accept')
 const orig=s, now=Date.now()
 try{
 s=normalize(JSON.parse(JSON.stringify(s)))
 ensureOrders(now+86400000)
 ok(s.calm[0]&&initKitchen(0,0)&&validKitchenOrder(now+86400000),'reload')
 s.stock[0]=100
 ok(deliverOrder(0,false,now+86400000)&&!deliverOrder(0),'single payment')
 ok(acceptOrder(1,1,now,true),'challenge')
 delete s.calm
 s=normalize(JSON.parse(JSON.stringify(s)))
 ok(s.orderDue[1]===now+95000,'old deadline')
 ensureOrders(now+99000)
 ok(s.lastOrder[1].state==='EXPIRED','expiry')
 let workers=0,oven=0,results=[]
 s=fresh()
 for(let i=0;i<99;i++){
 workers+=workerCost();oven+=ovenCost();s.workers++;s.ovenLevel++
 if([1,5,10,30,99].includes(i+1)){
  const before=s.gold
  advance(s.lastUpdated+10000)
  ok(s.gold===before,'waiting must not pay staff income')
  results.push([i+1,workers,oven,specialYield()])
 }
 }
 return results
 }finally{s=orig}
 })
 console.log(locale,width,Date.now()-start,JSON.stringify(costs))
 assert.equal(await p.locator('#storefront nav button').count(),4)
 const hero=p.locator('#storefront .character')
 const rect=await hero.boundingBox()
 await p.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2)
 await p.mouse.down();await p.waitForTimeout(550);await p.mouse.up()
 assert(await p.evaluate(()=>{
  if(!s.memories.pet||s.job)return false
  memories.note(0,2,0,true,5);memories.note(1,-1,0)
  const m=normalize(JSON.parse(JSON.stringify(s))).memories
  return m.letters.every(Boolean)&&m.last.i===1&&m.choice.top===2&&m.perfect.flavor===5&&!memories.clean().pet
 }))
 await p.evaluate(()=>{
  for(let id of [0,1]){
   const o={type:0,id,i:0},now=new Date(2026,2,10,12).getTime()
   for(const days of [0,2,6]){
    const at=now+days*86400000
    if(!memories.visit(o,1+id,at)||memories.visit(o,0,at))throw Error('day guard')
    s=normalize(JSON.parse(JSON.stringify(s)))
   }
  }
  home.navigate('collect',4)
 })
 assert.equal(await p.locator('#tales .gift').count(),2)
 await p.evaluate(()=>home.navigate('attic'))
 assert(await p.isDisabled('[data-action=tea]'))
 await p.evaluate(()=>{s.home.level=3;render()})
 for(const id of ['bed','sofa','tea']){
  await p.tap('[data-action='+id+']')
  assert(await p.evaluate(async id=>{
   const pic=document.querySelector('#roomScene img.routine')
   await pic.decode()
   const a=pic.getBoundingClientRect(),r=$('roomScene').getBoundingClientRect()
   return a.top>=r.top&&a.bottom<=r.bottom&&a.left>=r.left&&a.right<=r.right&&!!normalize(s).memories.scenes[id]
  },id))
 }
 await p.tap('#photoMode')
 await p.tap('#roomScene')
 await p.tap('#dock button:nth-child(4)')
 assert(await p.evaluate(()=>!document.querySelector('.photoView')&&normalize(s).memories.photos[0].scene==='tea'&&
  $('pages').querySelectorAll('img').length>=4&&$('pages').querySelectorAll('.letter').length===6&&
  document.documentElement.scrollWidth<=innerWidth))
 await p.waitForTimeout(500)
 await p.screenshot({path:'output/album-'+locale+'.png'})
 assert(await p.evaluate(()=>{
  const original=s
  try{
   s=fresh();ensureOrders()
   if(!acceptOrder(0,0)||!initKitchen(0,0))return false
   s.kitchenStage=4;s.kitchenQty=4;s.kitchenReadyAt=Date.now()
   finishWork(Date.now(),1)
   const copy=normalize(JSON.parse(JSON.stringify(s)))
   const gold=s.gold
   finishWork(Date.now(),1)
   return $('celebrateIcon').querySelector('.deliveryGuest')?.src.endsWith('/guests/0.webp')&&window.v50Files['customers/0'].endsWith('/customers/0.webp')&&copy.memories.visits[0].length===1&&copy.memories.last.top===1&&s.orders===1&&gold===s.gold
  }finally{s=original}
 }))
 await p.evaluate(()=>{ $('celebrate').hidden=true;home.navigate('attic') })
 assert.equal(await p.locator('#roomScene .keepsakeToken').count(),1)
 assert.equal(await p.locator('#roomScene img[src$="furniture/2.webp"]').count(),1)
 assert.equal(await p.locator('#roomScene img[src$="furniture/1.webp"]').count(),1)
 await p.tap('[data-action=bed]')
 await p.tap('#photoMode')
 await p.waitForTimeout(400)
 await p.screenshot({path:'output/night-'+locale+'.png'})
 await p.tap('#roomScene')
 assert.deepEqual(errors,[])
 await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
