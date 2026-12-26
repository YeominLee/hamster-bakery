// Isolated, local saves only. Never contact the production account service.
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const engine=process.argv.includes('--webkit')?webkit:chromium
const url=process.env.BAKERY_PREVIEW||require('node:url').pathToFileURL(process.cwd()+'/index.html').href
async function run(){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  const p=await browser.newPage({locale:'ko-KR',isMobile:true,hasTouch:true,viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route(/^https?:/,r=>r.request().url().startsWith(url)?r.continue():r.abort())
  p.setDefaultTimeout(6000)
  const tap=q=>p.locator(q).first().tap()
  const shot=name=>p.screenshot({path:'output/bonds-'+engine.name()+'-'+name+'.png'})
  await p.goto(url);await require('./first-visit.cjs')(p);await tap('#trial')
  await p.waitForSelector('#storefront .character')
  const stats=await p.evaluate(()=>{
   window.seedBonds=()=>{
    s=fresh()
    s.tasting.next=7;s.tasting.seasonDay=day()
    tori.settle({id:0,card:0,regular:-1,i:0},1,Date.now());s.orders=8
    s.memories.counter.coachDone=true
    s.orderIds[0]=12;ensureOrders()
    s.orderKind[0]=1;s.orderRecipe[0]=0
    s.tasting.cards[0]=s.tasting.regulars[0]=-1
    return s.memories.counter
   }
   const a=seedBonds()
   s.unlockedSkins=[0,1]
   s.gold=4567
   a.people[13].declines=3
   const old=JSON.parse(JSON.stringify(s))
   const v=old.memories.counter
   delete v.week.date;delete v.week.seen;delete v.lastGuest
   v.people[0].chat={visits:2,last:{scene:27,end:1}}
   const migrated=normalize(old),c=migrated.memories.counter
   if(c.people[0].chat.talk!==4||c.people[0].chat.token!==1||c.week.seen!==c.week.day||migrated.gold!==s.gold||String(migrated.unlockedSkins)!=='0,1')throw Error('migration')
   const random=Math.random
   try{
    // Equal intervals sample every probability band without flaky random trials.
    const trial=(talk,heart)=>{
     const b=a.people[27];b.chat.talk=talk;b.heart=heart
     let locked=0,repeat=0
     for(let i=0;i<1000;i++){
      Math.random=()=>(i+.5)/1000
      a.neighborBreak=1
      counter.arrive(0,true)
      const o=order(0),id=counter.key(o)
      if(o.arrival){
       if(o.arrival.by!==null||[11,12,13].includes(id))throw Error('ineligible guest')
       locked++
      }
      if(id===27)repeat++
      if(o.i!==0||o.type!==1||o.qty!==s.orderQty[0])throw Error('order overwritten')
     }
     return [locked,repeat]
    }
    const stats=[trial(0,0),trial(3,6),trial(30,50)]
    a.people[27].declines=3
    stats.push(trial(30,50))
    Math.random=()=>0
    for(const [key,array,n] of [['VIP',s.orderKind,2],['festival',s.orderKind,6],['cake',s.orderRecipe,9],['tasting',s.tasting.cards,3],['story',s.tasting.regulars,0]]){
     const value=array[0];array[0]=n;a.neighborBreak=1;counter.arrive(0,true)
     if(a.waiting[0])throw Error('protected '+key)
     array[0]=value
    }
    a.neighborBreak=1;counter.arrive(0,true)
    s=normalize(JSON.parse(JSON.stringify(s)))
    if(counter.key(order(0))!==14||order(0).arrival.by!==null||String(s.unlockedSkins)!=='0,1')throw Error('locked visitor restore')
    render();counterHall.enter(0,'talk')
    return stats
   }finally{Math.random=random}
  })
  assert.deepEqual(stats,[[250,0],[250,60],[250,440],[250,0]])
  await p.waitForSelector('.showGoals')
  await tap('.response');await tap('.closeChat')
  assert.deepEqual(await p.evaluate(()=>[s.unlockedSkins,counter.bond(order(0)).heart]),[[0,1],0])
  console.log(engine.name(),'old save, solo visitor, protected orders, 4 x 1000 alternate draws [locked, repeat]',stats)
  for(const [locale,width,height] of [['ko',390,844],['en',360,640],['ru',320,568]]){
   await p.setViewportSize({width,height})
   const links=await p.evaluate(locale=>{
    lang=locale
    let checked=0
    for(const [id,from,scene] of [[27,0,27],[28,29,40],[29,1,1],[30,28,39]]){
     const lines=new Set()
     for(const pick of [0,1,2]){
      const a=seedBonds()
      const sender=a.people[from];sender.count=1
      if(pick!==2){
       sender.chat.active={ticket:3,scene,picks:[0,pick]}
       guestStories.delivered(sender,{id:3})
      }
      a.nextNeighbor=id-27
      counter.arrive(0,true)
      s=normalize(JSON.parse(JSON.stringify(s)))
      const o=order(0),b=counter.bond(o)
      if(counter.key(o)!==id)throw Error('wrong speaker')
      const view=guestStories.script(id,o,b,counter.profile(o))
      if(view.variant!==pick||view.scene!==42+id-27)throw Error('wrong variant '+JSON.stringify(view))
      lines.add(view.history.at(-1).text)
      for(let turn=0;turn<2;turn++){
       const v=guestStories.script(id,o,b,counter.profile(o))
       if(!guestStories.choose(0,o,b,v,1)||guestStories.choose(0,o,b,v,1))throw Error('replayed reply')
      }
      if(guestStories.delivered(b,o)!==2||guestStories.delivered(b,o)!==0)throw Error('double credit')
      if(guestStories.script(id,o,b,counter.profile(o)).scene!==38+id-27)throw Error('missing personal story')
      checked++
     }
     if(lines.size!==3)throw Error('identical start')
    }
    const a=seedBonds()
    a.people[0].count=1;a.people[0].chat.token=0
    a.people[30].chat.token=0
    const bear={id:5,regular:3,card:-1}
    const line=counter.profile(bear).story
    a.people[30].chat.token=1
    if(line===counter.profile(bear).story)throw Error('boat name')
    a.week.visits=a.week.max-1
    counter.arrive(0,true);s.stock[order(0).i]=order(0).qty
    render();counterHall.enter(0,'talk')
    return checked
   },locale)
   assert.equal(links,12)
   const opening=await p.locator('.chatLog .guest').innerText()
   assert.match(opening,/쪽지|note|Записка/)
   await p.waitForTimeout(180)
   await shot('bomi-'+locale)
   const overflow=await p.evaluate(()=>[...document.querySelectorAll('.response,.guestBadge,.guestDetail,.hallChoices button,.chatLog .guest')].filter(e=>e.scrollWidth>e.clientWidth+2||e.getBoundingClientRect().right>innerWidth+1).map(e=>e.className))
   assert.deepEqual(overflow,[])
   await tap('.response');await tap('.closeChat')
   await p.evaluate(()=>{
    s.memories.counter.people[0].chat.token=1
    s=normalize(JSON.parse(JSON.stringify(s)))
    counterHall.enter(0,'talk')
   })
   assert.equal(await p.locator('.chatLog .guest').first().innerText(),opening)
   await tap('.response');await tap('.response')
   assert.equal(await p.locator('.chatLog .me').count(),3)
   assert.match(await p.locator('.guestBadge span').innerText(),/\+3/)
   await tap('.serveStock');await tap('.wrapAction');await tap('.wrapAction')
   await p.waitForSelector('#serviceFloor[data-mode="paid"]')
   assert.deepEqual(await p.evaluate(()=>{
    const b=normalize(JSON.parse(JSON.stringify(s))).memories.counter.people[27]
    return [b.heart,b.count,b.chat.talk,b.chat.linked,b.chat.last.scene,deliverOrder(0)]
   }),[6,1,3,true,42,false])
   await p.waitForSelector('.nextCustomer')
   assert.equal(await p.locator('.bakeryCalendar').count(),0)
   await tap('.closeChat')
   await p.waitForSelector('.bakeryCalendar')
   assert.match(await p.locator('.bakeryCalendar').innerText(),/Day 2|День 2/)
   await p.evaluate(()=>bakerPath.guestBook())
   assert.equal(await p.locator('.guestBond').count(),11)
   assert.match(await p.locator('.guestBond').nth(7).textContent(),/♥ 6/)
   console.log(locale,width,'12 story variants, boat, saved replies, real touch delivery, guest album OK')
  }
  await p.setViewportSize({width:390,height:844})
  await p.clock.setFixedTime(new Date(2027,1,28,12))
  await p.evaluate(()=>{
   lang='ko';seedBonds();home.navigate('bakery');render()
   const w=bakeryDays.week();w.visits=w.max-1
   const dialog=document.createElement('dialog')
   dialog.id='receiptTest';document.body.append(dialog);dialog.showModal()
   bakeryDays.visit(null);render()
  })
  const slip=p.locator('.bakeryCalendar')
  assert.equal(await slip.count(),0)
  await p.evaluate(()=>{$('receiptTest').close();$('receiptTest').remove();render()})
  await slip.waitFor()
  assert.match(await slip.innerText(),/Day 2 · 화요일/)
  assert.equal(await slip.evaluate(el=>getComputedStyle(el).pointerEvents),'none')
  await shot('day')
  await p.clock.setFixedTime(new Date(2027,2,1,10))
  await p.evaluate(()=>render())
  assert.equal(await slip.count(),1)
  assert.match(await slip.innerText(),/봄의 시작/)
  await slip.locator('img').evaluate(i=>i.decode())
  await shot('spring')
  await slip.waitFor({state:'detached',timeout:4500})
  await p.evaluate(()=>{s=normalize(JSON.parse(JSON.stringify(s)));render()})
  assert.equal(await slip.count(),0)
  await p.clock.setFixedTime(new Date(2027,2,2,10))
  await p.evaluate(()=>render())
  assert.match(await slip.innerText(),/새로운 하루/)
  assert.equal(await p.evaluate(()=>bakeryDays.week().day),2)
  const [quiet,chatty]=await p.evaluate(()=>{
   const previous=Math.random
   const sample=talk=>{
    let bomi=0,solo=0
    const seen=new Set()
    for(let seed=1;seed<=20;seed++){
     let x=seed
     Math.random=()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296}
     s=fresh()
     for(let i=0;i<100;i++){
      ensureOrders()
      const k=tastingMenu.front()[0],o=order(k)
      if(counter.key(o)===27){
       bomi++
       if(talk){
        const b=counter.bond(o)
        for(let j=0;j<3;j++){
         const v=guestStories.script(27,o,b,counter.profile(o))
         if(!guestStories.choose(k,o,b,v,0))throw Error('invalid reply')
        }
       }
      }
      if(o.arrival?.by===null&&!s.unlockedSkins.includes(o.arrival.friend)){
       solo++;seen.add(o.arrival.friend)
      }
      if(tori.invitation(o))tori.settle(o,1,Date.now())
      s.stock[o.i]=o.qty
      if(!acceptOrder(k,o.id)||!deliverOrder(k,true,Date.now(),true,true))throw Error('failed order '+i)
     }
    }
    return {bomi,solo,distinct:seen.size}
   }
   try{return [sample(false),sample(true)]}finally{Math.random=previous}
  })
  assert(chatty.bomi>quiet.bomi)
  assert.equal(quiet.distinct,15)
  assert.equal(chatty.distinct,15)
  console.log('20 seeds, 100 orders each, no chat vs 3 replies to Bomi',quiet,chatty)
  assert.deepEqual(errors,[])
  console.log('Deferred day notice, date, season, auto-hide, reload, no script errors OK')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
