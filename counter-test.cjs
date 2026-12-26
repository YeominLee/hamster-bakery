// Isolated browser profiles. No production Firebase calls or writes.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict')
const wk=process.argv.includes('--webkit')
const url=process.env.BAKERY_PREVIEW||require('node:url').pathToFileURL(process.cwd()+'/index.html').href
;(async()=>{
 const browser=await (wk?webkit:chromium).launch(wk?{}:{channel:'chrome'})
 const errors=[]
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'ko-KR'})
  p.setDefaultTimeout(5500)
  p.on('pageerror',e=>errors.push(e.message))
  await p.route(/^https?:/,r=>r.request().url().startsWith(url)?r.continue():r.abort())
  const tap=q=>p.locator(q).first().tap()
  const snap=async label=>{
   await p.waitForTimeout(400)
   await p.screenshot({path:'output/counter-'+(wk?'wk-':'')+label+'.png'})
  }
  await p.goto(url);await require('./tools/first-visit.cjs')(p);await tap('#trial')
  assert.equal(await p.locator('#storefront .welcomeStrip').count(),1)
  assert.match(await p.locator('#storefront .guestName b').innerText(),/^토리/)
  await snap('home')
  await p.evaluate(()=>{s.orders=9;render()})
  assert.match(await p.locator('#storefront .target').innerText(),/클래식 조명/)
  await tap('#storefront .target')
  assert.equal(await p.evaluate(()=>tab),'bakery')
  assert.match(await p.locator('.parlor h2').innerText(),/9\/10/)
  await snap('lamp')
  await tap('.parlor .buy')
  assert.equal(await p.evaluate(()=>tab),'attic')
  await tap('#dock button:first-child')
  await tap('#storefront .accept');await p.waitForSelector('.startGuestBake')
  await tap('.chatActions .response:first-child')
  const greeting=await p.innerText('.chatLog .utterance:last-child div')
  await tap('.chatActions .response:last-child')
  assert.notEqual(await p.innerText('.chatLog .utterance:last-child div'),greeting)
  await tap('#serviceFloor .turnAway');await tap('.hallChoices .quiet');await tap('.hallBack')
  assert.equal(await p.evaluate(()=>s.memories.counter.rep),30)
  await tap('#storefront .accept');await p.waitForSelector('.startGuestBake');await tap('#serviceFloor .turnAway')
  await tap('.confirmDecline')
  assert(await p.evaluate(()=>s.orders===9&&s.memories.counter.rep===28&&!counter.decline(0,0)&&s.lastOrder[0].state==='DECLINED'))
  await p.waitForSelector('.startGuestBake')
  assert(!/^토리/.test(await p.locator('#storefront .guestName b').innerText()))
  assert.notEqual(await p.innerText('.guestBadge b'),'토리')
  await p.reload();await tap('#resumeBakery')
  assert(await p.evaluate(()=>s.memories.counter.rep===28&&s.memories.counter.skip===0&&s.orderIds.length===3))
  console.log('Single guest, gift destination, conversation, cancellation, refusal and reload OK')
  await p.evaluate(()=>{
   const assert=(v,msg)=>{if(!v)throw Error(msg)}
   const previous=s,random=Math.random
   try{
    const old=JSON.parse(JSON.stringify(s))
    delete old.memories.counter
    old.memories.studio.guestDays[3]=['2026-01-01','2026-01-02']
    s=normalize(old)
    assert(s.memories.counter.people[3].heart===10&&s.gold===old.gold&&s.orders===old.orders,'old save')
    s=fresh();s.tasting.next=7;s.tasting.seasonDay=day()
    ensureOrders()
    const serve=(k,hand,perfect,skilled)=>{
     const o=order(k)
     assert(acceptOrder(k,o.id)&&!counter.decline(k,o.id),'accepted')
     s.stock[o.i]=o.qty
     assert(deliverOrder(k,hand,Date.now(),perfect,skilled),'delivery')
     const log=JSON.stringify(s.memories.counter)
     assert(!deliverOrder(k,hand,Date.now(),perfect,skilled)&&JSON.stringify(s.memories.counter)===log,'replay')
    }
    Math.random=()=>0
    serve(0,true,false,false)
    assert(!s.memories.counter.pending&&s.memories.counter.waiting.every(v=>!v),'first guest common')
    s.orderKind[0]=0;s.orderIds[0]=6
    assert(counter.key(order(0))!==0,'same-day repeat')
    // Finish the day with two other regulars before Tori's return.
    s.orderKind[1]=1;s.orderKind[2]=4
    serve(1,false,false,false);serve(2,false,false,false)
    assert(bakeryDays.week().day===2&&counter.key(order(0))===0,'next-day return')
    serve(0,true,true,true)
    const a=s.memories.counter
    assert(a.people[0].count===2&&a.people[0].heart===18&&a.rep===34,'relationship')
    assert(a.pending?.friend===1&&a.pending.by===0,'hold through VIP')
    s=normalize(JSON.parse(JSON.stringify(s)))
    assert(s.memories.counter.pending?.friend===1,'pending preserved')
    serve(0,false,false,false)
    assert(s.memories.counter.people[2].heart===3&&s.memories.counter.rep===34,'stock')
    if(s.memories.counter.pending)serve(0,false,false,false)
    assert(order(0).arrival?.friend===1&&!s.unlockedSkins.includes(1),'locked guest')
    const now=Date.now()
    for(const [score,rep] of [[0,0],[75,1],[230,3],[400,5]]){
     const before=s.memories.counter.rep
     s.empire.contest={i:0,stage:4,start:now-1000,due:now+10000,ovenScore:score,penalty:0}
     assert(finishContest(1,now)&&!finishContest(1,now)&&s.memories.counter.rep===before+rep,'medal '+score)
     $('celebrate').hidden=true
    }
    s.memories.counter.rep=99;counter.medal(3)
    assert(s.memories.counter.rep===100,'cap')
    s=fresh();ensureOrders();s.memories.counter.rep=1
    counter.decline(0,0)
    assert(s.memories.counter.rep===0,'floor')
   }finally{Math.random=random;s=previous}
  })
  console.log('Migration, crafted and stock rewards, no replay, referrals, medals and caps OK')
  await p.evaluate(()=>{
   s=fresh();s.tasting.next=7;s.tasting.seasonDay=day();ensureOrders()
   s.memories.counter.waiting[0]={friend:14,id:0,by:3}
   home.navigate('bakery');save();render()
  })
  await p.reload();await tap('#resumeBakery')
  assert(await p.evaluate(()=>order(0).arrival?.friend===14&&s.unlockedSkins.length===1))
  await snap('visitor')
  await tap('#storefront .accept');await p.waitForSelector('.startGuestBake')
  await tap('.showGoals')
  await p.waitForSelector('#friendProfile[open]')
  assert.match(await p.innerText('#friendProfile'),/100,000,000,000/)
  await tap('.bioClose')
  await require('./gesture-test.cjs').guestBake(p)
  assert(await p.evaluate(()=>s.activeOrder===0&&$('benchPortrait').getAttribute('src').includes('hamsters/14/')))
  await p.evaluate(()=>{
   const n=Date.now();s.kitchenStage=4;s.kitchenReadyAt=n;s.kitchenQty=s.orderQty[0];s.fest.heat=2
   if(!finishWork(n,festival.target())||finishWork(n,0))throw Error('settlement')
  })
  await require('./gesture-test.cjs').handOver(p)
  await p.evaluate(()=>{
   if(s.memories.counter.people[25].heart!==12||s.unlockedSkins.includes(14))throw Error('unlock leak')
  })
  await snap('thanks')
  assert(await p.isHidden('.friendNote'))
  await tap('.receiptDetails summary')
  assert(await p.isVisible('.friendNote'))
  assert.match(await p.innerText('.friendNote'),/평판/)
  await tap('#celebrateClose')
  await p.evaluate(()=>{
   home.navigate('bakery')
   s.memories.counter.waiting[0]={id:s.orderIds[0],friend:14,by:1}
   if(counter.key(order(0))===25)throw Error('repeat locked guest')
   // Inspect the full cast on a fresh day, including the guest we just served.
   s=fresh();ensureOrders();render()
  })
  for(const language of ['ko','en','ru']){
   await p.evaluate(l=>{$('language').value=l;$('language').onchange()},language)
   const count=await p.evaluate(async()=>{
    const traits=new Set(),answers=new Set()
    for(let i=0;i<16;i++){
     s.memories.counter.waiting[0]={id:s.orderIds[0],friend:i,by:1}
     const o=order(0),v=storefront.visitor(o),f=cozyCast.read(i,li())
     if(v.name!==f.name)throw Error('name '+i)
     traits.add(f.personality);answers.add(v.line)
     for(const mood of [false,true]){
      const img=new Image();img.src=counter.portrait(o,mood);await img.decode()
     }
    }
    return [traits.size,answers.size]
   })
   assert.deepEqual(count,[16,16])
   for(const [width,height] of [[320,568],[360,675],[390,844]]){
    await p.setViewportSize({width,height})
    await p.waitForTimeout(150)
    const issues=await p.evaluate(()=>{
     const root=$('storefront').shadowRoot,problems=[]
     for(const el of root.querySelectorAll('.welcomeHeading button,.welcomeStrip,.guestName,.counterBread')){
      const r=el.getBoundingClientRect()
      if(r.bottom>root.querySelector('nav').getBoundingClientRect().top+1||r.left<0||r.right>innerWidth+1||
         el.scrollWidth>el.clientWidth+2||el.matches('button')&&r.height<44)problems.push(el.className)
     }
     return problems
    })
    assert.deepEqual(issues,[],language+' '+width+' '+issues)
   }
  }
  await p.setViewportSize({width:390,height:844})
  await p.evaluate(async()=>{
   $('language').value='ko';$('language').onchange()
   s=fresh();s.tasting.next=7;s.tasting.seasonDay=day();ensureOrders()
   for(let i=0;i<7;i++){
    const img=new Image();img.src=counter.portrait({type:i,card:-1,id:0,regular:-1},true);await img.decode()
    if(img.naturalWidth!==512)throw Error('smile '+i)
   }
   s.memories.counter.people[0]={count:12,heart:95}
   render()
  })
  await p.waitForSelector('#storefront img[src*="guests/0.webp"]')
  await snap('regular')
  await tap('#storefront .heading');await p.tap('.returnCounter');await p.waitForSelector('.hallChoices .turnAway');await snap('detail')
  await tap('.hallChoices .turnAway')
  assert.match(await p.innerText('.chatLog'),/30 → 28/)
  await tap('.hallChoices .quiet');await tap('.hallBack');await tap('#storefront .accept')
  await tap('.chatActions .response:first-child');await snap('chat')
  await tap('.hallBack')
  await p.setViewportSize({width:320,height:568})
  await p.evaluate(()=>home.navigate('bakery'))
  for(const language of ['ko','en','ru']){
   await p.evaluate(l=>{$('language').value=l;$('language').onchange()},language)
   await p.waitForTimeout(200)
   const clipped=await p.evaluate(()=>{
    const root=$('storefront').shadowRoot,issues=[]
    const box=sel=>root.querySelector(sel).getBoundingClientRect()
    for(let i=0;i<27;i++){
     s=fresh();ensureOrders();s.tasting.next=7;s.tasting.seasonDay=day()
     s.memories.tori.rows=[{date:day(),i:0,top:1}]
     s.orderIds=[30,31,32];s.orderKind[0]=i<7?i:0
     s.orderRecipe[0]=i===2?9:0;s.orderQty[0]=36;s.orders=9
     if(i>=7&&i<=10)s.tasting.cards[0]=i
     if(i>=11)s.memories.counter.waiting[0]={id:30,friend:i-11,by:1}
     s.memories.counter.people[i]={count:28,heart:100}
     s.memories.counter.rep=100;render()
     if(box('.counterBread img').height<32||box('.guestName').bottom>box('.welcomeStrip').bottom+1||
       box('.welcomeStrip').bottom>box('nav').top+1)issues.push(i)
    }
    return issues
   })
   assert.deepEqual(clipped,[],language+' small counter '+clipped)
  }
  console.log('81 small-screen guest layouts and direct refusal preview OK')
  assert.deepEqual(errors,[])
  console.log('Locked guest, 16 personalities x 3 languages, 9 touch layouts, 7 smiles, zero page errors')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
