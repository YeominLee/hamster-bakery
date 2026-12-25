// UI playthrough with real timers. BAKERY_PREVIEW optionally selects the private preview.
const {chromium,webkit,devices}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const wk=process.argv.includes('--webkit')
const preview=process.env.BAKERY_PREVIEW
const url=preview||pathToFileURL(process.cwd()+'/index.html').href
const artisan=process.argv.includes('--artisan')
const label=artisan?'artisan':wk?'webkit':'chrome'
async function layouts(p){
 let checks=0
 for(const [width,height] of [[320,568],[360,740],[390,844]])for(const locale of ['ko','en','ru']){
  await p.setViewportSize({width,height})
  await p.evaluate(l=>{$('language').value=l;$('language').onchange();home.navigate('bakery')},locale)
  for(const card of [0,1,2,3,4,5,6,7,8,9,10]){
   await p.evaluate(n=>{
    s=fresh();ensureOrders();tastingMenu.welcome()
    s.tasting.cards[0]=n;s.orderRecipe[0]=[0,7,9,3,4,8,5,3,5,6,8][n]
    s.tasting.cards[1]=-1;s.tasting.cards[2]=-1
    s.orders=n
    home.navigate('bakery');render()
   },card)
   await p.waitForTimeout(35)
   const problem=await p.evaluate(()=>{
    const root=$('storefront').shadowRoot
    const buttons=[...root.querySelectorAll('.accept')]
    const nav=root.querySelector('nav').getBoundingClientRect().top
    return buttons.some(b=>b.getBoundingClientRect().bottom>nav+1||b.getBoundingClientRect().height<44)||document.documentElement.scrollWidth>innerWidth+1
   })
   assert(!problem,locale+' '+width+' ticket '+card)
   checks++
  }
 }
 console.log(checks,'ticket layouts passed')
}
;(async()=>{
 const browser=await (wk?webkit:chromium).launch(wk?{}:{channel:'chrome'})
 const p=await browser.newPage({...devices['iPhone 13'],deviceScaleFactor:1,locale:'ko-KR'})
 const errors=[]
 p.on('pageerror',error=>errors.push(error.message))
 await p.route(/^https?:/,r=>preview&&r.request().url().startsWith(preview)?r.continue():r.abort())
 p.setDefaultTimeout(7000)
 const pic=async tag=>{
  await p.waitForTimeout(170)
  await p.screenshot({path:'output/board-'+label+'-'+tag+'.png'})
 }
 const tap=q=>p.locator(q).first().tap()
 const drag=async(x,y,dx,dy)=>{
  await p.mouse.move(x,y);await p.mouse.down()
  await p.mouse.move(x+dx,y+dy,{steps:9});await p.mouse.up()
 }
 const next='#specialBakeButton'
 try{
  const response=await p.goto(url)
  if(preview)assert.equal(response.status(),200)
  await tap('#trial')
  assert.deepEqual(await p.evaluate(()=>s.tasting.cards.slice(0,2)),[0,1])
  if(process.argv.includes('--layouts')){
   await layouts(p)
   assert.deepEqual(errors,[])
   return
  }
  const tour=[0,7,9,3,4,8,5]
  await pic('home')
  for(let n=0;n<tour.length;n++){
   const i=tour[n]
   await tap('#storefront .accept')
   await p.waitForSelector('#leaveBench')
   assert.deepEqual(await p.evaluate(()=>[s.kitchenRecipe,s.tasting.batch,s.selected,s.ovenLevel]),[i,n,0,1])
   assert(!await p.isVisible('#bottomBar'))
   const need=await p.evaluate(()=>kitchenNeeds())
   if(n===0){
    await tap('#ingredientButtons button:nth-child(6)')
    await tap('#undoMix')
    assert(await p.evaluate(()=>s.mix.every(v=>v===0)))
   }
   for(const [k,count] of need.entries())for(let j=0;j<count;j++)await tap('#ingredientButtons button:nth-child('+(k+1)+')')
   await tap(next)
   await p.waitForSelector('#pastryBoard')
   let box=await p.locator('#workArt').boundingBox()
   const x=box.x+box.width/2,y=box.y+box.height/2
   await drag(x-52,y,104,0)
   assert.equal(await p.evaluate(()=>s.kitchenHits),1)
   for(let j=1;j<await p.evaluate(()=>kneadGoal());j++)await tap(next)
   assert.equal(await p.evaluate(()=>s.kitchenStage),2)
   if(artisan){
    // Match the visible targets in the first seven tickets, without changing state.
    const unit=box.width/360
    const swipe=(a,b,u,v)=>drag(x+a*unit,y+b*unit,u*unit,v*unit)
    for(let j=0;j<6&&await p.evaluate(()=>s.kitchenHits<shapeGoal());j++){
     if(i===0)await swipe(0,85-55*j,0,-106)
     if(i===3)await swipe((j%3-1)*79,77,(1-j%3)*30,-112)
     if(i===8)await (j%2?swipe(-52+Math.floor(j/2)*52,-90,0,180):swipe(-90,-52+Math.floor(j/2)*52,180,0))
     if(i===4){
      await p.mouse.move(x,y-82*unit);await p.mouse.down()
      for(let k=1;k<=18;k++)await p.mouse.move(x+82*unit*Math.sin(k*.34),y-82*unit*Math.cos(k*.34))
      await p.mouse.up()
     }
     if(i===5)await p.mouse.click(x+40*Math.cos(2.4*j),y-15+30*Math.sin(2.4*j),{delay:420})
     if(i===7||i===9)await p.touchscreen.tap(x+45*unit*Math.cos(2.4*j),y+(i===9?-33:0)*unit+35*unit*Math.sin(2.4*j))
    }
    assert(await p.evaluate(()=>s.kitchenHits===shapeGoal()&&s.fest.batch.hand>=shapeGoal()),'no assist '+i)
    await pic('hand-'+i)
   }else{
   if(n===0)await drag(x+48,y,-95,0)
   if(i===9||i===7){
    await p.touchscreen.tap(x-46,y-23);await p.touchscreen.tap(x+36,y+28)
    await pic('shape-'+i)
   }else if(i===5)await p.mouse.click(x,y,{delay:420})
   else if(i===4){
    await p.mouse.move(x+63,y);await p.mouse.down()
    for(let j=1;j<=14;j++)await p.mouse.move(x+63*Math.cos(j*.4),y+63*Math.sin(j*.4))
    await p.mouse.up()
   }else if(i===3)await drag(x,y+60,0,-114)
   else if(n!==0)await drag(x-54,y,106,0)
   assert(await p.evaluate(()=>s.kitchenHits>0),'shape gesture '+i)
   const left=await p.evaluate(()=>shapeGoal()-s.kitchenHits)
   for(let j=0;j<left;j++)await tap(next)
   }
   if(!n)await pic('rolled')
   await tap(next)
   assert(await p.evaluate(()=>{
    const b=normalize(JSON.parse(JSON.stringify(s)))
    return b.kitchenRecipe===s.kitchenRecipe&&b.job?.i===s.kitchenRecipe&&b.selected===0&&b.orderState[b.activeOrder]==='ACCEPTED'&&b.tasting.batch===s.tasting.batch
   }),'oven save')
   const heat=await p.locator('#heatControl').boundingBox()
   await p.waitForFunction(()=>$('heatControl').classList.contains('idealHeat')&&!$('heatControl').disabled)
   await p.touchscreen.tap(heat.x+heat.width/2,heat.y+heat.height/2)
   assert.equal(await p.evaluate(()=>s.fest.heat),2,'hit green zone')
   await p.waitForSelector('#finishChoices button')
   const pick=await p.evaluate(()=>festival.target()+1)
   const topping='#finishChoices button:nth-child('+pick+')'
   if(!n){
    const from=await p.locator(topping).boundingBox(),to=await p.locator('#workArt').boundingBox()
    const u=from.x+from.width/2,v=from.y+from.height/2
    await drag(u,v,to.x+to.width*.6-u,to.y+to.height*.43-v)
   }else await tap(topping)
   await p.waitForSelector('#celebrateClose')
   if(!n){
    await pic('letter')
    assert((await p.textContent('#celebrateText')).includes('내일'))
   }
   if(artisan){assert(await p.evaluate(i=>s.memories.book[i].ribbon,i));await pic('receipt-'+i)}
   assert.equal(await p.evaluate(()=>s.orders),n+1)
   assert(await p.evaluate(()=>!finishWork(Date.now(),0)&&s.fest.heat===2&&s.kitchenStage===5&&!!document.querySelector('.icingDrop')))
   console.log(n+1,await p.textContent('#benchRecipe'),await p.evaluate(()=>s.gold))
   await tap('#celebrateClose')
   await tap('#nextCustomer')
   assert.equal(await p.textContent('#storefront .profile b'),'Lv. '+await p.evaluate(()=>growth.level(s.skin)))
  }
  await pic('after')
  await tap('#storefront .heading')
  await pic('season')
  assert(await p.evaluate(()=>s.tasting.cards[2]>=7&&s.orders===7&&memories.roomCost()===400))
  await tap('#dock button:first-child')
  await tap('#storefront .accept')
  await p.waitForSelector('#leaveBench')
  assert(await p.evaluate(()=>s.tasting.batch>=7&&s.activeOrder===2&&s.path.flavor>=0))
  await pic('season-bake')
  const seasons=await p.evaluate(()=>{
   const old=s
   try{
    return [0,3,6,9].map(month=>{
     s=fresh();ensureOrders()
     const now=new Date(2026,month,15).getTime()
     acceptOrder(0,0,now);s.stock[0]=3;deliverOrder(0,false,now)
     s=normalize(JSON.parse(JSON.stringify(s)))
     const o=order(0,now)
     if(!acceptOrder(0,o.id,now)||!initKitchen(o.i,0)||kitchenNeeds()[bakerPath.taste(o)]<1)throw Error('seasonal order')
     s.kitchenStage=4;s.kitchenQty=o.qty;s.kitchenReadyAt=now
     if(!finishWork(now,1)||finishWork(now,1))throw Error('seasonal payment')
     return storefront.visitor(o).name+' '+bakerPath.dish(o)
    })
   }finally{s=old}
  })
  assert.equal(new Set(seasons).size,4)
  console.log(seasons)
  assert(await p.evaluate(()=>{
   const old=s
   try{
    const legacy=JSON.parse(JSON.stringify(fresh()));delete legacy.tasting
    s=normalize(legacy);ensureOrders();tastingMenu.welcome()
    if(s.tasting.next!==-1||s.tasting.cards.some(n=>n>=0))return false
    acceptOrder(0,0);const first=order(0)
    memories.visit({id:1,type:0,i:0},1,Date.now()-2*86400000)
    ensureOrders()
    const second=order(1)
    return JSON.stringify(first)===JSON.stringify(order(0))&&second.regular===3&&memories.story(second).includes('2/3')
   }finally{s=old}
  }))
  assert.deepEqual(errors,[])
  console.log(label,'seven deliveries, replay protection, real oven timers, seasons, legacy save and regular return passed')
 }catch(e){console.error(errors);await pic('error');throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
