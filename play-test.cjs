const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const wk=process.argv.includes('--webkit')
 const b=await (wk?webkit:chromium).launch(wk?{}:{channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},locale:'ko-KR',isMobile:true,hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route(/^https?:/,r=>r.abort())
 p.setDefaultTimeout(4000)
 const open=async()=>{
  await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href);await require('./tools/first-visit.cjs')(p)
  await p.tap('#trial')
 }
 await open()
 await require('./gesture-test.cjs').guestBake(p)
 assert(await p.isVisible('#ingredientButtons'))
 await p.locator('#ingredientButtons button').first().tap()
 await p.tap('#leaveBench')
 assert.equal(await p.locator('#storefront .accept').count(),1)
 assert(await p.evaluate(()=>s.activeOrder===0&&s.mix[0]===1&&$('storefront').shadowRoot.querySelector('.accept').offsetWidth>0))
 await p.tap('#storefront .accept')
 assert(await p.evaluate(()=>s.activeOrder===0&&s.mix[0]===1&&$('ingredientButtons').offsetWidth>0))
 await p.evaluate(()=>{s=fresh();ensureOrders();tastingMenu.welcome();s.stock[0]=3;s.tasting.regulars[0]=-1;s.tasting.cards[0]=1;home.navigate('bakery');render()})
 await p.tap('#storefront .accept')
 await p.tap('.serveStock')
 await p.tap('.wrapAction');await p.tap('.wrapAction')
 await p.waitForSelector('.nextCustomer');await p.tap('.hallBack')
 assert.equal(await p.evaluate(()=>s.orders),1)
 console.log('Order routing, pending dough and stock OK')
 await p.evaluate(()=>{s.ovenLevel=10;s.orders=7;initKitchen(4);home.navigate('orders',1)})
 for(const i of [4,5,6,7,9]){
  await p.evaluate(i=>{initKitchen(i);s.kitchenStage=2;render.prev='';render()},i)
  const rect=await p.locator('#workArt').boundingBox()
  const x=rect.x+rect.width/2,y=rect.y+rect.height/2,r=rect.width/3
  if(i===4||i===6){
   await p.mouse.move(x+r,y);await p.mouse.down()
   for(let j=1;j<=12;j++)await p.mouse.move(x+r*Math.cos(j*.45),y+r*Math.sin(j*.45))
   await p.mouse.up()
  }else await p.mouse.click(x,y,{delay:i===5?450:10})
  assert(await p.evaluate(()=>s.kitchenHits>0),'gesture '+i)
 }
 console.log('Circle, hold and decoration OK')
 assert(await p.evaluate(()=>{
  s=fresh();ensureOrders();acceptOrder(1,1);initKitchen(0,1)
  s.kitchenStage=4;s.kitchenQty=4;s.kitchenReadyAt=Date.now()
  finishWork(Date.now(),2);renderKitchen()
  return $('workPhoto').getAttribute('href').endsWith('choco.webp')&&$('plateLabel').textContent.includes('초코 크루아상')&&s.path.flavor===5&&memories.recall(0).includes('곰돌이')
 }))
 await p.evaluate(()=>{$('celebrate').hidden=true;home.navigate('attic')})
 assert(await p.evaluate(()=>document.querySelector('#roomItems .roomGift').getBoundingClientRect().left<$('roomItems').firstElementChild.getBoundingClientRect().left))
 await p.tap('#roomItems .roomGift')
 assert(await p.evaluate(()=>normalize(JSON.parse(JSON.stringify(s))).home.items[0]===15))
 await p.tap('#photoMode');await p.tap('#roomScene')
 await p.tap('#roomItems button:first-child')
 await p.tap('#photoMode');await p.tap('#roomScene')
 await p.tap('#dock button:nth-child(4)')
 assert.equal(await p.locator('.openPrint').count(),2)
 await p.locator('.openPrint').nth(1).tap()
 assert(await p.evaluate(async()=>{
  const imgs=[...document.querySelectorAll('.printViewer img')]
  await Promise.all(imgs.map(i=>i.decode()))
  return imgs.length>=3&&imgs.some(i=>i.src.includes('furniture/15.'))&&s.home.items[0]===0
 }))
 await p.tap('.printViewer button')
 assert(await p.evaluate(()=>{
  s.orders=7
  const now=Date.now(),o={type:1,id:2,i:0}
  for(const d of [0,2,5]){
   const at=now+d*86400000
   if(!memories.visit(o,0,at)||memories.visit(o,0,at))return false
   s=normalize(JSON.parse(JSON.stringify(s)))
  }
  return memories.roomCost()===400&&s.memories.visits[1].length===3&&memories.gifts(s.orders).length===3
 }))
 assert.deepEqual(errors,[])
 console.log('Product, memory, gifts, room prints, third story and upgrade OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
