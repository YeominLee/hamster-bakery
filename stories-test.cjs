// Run with Node and Playwright. Use a fresh, network-isolated profile per run.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.BAKERY_PREVIEW||require('node:url').pathToFileURL(process.cwd()+'/index.html').href
const wk=process.argv.includes('--webkit')
;(async()=>{
 const browser=await (wk?webkit:chromium).launch(wk?{}:{channel:'chrome'})
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},locale:'ko-KR',isMobile:true,hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route(/^https?:/,r=>r.request().url().startsWith(url)?r.continue():r.abort())
  p.setDefaultTimeout(6000)
  const tap=q=>p.locator(q).first().tap()
  const chat=async()=>{await tap('#storefront .accept');await p.waitForSelector('.startGuestBake')}
  const snap=async name=>{
   await p.waitForTimeout(280)
   await p.screenshot({path:'output/conversation-'+(wk?'wk-':'')+name+'.png'})
  }
  const latest=()=>p.locator('.chatLog .guest').last().innerText()
  const pick=async i=>{
   const reply=p.locator('.chatActions .response').nth(i)
   const text=await reply.innerText()
   await reply.tap()
   assert.equal(await p.locator('.chatLog .me div').last().innerText(),text)
  }
  await p.goto(url);await require('./tools/first-visit.cjs')(p);await tap('#trial')
  const balance=()=>p.evaluate(()=>[s.gold,s.orders,s.memories.counter.rep,s.memories.counter.people[0].heart,s.orderState[0]])
  const before=await balance()
  await chat();await snap('hello')
  assert.match(await latest(),/밤새/)
  await pick(0)
  assert.match(await latest(),/물 한 모금/)
  await p.reload();await tap('#resumeBakery');await chat()
  assert.match(await latest(),/물 한 모금/)
  await pick(0)
  assert.match(await latest(),/아침이 있어/)
  assert.match(await p.locator('.response').first().innerText(),/쪽지/)
  await snap('note')
  await pick(0)
  assert.match(await latest(),/서랍/)
  await tap('.closeChat');await chat()
  assert.equal(await p.locator('.chatLog .me').count(),3)
  assert.equal(await p.locator('.response').count(),0)
  assert.deepEqual(await balance(),before)
  await tap('.closeChat')
  await require('./gesture-test.cjs').guestBake(p)
  await p.evaluate(()=>{
   const now=Date.now()
   s.kitchenStage=4;s.kitchenQty=s.orderQty[s.activeOrder];s.kitchenReadyAt=now
   if(!finishWork(now,1)||finishWork(now,1))throw Error('delivery')
  })
  await require('./gesture-test.cjs').handOver(p)
  await p.evaluate(()=>{
   const m=s.memories.counter.people[0].chat
   if(m.visits!==1||m.last.end!==0||m.active)throw Error('settlement')
   // A calendar change alone does not end a shop day. Finish the two
   // other visits without another paid delivery before checking her reply.
   for(let j=0;j<2;j++){
    const slot=tastingMenu.front()[0],o=order(slot)
    if(counter.key(o)===0||!acceptOrder(slot,o.id,Date.now(),true))throw Error('guest repeated before the day ended')
    ensureOrders(s.orderDue[slot]+1)
   }
   if(bakeryDays.week().day!==2||s.orders!==1)throw Error('reunion setup')
   const past=new Date();past.setDate(past.getDate()-3)
   const prev=day(past)
   s.memories.tori.rows[0].date=prev
   s.memories.tori.date=prev
   s.memories.visits[0][0].date=prev
   s.memories.studio.guestDays[0][0]=prev
   ensureOrders();save()
  })
  await p.reload();await tap('#resumeBakery');await chat()
  assert.match(await p.innerText('.memory div'),/앞치마 주머니/)
  assert.match(await p.innerText('.memory q'),/쪽지/)
  assert.match(await latest(),/가방/)
  assert.equal(await p.locator('.chatLog .letter').count(),1)
  await snap('reunion')
  await p.setViewportSize({width:320,height:568})
  await tap('.closeChat');await chat()
  await p.waitForSelector('.earlier:visible')
  assert(await p.evaluate(()=>{
   const log=document.querySelector('.chatLog')
   return log.scrollTop>0&&log.lastElementChild.getBoundingClientRect().bottom<=log.getBoundingClientRect().bottom+1
  }))
  await tap('.earlier')
  assert.equal(await p.locator('.chatLog').evaluate(el=>el.scrollTop),0)
  await tap('.closeChat')
  console.log('First conversation, saved choices, no economic changes, one delivery, skipped days and remembered note passed')
  const paths=await p.evaluate(()=>{
   let checked=0
   const original=lang
   const check=(ok,ctx)=>{if(!ok)throw Error(ctx)}
   try{
    for(lang of ['ko','en','ru'])for(let n=0;n<46;n++){
     const id=n>=38?(n-38)%4+27:n>=27?0:n,slot=0,o={id:s.orderIds[slot],card:-1,regular:-1}
     const endings=new Set(),memories=new Set(),transcripts=new Set()
     for(let bits=0;bits<8;bits++){
      const ctx=[lang,n,bits].join('/')
      const b={chat:guestStories.clean({active:{scene:n,ticket:o.id,picks:[]}},id)}
      const read=()=>guestStories.script(id,o,b,{story:'intro'})
      const verify=line=>{
       check(typeof line==='string'&&line.trim()&&!/undefined|null|\|/.test(line),ctx+' '+line)
       if(line!=='intro')check(!(lang==='ko'?/[А-Яа-я]/:lang==='en'?/[가-힣А-Яа-я]/:/[가-힣]/).test(line),ctx+' wrong script '+line)
      }
      for(let j=0;j<3;j++){
       const v=read(),choice=(bits>>j)&1
       check(v.options.length===2&&v.options[0]!==v.options[1],ctx+' options')
       v.options.forEach(verify)
       check(guestStories.choose(slot,o,b,v,choice),ctx+' choose')
       check(!guestStories.choose(slot,o,b,v,choice),ctx+' stale')
       b.chat=guestStories.clean(JSON.parse(JSON.stringify(b.chat)),id)
       const next=read()
       check(next.history.at(-2).text===v.options[choice],ctx+' reply')
       if(j===2)endings.add(v.options[0])
      }
      const final=read()
      const turns=final.history.filter(m=>m.role!=='letter')
      check(!final.options.length&&turns.length===7,ctx+' end')
      final.history.forEach(line=>verify(line.text))
      transcripts.add(JSON.stringify(final.history))
      guestStories.delivered(b,o)
      const callback=read().history[0]
      check(callback.role==='memory'&&callback.choice===turns[3].text,ctx+' memory')
      verify(callback.text);memories.add(callback.text)
      checked++
     }
     check(endings.size===2&&memories.size===2&&transcripts.size===8,lang+' '+n+' branching')
    }
    const bad=guestStories.clean({visits:-30,active:{scene:0,ticket:1,picks:[2]},last:{scene:21,end:0}},1)
    check(!bad.active&&!bad.last&&!bad.visits,'invalid data')
    return checked
   }finally{lang=original}
  })
  assert.equal(paths,1104)
  console.log(paths,'localized dialogue paths and distinct returns passed')
  for(const [width,height,l] of [[320,568,'ru'],[360,640,'en'],[390,844,'ko']]){
   await p.setViewportSize({width,height})
   await p.evaluate(locale=>{
    $('language').value=locale;$('language').onchange()
    s=fresh();ensureOrders();s.tasting.next=7;s.tasting.seasonDay=day()
    s.orderKind[0]=3;s.orderIds=[30,31,32]
    s.memories.tori.rows=[{date:day(),i:0,top:1}]
    home.navigate('bakery');render()
   },l)
   await chat()
   for(const step of [0,1,2,3]){
    await p.waitForTimeout(90)
    const problems=await p.evaluate(()=>{
     const d=document.querySelector('#serviceFloor')
     return [...d.querySelectorAll('button,.chatLog,.guestDetail')].filter(el=>{
      const r=el.getBoundingClientRect()
      return r.top<0||r.bottom>innerHeight+1||r.left<0||r.right>innerWidth+1||el.scrollWidth>el.clientWidth+1||el.matches('button')&&r.height<44
     }).map(el=>el.className)
    })
    assert.deepEqual(problems,[],[l,step,problems].join('/'))
    if(step===2)await snap('picnic-'+l)
    if(step<3)await pick(step===1?1:0)
   }
   if(l==='ko')assert.match(await latest(),/신발/)
   await tap('.closeChat')
  }
  assert.deepEqual(errors,[])
  console.log('12 mobile chat layouts, no page errors')
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
