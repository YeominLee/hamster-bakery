// node tools/breakfast-test.cjs [--webkit] [--from old-site-dir] [--site new-site-dir]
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
const book='.breakfastStory',album='#pages .toriLog'
const snapshot=()=>[s.gold,s.stock.slice(),s.orders,s.ovenLevel,s.workers,s.memories.tori.rows,s.unlockedSkins]
async function check(browser,locale,lang,width,height){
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
 const layout=async(expected=3)=>{
  const result=await p.locator(book).evaluate(async dialog=>{
   const main=dialog.firstElementChild.shadowRoot.querySelector('main')
   const images=[...main.querySelectorAll('img')]
   await Promise.all(images.map(i=>i.decode()))
   await document.fonts.ready
   if(main.querySelector('footer').getBoundingClientRect().bottom>dialog.getBoundingClientRect().bottom-5)throw Error('story controls below fold: '+main.lang+' '+main.querySelector('h1').textContent)
   return [main.lang,images.length,main.scrollWidth<=main.clientWidth+1,dialog.scrollWidth<=dialog.clientWidth+1,
    dialog.getBoundingClientRect().bottom<=innerHeight+1,
    [...main.querySelectorAll('button,select')].every(b=>b.getBoundingClientRect().height>=44),
    !/undefined|null/.test(main.innerText)]
  })
  assert.deepEqual(result,[locale.slice(0,2),expected,true,true,true,true,true])
 }
 try{
  await p.clock.setFixedTime(new Date('2026-12-27T01:00:00Z'))
  await p.goto(url);await require('./first-visit.cjs')(p);await tap('#trial')
  await p.waitForSelector('#storefront .character')
  if(previous)assert.equal(await p.evaluate(()=>bakeryReleases[0].version),'6.2.0')
  await p.evaluate(()=>{s.gold=7621;s.ovenLevel=3;s.workers=2;s.orders=18;s.stock[0]=3;s.stock[4]=2})
  await letters(7)
  const saved=await p.evaluate(snapshot)
  root=current
  await p.reload();await tap('#resumeBakery');await p.waitForSelector('#storefront .character')
  assert.deepEqual(await p.evaluate(snapshot),saved)
  assert.equal(await p.evaluate(()=>bakeryReleases[0].version),'6.2.1')
  for(let n=0;n<7;n++){
   await p.evaluate(count=>{
    const view=document.createElement('div'),data=s.memories.tori,rows=data.rows
    try{data.rows=rows.slice(0,count);tori.archive(view)}finally{data.rows=rows}
    if(view.querySelector('.breakfastOpen')||!view.textContent.includes(count+'/7'))throw Error('gate '+count)
   },n)
  }
  const intros=new Set(),notes=new Set()
  for(const [idx,side] of ['a','b'].entries()){
   if(idx)await p.evaluate(()=>{home.navigate('bakery');s.memories.tori.rows[6].top=2;save()})
   const before=await p.evaluate(snapshot)
   await tap('#storefront nav button:nth-child(4)')
   await tap(album+' summary')
   assert.equal(await p.locator(album+' p').count(),7)
   await tap(album+' .breakfastOpen')
   await layout(4)
   assert.equal(await inner('h1'),titles[lang])
   const intro=await inner('aside')
   intros.add(intro)
   assert.match(intro,idx?/봉투|paper bag|пакете/:/자리|seat|место/)
   if(!idx){
    await shot('open')
    await p.locator(book+' select').selectOption(String((lang+1)%3))
    assert.equal(await inner('h1'),titles[(lang+1)%3])
    await p.locator(book+' select').selectOption(String(lang))
    assert.equal(await inner('aside'),intro)
   }
   await press('start')
   for(let i=1;i<=7;i++){
    assert.equal(await inner('small'),i+' / 7')
    await layout(i===6?4:3)
    if(i===1&&!idx)await shot('choice')
    if(i===6&&!idx)await shot('six')
    if(i!==6)await press(side+i)
    if(i<7){await layout(i===5?2:i===6?4:3);await press('next')}
   }
   await layout(idx?3:4);assert.equal(await inner('h1'),endings[idx][lang])
   await shot('end-'+side)
   await press('extra');await layout(2);notes.add(await inner('p'))
   await press('again');await press('start')
   assert.equal(await p.locator(book+' .choice').count(),2)
   await press('a1');await tap(book+' .x')
   await p.waitForSelector(book,{state:'detached'})
   await tap(album+' .breakfastOpen');await press('start')
   assert.equal(await p.locator(book+' .choice').count(),2)
   await tap(book+' .x');await p.waitForSelector(book,{state:'detached'})
   assert.deepEqual(await p.evaluate(snapshot),before)
  }
  assert.equal(intros.size,2);assert.equal(notes.size,2)
  const end=await p.evaluate(snapshot)
  await p.reload();await tap('#resumeBakery');await p.waitForSelector('#storefront .character')
  assert.deepEqual(await p.evaluate(snapshot),end)
  assert.deepEqual(errors,[]);assert.deepEqual(missing,[])
  console.log(engine.name(),locale,width,height,'0-6 locked, 7 open, both paths, notes, replay and save OK')
 }finally{await p.close()}
}
;(async()=>{
 fs.mkdirSync('output',{recursive:true})
 const b=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  for(const [w,h] of [[390,844],[360,640]])
   for(const [i,l] of ['ko-KR','en-US','ru-RU'].entries())await check(b,l,i,w,h)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
