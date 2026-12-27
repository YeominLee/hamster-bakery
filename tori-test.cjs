const {chromium,webkit,devices}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
const url=process.env.BAKERY_PREVIEW||require('node:url').pathToFileURL(process.cwd()+'/index.html').href
const wk=process.argv.includes('--webkit'),tag=wk?'webkit':'chrome'
;(async()=>{
 const browser=await (wk?webkit:chromium).launch(wk?{}:{channel:'chrome'})
 const p=await browser.newPage({...devices['iPhone 13'],viewport:{width:390,height:844},deviceScaleFactor:1,locale:'ko-KR'})
 await p.route(/^https?:/,r=>r.request().url().startsWith(url)?r.continue():r.abort())
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(6000)
 const tap=q=>p.locator(q).first().tap()
 const snap=async n=>{await p.waitForTimeout(210);await p.screenshot({path:'output/tori-'+tag+'-'+n+'.png'})}
 fs.mkdirSync('output',{recursive:true})
 try{
  await p.goto(url);await require('./tools/first-visit.cjs')(p);await tap('#trial')
  await require('./gesture-test.cjs').guestBake(p)
  await p.waitForSelector('#toriChoice button')
  await snap('choose')
  await tap('#toriChoice button:nth-child(2)')
  assert.equal(await p.evaluate(()=>s.kitchenRecipe),7)
  await p.reload();await tap('#resumeBakery');await tap('#storefront .accept');await p.waitForSelector('#leaveBench')
  assert.equal(await p.evaluate(()=>s.kitchenRecipe),7)
  for(let i=0;i<12&&await p.locator('#ingredientButtons .wanted').count();i++)await tap('#ingredientButtons .wanted')
  await tap('#specialBakeButton')
  for(let i=0;i<14&&await p.evaluate(()=>s.kitchenStage<3);i++)await require('./gesture-test.cjs').work(p)
  // The first untimed cookie pauses in green for beginners, then finishes
  // on its own. Assert the pause instead of relaxing the completion deadline.
  await p.waitForSelector('#heatControl.idealHeat')
  await p.waitForTimeout(1100)
  assert(await p.isVisible('#heatControl.idealHeat'),'first oven held for a new player')
  await p.waitForSelector('#finishChoices button')
  await p.waitForTimeout(2500)
  await tap('#finishChoices button:nth-child(2)')
  await require('./gesture-test.cjs').handOver(p);await p.waitForSelector('.receiptNext')
  assert.deepEqual(await p.evaluate(()=>[s.orders,s.memories.tori.rows[0].i,s.memories.tori.rows[0].top,s.fest.batch.onTime,tori.due()]),[1,7,1,true,false])
  await snap('first')
  assert(await p.locator('.receiptSplit').isVisible())
  assert(await p.evaluate(()=>{
   const line=document.querySelector('.receiptSplit').textContent
   const total=document.querySelector('.payLine strong').textContent
   const digits=str=>str.replace(/,/g,'').match(/\d+/g).map(Number)
   return digits(line).reduce((a,b)=>a+b,0)===digits(total)[0]
  }))
  const result=await p.evaluate(()=>{
   const d=s.memories.tori,first=d.rows[0],out=[]
   for(const top of [0,2,1]){
    first.top=top
    const view=node('div','')
    first.date='2020-01-02';tori.archive(view);out.push(view.textContent)
   }
   first.top=1;first.date=day()
   return out
  })
  assert.notEqual(result[0],result[1])
  assert.equal(new Set(result.map(line=>line.split('\n').at(-1))).size,3,'three distinct cookie memories')
  await tap('.receiptNext');await p.waitForSelector('.startGuestBake');await tap('.hallBack')
  await tap('#storefront nav button:nth-child(4)')
  assert.match(await p.locator('#pages .toriLog summary').first().innerText(),/1\/7/)
  assert(!/토리 · \d\/3/.test(await p.locator('#pages').innerText()))
  await tap('#dock button:first-child')
  // Age the saved calendar keys without running the clock or awarding offline income.
  for(let j=1;j<7;j++){
   const k=await p.evaluate(j=>{
    // Tori's letters use calendar dates, while her place in line uses shop days.
    while(bakeryDays.week().visits){
     const slot=tastingMenu.front()[0],o=order(slot)
     if(counter.key(o)===0)throw Error('Tori repeated before next shop day')
     s.stock[o.i]=o.qty
     if(!acceptOrder(slot,o.id)||!deliverOrder(slot))throw Error('finish shop day')
    }
    const d=s.memories.tori
    const prev=new Date();prev.setDate(prev.getDate()-(j===2?4:1))
    for(let i=0;i<d.rows.length;i++)d.rows[i].date='2020-01-0'+(i+1)
    d.rows.at(-1).date=day(prev)
    for(const v of [s.memories.visits[0],s.memories.studio.guestDays[0]])if(v.length){
     if(typeof v.at(-1)==='string')v[v.length-1]=day(prev)
     else v.at(-1).date=day(prev)
    }
    d.date=day(prev);s=normalize(JSON.parse(JSON.stringify(s)));ensureOrders()
    // Neighbors or referrals can reserve all three slots. Serve them before
    // looking for a letter rather than overwriting one of their tickets.
    let k=s.tasting.regulars.indexOf(0)
    for(let n=0;k<0&&n<15;n++){
     const slot=tastingMenu.front()[0],o=order(slot)
     if(tori.invitation(o)){k=slot;break}
     s.stock[o.i]=o.qty
     if(!acceptOrder(slot,o.id)||!deliverOrder(slot))throw Error('neighbor before letter')
     ensureOrders()
     k=s.tasting.regulars.indexOf(0)
    }
    if(k<0)throw Error('No Tori ticket, '+JSON.stringify([s.orderKind,s.tasting.cards,s.tasting.regulars,j]))
    if(!acceptOrder(k,s.orderIds[k])||!initKitchen(s.orderRecipe[k],k))throw Error('story acceptance')
    home.navigate('orders',1);render.prev='';render();return k
   },j)
   if(await p.isVisible('#celebrateClose'))await tap('#celebrateClose')
   await p.waitForSelector('.toriBreads')
   assert(await p.locator('#toriChoice .reply').isVisible())
   if(j===1)await snap('reply')
   await tap('#toriChoice button:nth-child(2)')
   const cake=await p.evaluate(k=>{
    s.kitchenStage=4;s.kitchenReadyAt=Date.now()-60000;s.kitchenQty=order(k).qty
    render.prev='';render()
    return s.kitchenRecipe===9
   },k)
   if(await p.evaluate(()=>donutGlaze.pending()))await require('./gesture-test.cjs').glaze(p)
   if(cake)await require('./gesture-test.cjs').decorateCake(p)
   assert(await p.evaluate(n=>{
    s.kitchenReadyAt=Date.now()-60000
    const success=finishWork(Date.now(),n%3)
    render.prev='';render()
    return success&&!finishWork(Date.now(),0)&&!tori.due()&&s.memories.tori.rows.length===n+1
   },j),'branch day '+j)
   await tap('.receiptNext')
  }
  // The independent shop-day story may open while serving neighbors.
  await p.addLocatorHandler(p.locator('.breakfastStory[open]'),()=>tap('.breakfastStory .finish'))
  await tap('#storefront nav button:nth-child(4)')
  await tap('.toriLog summary')
  assert.equal(await p.locator('.toriLog p').count(),7)
  await snap('album')
  console.log('first cookie via UI, late topping, both replies, skipped days and seven letters OK')
  await p.evaluate(()=>{
   // A separate fixture for the third paid delivery and a familiar ordinary ticket.
   s=fresh();ensureOrders();s.tasting.next=-1
   s.path.mastery[0]=1;s.memories.book[0]={i:0,card:-1,baker:0,date:day(),top:0,flavor:-1,marks:[],bits:1,best:1,times:1}
   for(let k of [1,2]){acceptOrder(k,s.orderIds[k]);s.stock[s.orderRecipe[k]]=s.orderQty[k];if(!deliverOrder(k))throw Error('stock')}
   acceptOrder(0,0);initKitchen(0,0);home.navigate('orders',1);render.prev='';render()
  })
  await tap('#toriChoice button')
  const r=await p.locator('#workArt').boundingBox()
  await p.mouse.move(r.x+r.width/2,r.y+r.height*.75);await p.mouse.down()
  await p.mouse.move(r.x+r.width/2,r.y+r.height*.4,{steps:8});await p.mouse.up()
  await p.waitForSelector('.dayGift')
  assert(await p.evaluate(()=>s.orders===3&&s.memories.tori.count===3&&!finishWork(Date.now(),0)))
  await tap('.dayGift');await p.waitForSelector('.toriPot')
  await tap('#roomScene .pet');await snap('gift')
  assert(await p.locator('.petNote').innerText().then(t=>t.includes('물')))
  assert.deepEqual(errors,[])
  console.log(tag,'one gesture, normal oven duration, once-only delivery, third guest room gift OK')
 }catch(e){console.error(errors);await snap('error');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
