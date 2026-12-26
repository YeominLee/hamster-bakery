// Mobile guest game only. Block production Firebase and run on file:// or a private preview.
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const engine=process.argv.includes('--webkit')?webkit:chromium
const url=process.env.BAKERY_PREVIEW||require('node:url').pathToFileURL(process.cwd()+'/index.html').href
const locale=process.argv.find(a=>['ko','en','ru'].includes(a))||'ko'
const [width,height]={ko:[390,844],en:[360,780],ru:[320,568]}[locale]
async function run(){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  const p=await browser.newPage({locale,isMobile:true,hasTouch:true,viewport:{width,height},reducedMotion:'reduce',serviceWorkers:'block'})
  const issues=[]
  p.on('pageerror',e=>issues.push(e.message))
  p.on('response',r=>{if(r.status()>=400)issues.push(r.url())})
  await p.route(/^https?:/,r=>r.request().url().startsWith(url)?r.continue():r.abort())
  p.setDefaultTimeout(10000)
  const tap=q=>p.locator(q).first().tap()
  const shot=key=>p.screenshot({path:'output/outcome-'+engine.name()+'-'+locale+'-'+key+'.png'})
  await p.goto(url);await require('./first-visit.cjs')(p);await tap('#trial')
  await p.waitForSelector('#storefront .character')
  await p.evaluate(()=>{
   window.useGuest=(i=11)=>{
    const k=tastingMenu.front()[0]
    s.memories.counter.waiting[k]={id:s.orderIds[k],friend:i,by:null}
    return k
   }
   s.orders=12;s.empire.handmadeOrders=12;s.gold=600;s.combo=3;s.fest.chain=2
   const k=useGuest()
   s.stock[s.orderRecipe[k]]=8 // enough for stock delivery, still not consumed by a bad bake
   if(lang==='ru')s.memories.counter.rep=1
   render()
  })
  const read=()=>p.evaluate(()=>[s.gold,s.stock,s.orders,s.sold,s.xp,RECIPES.map((_,i)=>s.path.mastery[i]||0),s.crew,s.empire.handmadeOrders,s.memories.book,s.daily.craft])
  const stats=()=>p.evaluate(()=>[s.memories.counter.rep,bakeryDays.week().visits,s.combo,s.fest.chain,s.fest.fever])
  const before=await read()
  const beforeVisit=await stats()
  const loss=Math.min(2,beforeVisit[0])
  const result=new RegExp('0 G.*−'+loss)
  await tap('#storefront .accept')
  await p.waitForSelector('[data-mode="talk"] .startGuestBake')
  const face=async key=>{
   await p.waitForFunction(k=>{const img=document.querySelector('.walkIn');return img?.src.endsWith(k+'.webp')&&img.complete&&img.naturalWidth},key)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  await face('11-enter')
  await shot('enter')
  await tap('.startGuestBake')
  await p.waitForSelector('#ingredientButtons button')
  // Play every step on the main device. Also exercise the late/mistimed heat
  // branch on the compact devices without sleeping through another bake.
  if(locale==='ko'){
   if(await p.locator('#ingredientHint').isVisible())await tap('#ingredientHint')
   for(let j=0;j<14&&await p.locator('#ingredientButtons .wanted').count();j++)await tap('#ingredientButtons .wanted')
   await tap('#specialBakeButton')
   for(let k=0;k<12&&await p.evaluate(()=>s.kitchenStage===1||s.kitchenStage===2&&s.kitchenHits<shapeGoal());k++)await require('../gesture-test.cjs').work(p)
   await tap('#specialBakeButton')
   await p.waitForSelector('#finishChoices button:enabled',{timeout:25000})
   assert.equal(await p.evaluate(()=>s.fest.heat),0)
  }
  const job=await p.evaluate(fullRun=>{
   const k=s.activeOrder
   if(k<0||!s.fest.batch.front||s.orderState[k]!=='ACCEPTED')throw Error('no counter order')
   if(!fullRun){
    s.kitchenStage=4;s.kitchenQty=s.orderQty[k];s.kitchenReadyAt=Date.now()-20000
    s.fest.heat=1
    render()
   }
   return {k,id:s.orderIds[k],bad:(festival.target()+1)%3,guest:counter.key(order(k))}
  },locale==='ko')
  await p.waitForSelector('#finishChoices button:enabled')
  await p.waitForSelector('#freshTiming.atRisk')
  assert.match(await p.innerText('#freshTiming'),result)
  assert.deepEqual(await p.evaluate(()=>{
   const b=s.fest.batch,heat=s.fest.heat,active=s.activeOrder,n=s.orders,h=s.empire.handmadeOrders
   const safe=[]
   s.fest.heat=2;safe.push(festival.atRisk());s.fest.heat=heat
   const quick=b.quick;b.quick=true;safe.push(festival.atRisk());b.quick=quick
   s.orders=s.empire.handmadeOrders=0;safe.push(festival.atRisk());s.orders=n;s.empire.handmadeOrders=h
   s.activeOrder=-1;safe.push(festival.atRisk());s.activeOrder=active
   return [...safe,festival.atRisk()]
  }),[false,false,false,false,true])
  await shot('warning')
  await tap(locale==='ru'?'#plainFinish':'#finishChoices button:nth-child('+(job.bad+1)+')')
  await p.waitForSelector('#serviceFloor[data-mode="failed"]')
  await face('11-sad')
  await shot('lost')
  assert.match(await p.innerText('.bakeLoss'),result)
  assert.deepEqual(await read(),before)
  assert.deepEqual(await stats(),[beforeVisit[0]-loss,1,0,0,0])
  assert(await p.evaluate(({id,k,guest})=>{
   const last=s.lastOrder[k],person=s.memories.counter.people[guest]
   return last?.state==='FAILED'&&last.id===id&&s.orderIds[k]!==id&&s.kitchenRecipe===-1&&
    s.activeOrder===-1&&!s.fest.batch.parcel&&!finishWork(Date.now(),1)&&!deliverOrder(k)&&
    !person.declines&&!person.count&&person.heart===0&&counter.unavailable(guest)
  },job))
  assert.deepEqual(await stats(),[beforeVisit[0]-loss,1,0,0,0])
  await tap('#serviceFloor .nextCustomer')
  await p.waitForSelector('[data-mode=talk] .startGuestBake')
  assert(!await p.locator('.walkIn').evaluate(el=>el.src.endsWith('11-enter.webp')))
  await p.reload();await tap('#resumeBakery')
  await p.waitForSelector('#storefront .character')
  assert.deepEqual(await read(),before)
  assert.deepEqual(await stats(),[beforeVisit[0]-loss,1,0,0,0])
  assert.equal(await p.evaluate(k=>s.lastOrder[k].state,job.k),'FAILED')
  // Try the next guest. Miss heat but save the batch with a late, correct topping.
  await p.evaluate(()=>{
   const k=tastingMenu.front()[0]
   s.memories.counter.waiting[k]={id:s.orderIds[k],friend:2,by:null};render()
  })
  await require('../gesture-test.cjs').guestBake(p)
  const target=await p.evaluate(()=>{
   const k=s.activeOrder
   s.kitchenStage=4;s.kitchenQty=s.orderQty[k];s.kitchenReadyAt=Date.now()-20000
   s.fest.heat=0
   render();return festival.target()
  })
  await p.waitForSelector('#finishChoices button:enabled')
  await tap('#finishChoices button:nth-child('+(target+1)+')')
  await p.waitForSelector('[data-mode=parcel] .wrapAction')
  await tap('.wrapAction');await tap('.wrapAction')
  await face('2-joy')
  await p.waitForSelector('.receiptNext')
  assert(await p.evaluate(()=>s.orders===13&&s.gold>600&&s.empire.handmadeOrders===13&&s.lastOrder.some(v=>v?.state==='COMPLETED')))
  await shot('won')
  await p.evaluate(()=>{$('celebrate').hidden=true;home.navigate('bakery')})
  const unique=new Set()
  for(let tier=1;tier<=15;tier++){
   if(tier>1)await p.evaluate(()=>{
    s.gold=LIMIT;s.signatureSeals[s.room-1]=signatureRow()[7]
    if(!expandBakery())throw Error('upgrade '+s.room)
    $('celebrate').hidden=true;render()
   })
   const source='tier-'+tier+'.webp'
   await p.waitForFunction(file=>$('storefront').shadowRoot.querySelector('.scene').style.getPropertyValue('--room').includes(file),source)
   const bg=await p.locator('#storefront .room').evaluate(n=>getComputedStyle(n).backgroundImage)
   assert(bg.includes(source),bg)
   unique.add(bg)
   if([1,4,8,15].includes(tier))await shot('shop'+tier)
  }
  assert.equal(unique.size,15)
  if(locale==='ko')assert.equal(await p.evaluate(async()=>{
   const paths=new Set()
   for(let friend=0;friend<16;friend++){
    const o={arrival:{friend}}
    for(const src of [counter.portrait(o,true),counter.disappointed(o)]){
     const picture=new Image()
     picture.src=src
     await picture.decode()
     if(!picture.naturalWidth)throw Error(src)
     paths.add(src)
    }
   }
   return paths.size
  }),32)
  // A bulk order can take two rounds. Use the actual "Bake again" control
  // and leave the successfully baked portion on the shelf if round two fails.
  const bulk=await p.evaluate(()=>{
   s=fresh();ensureOrders();tastingMenu.welcome();s.orders=s.empire.handmadeOrders=6
   const k=tastingMenu.front()[0],i=s.orderRecipe[k]
   s.orderQty[k]=36;s.memories.counter.waiting[k]={id:s.orderIds[k],friend:11,by:null}
   if(!acceptOrder(k,s.orderIds[k])||!initKitchen(i,k))throw Error('bulk setup')
   s.fest.batch.front=true;s.kitchenStage=4;s.kitchenReadyAt=Date.now();s.kitchenQty=3
   s.fest.heat=2
   if(!finishWork(Date.now(),'plain')||s.stock[i]<3||s.stock[i]>=36)throw Error('good heat, no topping')
   home.navigate('orders',1);render()
   return {k,i,stock:s.stock[i],gold:s.gold}
  })
  await tap('#repeatBake')
  assert(await p.evaluate(()=>s.fest.batch.front&&validKitchenOrder()),'bulk repeat lost its counter order')
  await p.evaluate(()=>{
   s.kitchenStage=4;s.kitchenReadyAt=Date.now()-10000;s.kitchenQty=3;s.fest.heat=0
   render()
  })
  await p.waitForSelector('#freshTiming.atRisk')
  await p.waitForSelector('#plainFinish:enabled')
  await tap('#plainFinish')
  await p.waitForSelector('#serviceFloor[data-mode=failed]')
  assert(await p.evaluate(({k,i,stock,gold})=>s.stock[i]===stock&&s.gold===gold&&s.orders===6&&s.lastOrder[k].state==='FAILED',bulk))
  assert.deepEqual(issues,[])
  console.log(engine.name(),locale,'poor batch, no payout, no replay, reload, rescued order, joy, 15 expansions OK')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
