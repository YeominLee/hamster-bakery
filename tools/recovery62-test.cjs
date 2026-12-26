// Local Playwright contexts only. No remote preview or sign-in.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href
const profiles=[
 ['ko-KR',390,844,/이웃에게/,/길을 지나다/,/단골에게/,/요즘 무슨/,/새 손님에게/,/친구가 여기/,/영업 위기/],
 ['en-US',360,640,/a neighbor/,/I followed/,/a regular/,/Is everything okay/,/a new guest/,/A friend sent/,/In crisis/],
 ['ru-RU',320,568,/для соседа/,/Я иду на запах/,/для завсегдатая/,/Всё хорошо/,/нового гостя/,/Мне вас посоветовали/,/Кризис/]
]
async function test(browser,[locale,width,height,neighbor,first,regular,known,newGuest,newLine,crisis]){
 const p=await browser.newPage({locale,viewport:{width,height},isMobile:true,hasTouch:true,offline:true,serviceWorkers:'block',reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route(/^https?:/,r=>r.abort())
 p.setDefaultTimeout(7000)
 const tap=q=>p.locator(q).first().tap()
 const resume=async()=>{await p.reload();await tap('#resumeBakery');await p.waitForSelector('#storefront .character')}
 const guest=()=>p.evaluate(()=>counter.key(order(tastingMenu.front()[0])))
 const stats=()=>p.evaluate(()=>[s.memories.counter.rep,shopRep.mission()?.step??null,s.orders])
 async function chat(task,line){
  await tap('#storefront .accept')
  await p.waitForSelector('.readWarning')
  assert.match(await p.innerText('.guestDetail span'),task)
  assert.match(await p.evaluate(()=>shopRep.letter().querySelector('[aria-current=step]').textContent),task)
  assert.match(await p.innerText('.chatLog .guest'),line)
  assert.equal(await p.locator('.response').count(),1)
  await tap('.response')
  assert.doesNotMatch(await p.innerText('.chatLog .guest'),line)
 }
 const bake=async()=>{
  await tap('.startGuestBake')
  await p.waitForSelector('#ingredientButtons button')
  await p.evaluate(()=>{
   const now=Date.now()
   s.kitchenStage=4;s.kitchenQty=s.orderQty[s.activeOrder];s.kitchenReadyAt=now;s.fest.heat=2
   if(!finishWork(now,festival.target()))throw Error('bake')
   save()
  })
  await p.waitForSelector('[data-mode=parcel] .wrapAction')
 }
 try{
  await p.goto(url);await require('./first-visit.cjs')(p)
  assert.equal(await p.isVisible('#resumeBakery'),false)
  await tap('#trial')
  assert.deepEqual(await stats(),[30,null,0])
  await p.evaluate(()=>{s.gold=622;save()})
  await resume()
  assert.deepEqual(await p.evaluate(()=>[lang,home.guest,s.gold,scopeUid]),[locale.slice(0,2),true,622,null])
  // Independent account saves and two historical guest storage formats.
  await p.reload();await p.waitForSelector('#bakeryLoad',{state:'hidden'})
  const switching=await p.evaluate(()=>{
   const old=gold=>JSON.stringify({version:8,gold,bread:4,ovenLevel:1,workers:0,orders:12,baked:40})
   localStorage.setItem(KEY,old(222))
   localStorage.setItem(scopeKey('qa-a'),old(333))
   localStorage.setItem(scopeKey('qa-b'),old(444))
   const values=[]
   for(const uid of ['qa-a','qa-b','qa-a',null]){
    switchSaveScope(uid);values.push(s.gold)
    if(s.gold===333){s.gold++;save()}
   }
   const key='hb.studio.local.1'
   values.push(JSON.parse(localStorage.getItem(key)).gold)
   const legacy=JSON.parse(old(111))
   legacy.memories={counter:{rep:0},studio:{guestDays:[]}}
   localStorage.setItem(key,JSON.stringify(legacy))
   return values
  })
  assert.deepEqual(switching,[333,444,334,222,622])
  await resume()
  assert.deepEqual(await p.evaluate(()=>[s.gold,s.stock[0],s.version,s.memories.counter.people[0].chat.visits]),[111,4,12,0])
  assert.deepEqual(await stats(),[0,0,12])
  assert.match(await p.evaluate(()=>shopRep.title()),crisis)
  await chat(neighbor,first)
  await tap('.closeChat')
  await p.evaluate(()=>{
   const a=s.memories.counter
   a.people[0].heart=100
   Object.assign(a.people[3],{heart:99,count:1})
   Object.assign(a.people[12],{heart:100,count:12,declines:3})
   Object.assign(a.people[13],{heart:10,count:2})
   s.stock[0]=50;s.orderRecipe.fill(0);s.orderQty.fill(3)
   s.tasting.next=-1;s.tasting.cards.fill(-1);s.tasting.regulars.fill(-1)
   save()
  })
  await resume()
  assert.equal(await guest(),13)
  await chat(regular,known)
  await bake();await tap('.wrapAction')
  await p.waitForSelector('[data-mode=give] .wrapAction')
  await resume()
  assert.deepEqual(await stats(),[0,0,12])
  assert.equal(await guest(),13)
  await tap('#storefront .accept');await tap('[data-mode=give] .wrapAction')
  await p.waitForSelector('.receiptNext')
  await resume()
  assert.deepEqual(await stats(),[3,1,13])
  assert.equal(await p.evaluate(()=>shopRep.mission().first),13)
  assert.equal(await p.evaluate(()=>counter.bond(order(tastingMenu.front()[0])).count),0)
  await chat(newGuest,newLine)
  await tap('.serveStock');await tap('.wrapAction');await tap('.wrapAction')
  await p.waitForSelector('.nextCustomer')
  await resume()
  assert.deepEqual(await stats(),[6,2,14])
  await tap('#storefront .accept');await bake();await tap('.wrapAction');await tap('.wrapAction')
  await p.waitForSelector('.receiptNext')
  await resume()
  assert.deepEqual(await stats(),[10,null,15])
  assert.deepEqual(await p.evaluate(()=>[KEY,scopeKey('qa-a'),scopeKey('qa-b')].map(k=>JSON.parse(localStorage.getItem(k)).gold)),[222,334,444])
  const expected=await p.evaluate(archive)
  await resume()
  const actual=await p.evaluate(()=>{
   const m=s.memories,pages=m.counter.people[3].chat.pages,days=m.studio.guestDays[3]
   return [pages.map(r=>r.ticket),days,days.map(d=>guestStories.caption(3,d))]
  })
  assert.deepEqual(actual,expected)
  await p.evaluate(()=>home.navigate('collect',6))
  await tap('.guestLetters > summary')
  await p.waitForSelector('.guestLetters details',{state:'attached'})
  assert.equal(await p.locator('.guestLetters details').count(),8)
  assert.deepEqual(errors,[])
  console.log(locale,'guest, legacy, 2 account scopes, 0/3/6/10, 7 stamps + 1 latest OK')
 }finally{await p.close()}
}
function archive(){
 const b=s.memories.counter.people[3],days=s.memories.studio.guestDays[3]=[]
 b.chat=guestStories.clean(null,3)
 const tickets=[],captions=[]
 for(let i=0;i<10;i++){
  const now=new Date(2025,4,i+1,12).getTime()
  for(let j=0;j<3;j++){
   const o={id:100+i*3+j,familiar:3,i:0,card:-1}
   b.chat.active={ticket:o.id,scene:3,picks:[0,j===1?1:0,0]}
   guestStories.remember(b,o,j!==0,now)
   guestStories.delivered(b,o)
   if(j!==0)keepsake.visit(o,'',now)
   if(j===1&&i<7){
    tickets.push(o.id)
    const words=guestStories.receipt(o,'').split('\n')[1]
    const caption=guestStories.caption(3,days[i])
    if(!words||!caption.includes(words))throw Error('postcard mismatch '+i)
    captions.push(caption)
   }
   if(b.chat.pages.length>8)throw Error('page overflow')
  }
 }
 save()
 return [[...tickets,129],days,captions]
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{await Promise.all(profiles.map(profile=>test(browser,profile)))}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
