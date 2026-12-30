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
  const shot=key=>p.screenshot({path:'output/reputation-'+engine.name()+'-'+locale+'-'+key+'.png'})
  await p.goto(url);await require('./first-visit.cjs')(p);await tap('#trial')
  await p.waitForSelector('#storefront .character')
  // Check the rates through real ticket generation and sale quotes.
  const table=await p.evaluate(()=>{
   const original=s
   try{
    s=structuredClone(original)
    s.stock.fill(0);s.stock[0]=100;s.workers=10
    return [0,1,9,10,19,20,39,40,59,60,79,80,100].map(rep=>{
     const a=s.memories.counter
     a.revival=null;a.rep=rep
     const kinds=[]
     for(let id=20;id<40;id++){
      s.orderIds[0]=id;newOrder(0);kinds.push(order(0).type)
     }
     const balance=s.gold
     advance(s.lastUpdated+15000)
     return [shopRep.quota(rep),kinds.filter(i=>i===2).length,kinds.includes(6),
      bakerPath.tipGold({reward:200}),growth.sale()/price(0),growth.sale({i:0,qty:100})/price(0),
      s.gold-balance,orderBase(0,3,0)]
    })
   }finally{s=original}
  })
  assert.deepEqual(table.map(row=>row[0]),[2,2,2,3,3,3,3,4,4,5,5,6,7])
  assert.deepEqual(table.map(row=>row[1]),[0,0,0,0,0,4,4,4,4,4,4,6,6])
  assert(!table[0][2]&&table[5][2])
  assert.deepEqual(table.map(row=>row[3]),[100,100,100,100,100,100,100,100,100,115,115,130,130])
  assert(table.every(row=>row[6]===0),'no passive gold at any reputation')
  assert.deepEqual(table[0].slice(4,6),[80,50])
  assert.deepEqual(table[2].slice(4,6),[80,80])
  assert.deepEqual(table[3].slice(4,6),[100,100])
  assert.equal(table[0][7],Math.round(table[3][7]*.8))
  const home='#storefront .scene'
  const lighting=async()=>p.locator(home).evaluate(el=>['--exposure','--warmth'].map(k=>+el.style.getPropertyValue(k)))
  const normal=await lighting()
  await p.evaluate(()=>{
   s.orders=s.empire.handmadeOrders=12;s.baked=40;s.gold=1000
   // This daytime-only recovery scenario needs all three visitor slots.
   // Until the evening series is complete, the last slot is reserved for the pair.
   s.sunset.paid=s.sunset.paid.map((_,i)=>({day:i+1,gold:0}))
   if(sundown.running())throw Error('evening still reserved')
   s.stock[0]=50;s.tasting.next=-1;s.tasting.cards.fill(-1);s.tasting.regulars.fill(-1)
   s.orderRecipe.fill(0);s.orderQty.fill(3)
   const a=s.memories.counter,k=tastingMenu.front()[0]
   a.rep=2;a.people[13].heart=83;a.people[13].count=8
   a.waiting[k]={id:s.orderIds[k],friend:11,by:null}
   render();save()
  })
  const stats=()=>p.evaluate(()=>[s.memories.counter.rep,s.memories.counter.revival?.step??null,s.orders])
  const reload=async()=>{
   await p.reload();await tap('#resumeBakery');await p.waitForSelector(home)
  }
  const wrap=async()=>{
   await p.waitForSelector('[data-mode=parcel] .wrapAction')
   await tap('.wrapAction');await tap('.wrapAction')
  }
  const bake=async grade=>{
   await tap('.startGuestBake')
   await p.waitForSelector('#ingredientButtons button')
   const target=await p.evaluate(grade=>{
    const k=s.activeOrder
    if(k<0||s.orderState[k]!=='ACCEPTED'||!s.fest.batch.front)throw Error('missing ticket')
    s.kitchenStage=4;s.kitchenQty=s.orderQty[k];s.kitchenReadyAt=Date.now()
    s.fest.heat=grade==='fail'?0:2
    render();return festival.target()
   },grade)
   await p.waitForSelector('#finishChoices button:enabled')
   await tap(grade==='perfect'?'#finishChoices button:nth-child('+(target+1)+')':'#plainFinish')
  }
  const guest=()=>p.evaluate(()=>counter.key(order(tastingMenu.front()[0])))
  const clear=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await tap('#storefront .accept')
  await tap('.turnAway');await tap('.confirmDecline')
  await p.waitForFunction(()=>s.memories.counter.rep===0,null,{timeout:3000}).catch(async e=>{
   await shot('decline-error');console.error(await p.locator('#serviceFloor').innerText(),issues);throw e
  })
  await p.waitForSelector('[data-mode=talk] .readWarning')
  assert.deepEqual(await stats(),[0,0,12])
  const wear=()=>p.locator(home).getAttribute('data-wear')
  assert.equal(await p.locator('.hallView').getAttribute('data-wear'),'ruin')
  assert.equal(await guest(),13)
  await reload()
  await p.waitForSelector(home+'[data-reaction=sad]')
  assert.equal(await wear(),'ruin')
  assert.equal(await guest(),13)
  await clear();await shot('crisis')
  const dark=await lighting()
  await tap('#storefront .heading')
  await p.waitForSelector('.reputationCard')
  assert.equal(await p.locator('.recoveryStep').count(),3)
  assert.match(await p.innerText('.recoveryStep[aria-current=step]'),/\+3/)
  await clear();await shot('letter')
  await tap('.returnCounter')
  await p.waitForSelector('.readWarning')
  assert.equal(await p.locator('.serveStock').count(),0)
  await clear();await shot('regular')
  await bake('good')
  assert.equal(await guest(),13)
  assert.deepEqual(await stats(),[0,0,12])
  // A reload before handover must not advance a task, switch the guest, or pay.
  await reload()
  assert.equal(await guest(),13)
  assert.deepEqual(await stats(),[0,0,12])
  await tap('#storefront .accept')
  await wrap()
  await p.waitForSelector('.receiptNext')
  assert.deepEqual(await stats(),[3,1,13])
  await reload()
  assert.deepEqual(await stats(),[3,1,13])
  assert.equal(await wear(),'broken')
  assert.notEqual(await guest(),13)
  assert.equal(await p.evaluate(()=>counter.bond(order(tastingMenu.front()[0])).count),0)
  assert.equal(await p.evaluate(()=>shopRep.batchRate(s.memories.counter)),.8)
  await tap('#storefront .accept')
  await tap('.serveStock')
  await wrap()
  await p.waitForSelector('.nextCustomer')
  assert.deepEqual(await stats(),[6,2,14])
  assert.equal(await p.locator('.hallView').getAttribute('data-wear'),'repair')
  const before=await p.evaluate(()=>s.gold)
  await tap('.nextCustomer')
  await bake('fail')
  await p.waitForSelector('[data-mode=failed]')
  assert.deepEqual(await stats(),[6,2,14])
  assert.equal(await p.evaluate(()=>s.gold),before)
  await reload()
  assert.deepEqual(await stats(),[6,2,14])
  assert.equal(await wear(),'repair')
  assert.equal(await p.evaluate(()=>bakeryDays.week().max),2)
  await tap('#storefront .accept')
  await bake('perfect')
  await wrap()
  await p.waitForSelector('.receiptNext')
  assert.deepEqual(await stats(),[10,null,15])
  await shot('success')
  await tap('.receiptHome')
  await p.waitForSelector(home+'[data-reaction=joy]')
  assert.equal(await wear(),'dust')
  await clear();await shot('joy')
  await reload()
  assert.deepEqual(await stats(),[10,null,15])
  await p.evaluate(()=>{shopRep.change(90);render()})
  await p.waitForFunction(()=>$('storefront').shadowRoot.querySelector('.scene').dataset.light.startsWith('100/'))
  assert.equal(await wear(),null)
  await clear();await shot('prestige')
  const bright=await lighting()
  for(let i=0;i<2;i++)assert(dark[i]<normal[i]&&normal[i]<bright[i])
  // A legacy save with every regular permanently blocked still has a recovery path.
  const prior=await p.evaluate(()=>{
   const a=s.memories.counter
   a.rep=0
   for(const b of a.people)b.declines=3
   render()
   return [s.gold,s.orders,s.sold]
  })
  await tap('#storefront .tickets .buy')
  await p.waitForSelector('#ingredientButtons button')
  const exercise=await p.evaluate(()=>{
   const results=[]
   for(let i=0;i<4;i++){
    if(i&&!initKitchen(0))throw Error('practice did not start')
    const now=Date.now()
    s.kitchenStage=4;s.kitchenQty=3;s.kitchenReadyAt=now;s.fest.heat=2
    const pick=i===3?festival.target():'plain'
    if(!finishWork(now,pick)||finishWork(now,pick))throw Error('duplicate bake')
    results.push(s.memories.counter.rep)
   }
   return [results,[s.gold,s.orders,s.sold],s.memories.counter.people.every(b=>b.declines===3)]
  })
  assert.deepEqual(exercise,[[3,6,6,10],prior,true])
  assert.deepEqual(issues,[])
  console.log(JSON.stringify({engine:engine.name(),locale,width,dark,normal,bright,tiers:table.length,reputation:[2,0,3,6,6,10]}))
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
