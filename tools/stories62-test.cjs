// Local trial, no network. Run with Node + Playwright from the repository.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href

async function exercise(browser,locale,width,height){
 const p=await browser.newPage({viewport:{width,height},locale,isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'})
 const errors=[]
 p.on('pageerror',err=>errors.push(err.message))
 await p.route(/^https?:/,r=>r.abort())
 p.setDefaultTimeout(5000)
 const tap=q=>p.locator(q).first().tap()
 const chat=async()=>{await tap('#storefront .accept');await p.waitForSelector('.startGuestBake')}
 const reload=async()=>{await p.reload();await tap('#resumeBakery')}
 const answer=async i=>{
  const a=p.locator('.response').nth(i),text=await a.innerText()
  await a.tap()
  assert.equal(await p.locator('.me div').last().innerText(),text)
  return text
 }
 try{
  await p.goto(url);await require('./first-visit.cjs')(p);await tap('#trial')
  assert.equal(await p.evaluate(()=>lang),locale.slice(0,2))
  const first=locale==='ko-KR'?0:1
  for(const id of [0,3]){
   await chat()
   assert.equal(await p.evaluate(()=>counter.key(order(tastingMenu.front()[0]))),id)
   const picks=[first,id?1:0,1]
   await answer(first)
   if(!id){await reload();await chat()}
   const quoted=await answer(picks[1])
   await answer(1)
   assert.equal(await p.locator('.me').count(),3)
   await tap('.startGuestBake')
   await p.waitForSelector('#leaveBench')
   await p.evaluate(()=>{
    const now=Date.now()
    s.kitchenStage=4;s.kitchenQty=s.orderQty[s.activeOrder];s.kitchenReadyAt=now
    if(!finishWork(now,festival.target()))throw Error('packing')
    save()
   })
   await p.waitForSelector('[data-mode="parcel"] .wrapAction')
   assert.match(await p.innerText('.guestBadge span'),/\+3$/)
   const request=await p.innerText('.chatLog .guest')
   await tap('.wrapAction')
   const farewell=await p.innerText('.chatLog .guest')
   assert.notEqual(request,farewell)
   if(!id){
    await reload()
    await tap('#storefront .accept')
    await p.waitForSelector('[data-mode="give"] .wrapAction')
    assert.equal(await p.innerText('.chatLog .guest'),farewell)
   }
   assert.match(await p.innerText('.guestBadge span'),/\+3$/)
   assert.equal(await p.evaluate(()=>s.orders),id?1:0)
   await tap('.wrapAction')
   await p.waitForSelector('.receiptNext')
   const text=await p.textContent('#celebrateText span')
   assert.match(await p.innerText('#celebrateText b'),id?/곰돌이|Bruno|Бруно/:/토리|Tori|Тори/)
   assert.match(text,id?/대장님|Captain|Капитан/i:/아침|morning|утро|breakfast|завтрак/i)
   await reload()
   const page=await p.evaluate(id=>s.memories.counter.people[id].chat.pages[0],id)
   assert.deepEqual(page.picks,picks)
   assert.equal(page.scene,id||27)
   await p.evaluate(()=>home.navigate('collect',6))
   await tap('.guestLetters > summary')
   await tap('.guestLetters details summary')
   const entry=p.locator('.guestLetters details').first()
   assert.equal(await entry.locator('strong').textContent(),text)
   assert((await entry.innerText()).includes(quoted))
   await entry.evaluate(el=>el.scrollIntoView({block:'center'}))
   await p.evaluate(()=>home.navigate('bakery'))
  }
  await p.evaluate(()=>{
   const k=tastingMenu.front()[0]
   if(!acceptOrder(k,order(k).id,Date.now(),true))throw Error('third guest')
   ensureOrders(s.orderDue[k]+1)
   const d=new Date();d.setDate(d.getDate()-1)
   const old=day(d)
   s.memories.tori.rows[0].date=old;s.memories.tori.date=old
   s.memories.visits[0][0].date=old;s.memories.studio.guestDays[0][0]=old
   s.memories.counter.people[0].chat.pages[0].date=old
   ensureOrders();save()
  })
  await reload();await chat()
  assert.match(await p.innerText('.memory q'),/쪽지|note|записк/i)
  assert.equal(await p.locator('.chatLog .letter').count(),1)
  await tap('.closeChat')
  console.log(locale,'Tori and Bruno, saved receipt, album and next visit')
  const result=await p.evaluate(matrix)
  assert.equal(result.count,46*15)
  assert.equal(result.names,31)
  assert.deepEqual(errors,[])
  console.log(locale,result)
 }finally{await p.close()}
}
function matrix(){
 const people=new Set(),seen=new Set(),questions=new Set(),answers=new Set()
 const check=(ok,context)=>{if(!ok)throw Error(context)}
 const verify=(line,ctx)=>check(!!line?.trim()&&!/undefined|null|\|/.test(line)&&
   !(lang==='ko'?/[А-Яа-я]/:lang==='en'?/[가-힣А-Яа-я]/:/[가-힣]/).test(line),ctx+' '+line)
 const seed=s
 s=fresh();ensureOrders()
 const k=tastingMenu.front()[0]
 const base=s
 let count=0
 try{
  for(let n=0;n<46;n++){
   const id=n>=38?(n-38)%4+27:n>=27?0:n
   const endings=[new Set(),new Set()]
   for(let bits=1;bits<16;bits++){
    s=structuredClone(base)
    const ctx=[lang,id,n,bits].join('/'),picks=bits.toString(2).slice(1).split('').map(Number)
    s.memories.counter.waiting[k]=id===0&&n>=27&&n<34?null:{id:s.orderIds[k],...(id<11?{regular:id}:id<27?{friend:id-11,by:null}:{neighbor:id})}
    const o=order(k),b=counter.bond(o),person=counter.displayName(id)
    check(counter.key(o)===id,ctx+' wrong guest')
    people.add(id)
    const read=()=>guestStories.script(id,o,b,counter.profile(o))
    b.chat=guestStories.clean({active:{scene:n,ticket:o.id,picks:[]}},id)
    for(const pick of picks){
     const view=read()
     check(view.scene===n&&guestStories.choose(k,o,b,view,pick),ctx+' choose')
     check(!guestStories.choose(k,o,b,view,pick),ctx+' stale')
     b.chat=guestStories.clean(JSON.parse(JSON.stringify(b.chat)),id)
    }
    const lines=read().history
    for(const line of lines)verify(line.text,ctx)
    if(picks[2]===1){
     questions.add(lines.at(-2).text)
     answers.add(lines.at(-1).text)
    }
    const pack=guestStories.parcel(o,false),give=guestStories.parcel(o,true)
    verify(pack,ctx);verify(give,ctx);check(pack!==give,ctx+' parcel')
    if(n<27||n>=38&&n<42)seen.add(pack)
    const now=Date.now()
    check(acceptOrder(k,o.id,now)&&initKitchen(o.i,k),ctx+' order')
    const batch=s.fest.batch
    s.kitchenStage=4;s.kitchenQty=o.qty;s.kitchenReadyAt=now;batch.front=true
    const top=festival.target()
    check(finishWork(now,top)&&batch.parcel&&!batch.parcel.packed,ctx+' packing')
    batch.parcel.packed=true
    check(finishWork(now,top,null,batch.parcel),ctx+' settlement')
    const receipt=$('celebrateText'),words=receipt.querySelector('span')?.textContent
    verify(words,ctx);check(receipt.firstChild.textContent.startsWith(person),ctx+' name')
    b.chat=guestStories.clean(JSON.parse(JSON.stringify(b.chat)),id)
    const saved=b.chat.pages?.at(-1)
    check(saved?.scene===n&&saved.ticket===o.id&&saved.i===o.i&&saved.top===top&&saved.picks.join()===picks.join(),ctx+' save')
    check(!b.chat.active&&b.chat.talk===picks.length,ctx+' chat')
    check(guestStories.caption(id,saved.date).includes(words),ctx+' receipt missing from album')
    if(picks.length){
     const quoted=lines.filter(l=>l.role==='me')[Math.min(1,picks.length-1)].text
     const caption=guestStories.caption(id,saved.date),memory=read().history[0]
     check(caption.includes(quoted)&&caption.includes(words),ctx+' caption')
     check(memory.role==='memory'&&memory.choice===quoted,ctx+' memory')
     verify(memory.text,ctx)
     if(picks.length>=2){endings[0].add(words);endings[1].add(memory.text)}
    }
    count++
   }
   check(endings.every(e=>e.size===2),lang+'/'+n+' endings')
  }
  check(seen.size===31,lang+' distinct guest requests '+seen.size)
  check(questions.size===46&&answers.size===46,lang+' repeated closing')
  return {count,names:people.size}
 }finally{s=seed}
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  await Promise.all([['ko-KR',390,844],['en-US',360,640],['ru-RU',320,568]].map(profile=>exercise(browser,...profile)))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
