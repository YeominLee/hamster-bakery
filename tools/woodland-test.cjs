// Run from the project root. Only isolated saves, no production Firebase.
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const url=process.env.BAKERY_PREVIEW||require('node:url').pathToFileURL(process.cwd()+'/index.html').href
const engine=process.argv.includes('--webkit')?webkit:chromium
async function run(){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  const p=await browser.newPage({locale:'ko-KR',viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'})
  const errors=[],loaded=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(/\/(guests|characters)\/(27|28|29|30)-/.test(r.url()))loaded.push(r.url())})
  await p.route(/^https?:/,r=>r.request().url().startsWith(url)?r.continue():r.abort())
  p.setDefaultTimeout(5500)
  const tap=q=>p.locator(q).first().tap()
  await p.goto(url);await require('./first-visit.cjs')(p);await tap('#trial')
  await p.waitForSelector('#storefront .character')
  assert.deepEqual(loaded,[])
  const queue=await p.evaluate(()=>{
   const before=JSON.parse(JSON.stringify(s))
   const a=before.memories.counter
   a.people.length=27;delete a.nextNeighbor;delete a.neighborBreak
   a.people[26].heart=72;a.people[1].declines=2
   const restored=normalize(before)
   if(restored.gold!==before.gold||restored.memories.counter.people[26].heart!==72||
    restored.memories.counter.people[1].declines!==2||restored.memories.counter.people.length!==31||
    restored.memories.counter.people.slice(27).some(b=>b.count||b.heart||b.declines))throw Error('old save')
   const ids=[],rnd=Math.random
   try{
    Math.random=()=>.98
    for(let n=0;n<36;n++){
     ensureOrders()
     const k=tastingMenu.front()[0],o=order(k)
     ids.push(counter.key(o))
     if(tori.invitation(o))tori.settle(o,1,Date.now())
     if(o.neighbor!=null&&(o.card>=0||o.arrival||[2,6].includes(o.type)||o.i===9))throw Error('reserved order')
     s.stock[o.i]=o.qty
     if(!acceptOrder(k,o.id)||!deliverOrder(k,true,Date.now(),true,true))throw Error('delivery '+n)
     if(deliverOrder(k))throw Error('duplicate payment')
    }
   }finally{Math.random=rnd}
   return ids
  })
  console.log('Guest queue:',queue.join(' '))
  assert.deepEqual(queue.filter(i=>i>=27).slice(0,4).sort(),[27,28,29,30])
  assert(!queue.slice(0,7).some(i=>i>=27))
  const seed=async(id,locale)=>{
   await p.evaluate(({id,locale})=>{
    lang=locale
    s=fresh();s.tasting.next=7;s.tasting.seasonDay=day()
    tori.settle({id:0,card:0,regular:-1,i:0},1,Date.now());s.orders=8
    s.memories.counter.coachDone=true
    s.orderIds[0]=12;ensureOrders()
    s.memories.counter.nextNeighbor=id-27
    counter.arrive(0,true)
    s=normalize(JSON.parse(JSON.stringify(s)))
    const o=order(0)
    if(counter.key(o)!==id||o.arrival||o.neighbor!==id||o.regular>=0)throw Error('queue restore '+JSON.stringify(o))
    s.stock[o.i]=o.qty
    render()
    counterHall.enter(0,'talk')
   },{id,locale})
  }
  const expression=async(id,mood)=>{
   const v=await p.locator('#serviceFloor .walkIn').evaluate(async el=>{await el.decode();return [el.src.split('/').pop(),el.naturalWidth]})
   assert.deepEqual(v,[id+'-'+mood+'.webp',512])
  }
  for(const [locale,width,height] of [['ko',390,844],['en',360,640],['ru',320,568]]){
   await p.setViewportSize({width,height})
   for(let id=27;id<=30;id++){
    await seed(id,locale)
    await expression(id,'hello')
    assert.equal(await p.locator('.guestBadge b').innerText(),await p.evaluate(i=>counter.neighbor(i).name,id))
    assert.equal(await p.locator('.chatLog .guest').innerText(),await p.evaluate(i=>counter.neighbor(i).story,id))
    assert.equal(await p.locator('.showGoals').count(),0)
    const issues=await p.evaluate(()=>[...document.querySelectorAll('.response,.startGuestBake,.serveStock,.guestBadge,.guestDetail')].filter(e=>{
     const b=e.getBoundingClientRect()
     return b.left<0||b.right>innerWidth+1||e.scrollWidth>e.clientWidth+2||e.matches('button')&&b.height<44
    }).map(el=>el.className))
    assert.deepEqual(issues,[],[locale,id,issues])
    if(locale==='ko'){
     await p.waitForTimeout(150)
     await p.screenshot({path:'output/neighbor-'+engine.name()+'-'+id+'.png'})
    }
    await tap('.response')
    await tap('.response')
    await expression(id,'joy')
    await tap('.closeChat')
    await p.evaluate(()=>{
     s=normalize(JSON.parse(JSON.stringify(s)))
     counterHall.enter(0,'talk')
    })
    assert.equal(await p.locator('.chatLog .me').count(),2)
    await tap('.serveStock');await tap('.wrapAction');await tap('.wrapAction')
    await p.waitForSelector('#serviceFloor[data-mode="paid"]')
    await expression(id,'joy')
    assert.deepEqual(await p.evaluate(id=>{
     const m=normalize(JSON.parse(JSON.stringify(s))).memories.counter.people[id]
     return [m.heart,m.count,m.chat.last.scene,m.chat.last.end,m.chat.visits,s.orders,deliverOrder(0)]
    },id),[5,1,38+id-27,0,1,9,false]) // 3 from stock delivery and 2 from conversation
    await tap('.closeChat')
    await seed(id,locale)
    await tap('.turnAway');await tap('.confirmDecline')
    await expression(id,'sad')
    assert.deepEqual(await p.evaluate(i=>[s.memories.counter.rep,s.memories.counter.people[i].declines],id),[28,1])
    await tap('.closeChat')
   }
   console.log(engine.name(),locale,width,'four guests, conversations, saved choices, wrapping, rewards, refusals OK')
  }
  await p.evaluate(()=>bakerPath.guestBook())
  assert.equal(await p.locator('#guestAlbum img[src*="assets/guests/"]').count(),4)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
