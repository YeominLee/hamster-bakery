// node tools/breakfast-test.cjs [--webkit] [--matrix] [--from old-site-dir] [--site new-site-dir]
// Intercept every request, including account APIs. Use a disposable guest profile per locale.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const engine=process.argv.includes('--webkit')?webkit:chromium
const opt=flag=>process.argv.includes(flag)?path.resolve(process.argv[process.argv.indexOf(flag)+1]):null
const current=opt('--site')||path.resolve(__dirname,'..'),previous=opt('--from')
const url='http://127.0.0.1/hamster-bakery/'
const titles=['보리도 앉아야 아침이야','Breakfast Starts When You Sit Down','Завтрак начнётся, когда ты сядешь']
const endings=[['아침 먹는 중','Out to breakfast','Мы завтракаем'],['의자 하나 더','Room for one more','Ещё один стул']]
const book='.breakfastStory',album='#pages .toriLog',read='#pages > .breakfastOpen'
const snapshot=()=>[s.gold,s.stock.slice(),s.orders,s.ovenLevel,s.workers,s.memories.tori.rows,s.unlockedSkins]
// Fast exhaustive DOM coverage, in addition to the real tap and reload scenarios.
function readEveryPath(dialog,expected){
 const root=dialog.firstElementChild.shadowRoot
 const find=q=>root.querySelector(q)
 const values={ending:new Map(),letter:new Map(),chair:new Map(),payment:new Map(),caption:new Map(),sketch:new Map()}
 function remember(kind,key,text){
  const map=values[kind]
  if(!text||map.has(key)&&map.get(key)!==text)throw Error('Unexpected '+kind+' for '+key)
  map.set(key,text)
 }
 function click(key){
  const button=find('[data-key="'+key+'"]'),card=find('main')
  if(!button||!button.isConnected||card.scrollWidth>card.clientWidth+1||
     find('footer').getBoundingClientRect().bottom>dialog.getBoundingClientRect().bottom+1)throw Error('Layout or choice '+key)
  button.click()
 }
 for(let n=0;n<64;n++){
  const pick=i=>(n>>i)&1?'b':'a'
  click('start')
  for(const [i,scene] of [1,2,3,4,5,7].entries()){
   click(pick(i)+scene)
   if(scene===4&&pick(i)==='b'&&!find('figure img.bg[src$="/paws.webp?v=2"]'))throw Error('Missing three-paw scene')
   if(scene===5&&!find('figure img.bg[src$="/'+(pick(i)==='b'?'milk':'cheeks')+'.webp?v=2"]'))throw Error('Wrong bite')
   if(scene!==7)click('next')
   if(scene===5){
    remember('payment',pick(1),find('p').innerText)
    remember('chair',pick(2),find('aside').innerText)
    click('next')
   }
  }
  const title=find('h1').innerText,first=pick(5)==='a'
  if(title!==expected[first?0:1]||!find(first?'.sign':'figure img.bg[src$="/neighbor.webp?v=2"]'))throw Error('Wrong ending')
  remember('ending',pick(5),title)
  click('extra')
  remember('letter',pick(0),find('p').innerText)
  remember('caption',pick(3)+pick(4),find('.sketch').innerText)
  remember('sketch',pick(3)+pick(4),find('.keepsake').innerHTML)
  click('again')
 }
 return Object.fromEntries(Object.entries(values).map(([k,v])=>[k,new Set(v.values()).size]))
}
async function check(browser,locale,lang,width,height,shopDay=0){
 const p=await browser.newPage({locale,viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'})
 const errors=[],missing=[]
 let root=previous||current
 p.setDefaultTimeout(7000)
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>{
  const u=r.request().url()
  if(!u.startsWith(url))return r.abort()
  const key=new URL(u).pathname.slice('/hamster-bakery/'.length)||'index.html'
  const file=path.resolve(root,key)
  if(!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){
   missing.push(key);return r.fulfill({status:404})
  }
  return r.fulfill({path:file})
 })
 const tap=q=>p.locator(q).tap(),press=key=>tap(book+' [data-key="'+key+'"]')
 const inner=q=>p.locator(book+' '+q).innerText()
 const shot=tag=>p.screenshot({path:'output/breakfast-'+engine.name()+'-'+locale+'-'+width+'-'+tag+'.png'})
 const letters=async n=>p.evaluate(count=>{
  s.memories.tori.rows=Array.from({length:count},(_,i)=>({date:'2025-01-0'+(i+1),i:[0,7,9,3,4,8,5][i],top:0}))
  save()
 },n)
 const layout=async(expected)=>{
  await p.waitForSelector(book+' figure.painted img.bg')
  const result=await p.locator(book).evaluate(async dialog=>{
   const main=dialog.firstElementChild.shadowRoot.querySelector('main')
   const images=[...main.querySelectorAll('img')]
   await Promise.all(images.map(i=>i.decode()))
   await document.fonts.ready
   if(main.querySelector('footer').getBoundingClientRect().bottom>dialog.getBoundingClientRect().bottom-5)throw Error('story controls below fold: '+main.lang+' '+main.querySelector('h1').textContent)
   return [main.lang,images.length,images[0].getAttribute('src'),images[0].naturalWidth,images[0].naturalHeight,getComputedStyle(images[0]).visibility,main.scrollWidth<=main.clientWidth+1,dialog.scrollWidth<=dialog.clientWidth+1,
    dialog.getBoundingClientRect().bottom<=innerHeight+1,
    [...main.querySelectorAll('button,select')].every(b=>b.getBoundingClientRect().height>=44),
    !/undefined|null/.test(main.innerText)]
  })
  assert.deepEqual(result,[locale.slice(0,2),1,'assets/mornings/'+expected+'.webp?v=2',1152,768,'visible',true,true,true,true,true])
 }
 try{
  await p.clock.setFixedTime(new Date('2026-12-27T01:00:00Z'))
  await p.goto(url);await require('./first-visit.cjs')(p);await tap('#trial')
  await p.waitForSelector('#storefront .character')
  if(previous)assert.equal(await p.evaluate(()=>bakeryReleases[0].version),'6.2.0')
  await p.evaluate(()=>{s.gold=7621;s.ovenLevel=3;s.workers=2;s.orders=18;s.stock[0]=3;s.stock[4]=2})
  if(shopDay){
   // Start from a real saved shop with no Tori letters, not from a completed letter log.
   await p.evaluate(d=>{
    // Arrange the saved date off the shop floor. The 150ms render tick can
    // otherwise open and mark the invitation seen before the test reload.
    home.navigate('collect',6)
    const w=bakeryDays.week()
    w.day=d;w.seen=d;w.visits=w.max-1
    s.memories.counter.coachDone=true
    s.tasting.cards.fill(0);s.tasting.regulars.fill(-1);s.tasting.regulars[tastingMenu.front()[0]]=3
    s.stock.fill(100);save()
   },shopDay)
   root=current
   await p.reload();await tap('#resumeBakery');await p.waitForSelector('#storefront .character')
   const entry='#storefront nav button:nth-child(4)'
   if(shopDay===6){
    await tap(entry)
    assert.equal(await p.locator(read).count(),0)
    assert.match(await p.innerText('#pages .breakfastHint'),/6/)
    await p.evaluate(()=>home.navigate('bakery'))
    await tap('.welcomeStrip');await tap('.serveStock')
    await tap('.wrapAction');await tap('.wrapAction')
    await p.waitForSelector('[data-mode=paid] .nextCustomer')
    assert.equal(await p.evaluate(()=>bakeryDays.week().day),7)
    assert.equal(await p.locator(book).count(),0)
    await tap('.nextCustomer')
   }
   await p.waitForSelector(book+'[open]');await layout('surprise')
   assert.equal(await p.locator('dialog[open]').count(),1)
   assert.equal(await p.locator('.bakeryCalendar').count(),0)
   assert.match(await inner('small'),new RegExp(String(shopDay===6?7:shopDay)))
   assert.equal(await inner('h1'),titles[lang])
   assert.match(await inner('aside'),/발자국|bunny prints|следов/)
   const balances=await p.evaluate(snapshot)
   assert.deepEqual(balances[5],[])
   assert.equal(balances[2],shopDay===6?19:18)
   assert.equal(await p.evaluate(()=>s.memories.tori.breakfastSeen),true)
   if(process.argv.includes('--matrix')){
    assert.deepEqual(await p.locator(book).evaluate(readEveryPath,endings.map(row=>row[lang])),
     {ending:2,letter:2,chair:2,payment:2,caption:4,sketch:4})
    assert.deepEqual(await p.evaluate(snapshot),balances)
    assert.deepEqual(errors,[]);assert.deepEqual(missing,[])
    console.log(engine.name(),locale,width,height,'64 paths, choice callbacks, endings, sketches and layout OK')
    return
   }
   await shot('day'+shopDay)
   await tap(book+' .finish');await p.waitForSelector(book,{state:'detached'})
   if(shopDay===6){
    await p.waitForSelector('.startGuestBake')
    assert.equal(await p.locator('.bakeryCalendar').count(),0)
    await tap('.hallBack')
   }
   await tap(entry);await tap(read);await press('start')
   await p.keyboard.press('Escape');await p.waitForSelector(book,{state:'detached'})
   assert.deepEqual(await p.evaluate(snapshot),balances)
   await p.reload();await tap('#resumeBakery');await p.waitForSelector('#storefront .character')
   assert.equal(await p.evaluate(()=>s.memories.tori.breakfastSeen),true)
   await p.evaluate(()=>render())
   assert.equal(await p.locator(book).count(),0)
   assert.deepEqual(await p.evaluate(snapshot),balances)
   // A timed order must never expire unnoticed behind a story.
   await p.evaluate(()=>{
    const k=tastingMenu.front()[0]
    if(!acceptOrder(k,s.orderIds[k],Date.now(),true))throw Error('timed setup')
    render()
   })
   await tap(entry);assert(await p.locator(read).isDisabled())
   await p.evaluate(()=>{ensureOrders(Date.now()+600000);render()})
   assert(await p.locator(read).isEnabled())
   await tap(read);await p.waitForSelector(book+'[open]')
   // A profile replacement refreshes the active album and dismisses the old reader.
   await p.evaluate(()=>{
    const old=document.querySelector('#pages .breakfastOpen')
    s=fresh();ensureOrders();render();old.click()
   })
   await p.waitForSelector(book,{state:'detached'})
   assert.equal(await p.locator(read).count(),0)
   assert.equal(await p.evaluate(()=>s.memories.tori.breakfastSeen),false)
   assert.deepEqual(errors,[]);assert.deepEqual(missing,[])
   console.log(engine.name(),locale,width,height,'day',shopDay,'automatic, defer, replay, restart, timed order and owner OK')
   return
  }
  await letters(7)
  const saved=await p.evaluate(snapshot)
  root=current
  await p.reload();await tap('#resumeBakery');await p.waitForSelector('#storefront .character')
  assert.deepEqual(await p.evaluate(snapshot),saved)
  assert.equal(await p.evaluate(()=>bakeryReleases[0].version),'6.3.1')
  for(let n=0;n<7;n++){
   await p.evaluate(count=>{
    const view=document.createElement('div'),data=s.memories.tori,rows=data.rows
    try{data.rows=rows.slice(0,count);tori.archive(view)}finally{data.rows=rows}
    if(view.querySelector('.breakfastOpen')||!view.querySelector('.breakfastHint')||!view.textContent.includes(count+'/7'))throw Error('gate '+count)
   },n)
  }
  const intros=new Set(),notes=new Set(),drawings=new Set()
  for(const [idx,side] of ['a','b'].entries()){
   if(idx)await p.evaluate(()=>{home.navigate('bakery');s.memories.tori.rows[6].top=2;save()})
   const before=await p.evaluate(snapshot)
   await tap('#storefront nav button:nth-child(4)')
   await tap(album+' summary')
   assert.equal(await p.locator(album+' p').count(),7)
   await tap(read)
   await layout('surprise')
   assert.equal(await inner('h1'),titles[lang])
   const intro=await inner('aside')
   intros.add(intro)
   assert.match(intro,idx?/봉투|paper bag|пакете/:/자리|seat|место/)
   if(!idx){
    await shot('open')
    await p.locator(book+' select').selectOption(String((lang+1)%3))
    assert.equal(await inner('h1'),titles[(lang+1)%3])
    assert.equal(await p.getAttribute(book,'aria-label'),titles[(lang+1)%3])
    assert.equal(await p.getAttribute(book,'lang'),['en','ru','ko'][lang])
    await p.locator(book+' select').selectOption(String(lang))
    assert.equal(await inner('aside'),intro)
   }
   await press('start')
   for(let i=1;i<=7;i++){
    assert.equal(await inner('small'),i+' / 7')
    await layout([null,'surprise','surprise','chair','chair','breakfast','breakfast','breakfast'][i])
    if(i===1&&!idx)await shot('choice')
    if(i===6&&!idx)await shot('six')
    if(i!==6)await press(side+i)
    if(i<7){await layout([null,'surprise','surprise','chair',idx?'paws':'breakfast',idx?'milk':'cheeks','breakfast'][i]);await press('next')}
   }
   const ending=idx?'neighbor':'together'
   await layout(ending);assert.equal(await inner('h1'),endings[idx][lang])
   assert.equal(await p.locator(book+(idx?' img.bg[src$="/neighbor.webp?v=2"]':' .sign')).count(),1)
   await shot('end-'+side)
   await press('extra');await layout(ending);notes.add(await inner('p'))
   drawings.add(await p.locator(book+' svg.keepsake').innerHTML());await shot('note-'+side)
   await press('again');await press('start')
   assert.equal(await p.locator(book+' .choice').count(),2)
   await press('a1');await tap(book+' .x')
   await p.waitForSelector(book,{state:'detached'})
   await tap(read);await press('start')
   assert.equal(await p.locator(book+' .choice').count(),2)
   await tap(book+' .x');await p.waitForSelector(book,{state:'detached'})
   assert.deepEqual(await p.evaluate(snapshot),before)
  }
  assert.equal(intros.size,2);assert.equal(notes.size,2);assert.equal(drawings.size,2)
  const end=await p.evaluate(snapshot)
  await p.reload();await tap('#resumeBakery');await p.waitForSelector('#storefront .character')
  assert.deepEqual(await p.evaluate(snapshot),end)
  assert.deepEqual(errors,[]);assert.deepEqual(missing,[])
  console.log(engine.name(),locale,width,height,'early shop days, seven-letter legacy unlock, both paths, notes, replay and save OK')
 }finally{await p.close()}
}
;(async()=>{
 fs.mkdirSync('output',{recursive:true})
 const b=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  if(process.argv.includes('--matrix')){
   for(const [i,l] of ['ko-KR','en-US','ru-RU'].entries())await check(b,l,i,320,568,7)
   return
  }
  for(const [i,l] of ['ko-KR','en-US','ru-RU'].entries()){
   await check(b,l,i,360,640,6)
   await check(b,l,i,320,568,10)
  }
  for(const [w,h] of [[390,844],[360,640],[320,568]])
   for(const [i,l] of ['ko-KR','en-US','ru-RU'].entries())await check(b,l,i,w,h)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
