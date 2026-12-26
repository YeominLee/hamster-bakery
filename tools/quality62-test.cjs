// Local trial only. Exercise each combination through the actual settlement path.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const {guestBake,handOver}=require('../gesture-test.cjs')
const url=require('node:url').pathToFileURL(require('node:path').join(__dirname,'../index.html')).href
const cases=[
 ['ko-KR',390,844,['일반','양호','우수','최상급','장인의 걸작']],
 ['en-US',360,667,['Standard','Good','Excellent','Exceptional','Masterpiece']],
 ['ru-RU',320,568,['Обычная','Хорошая','Отличная','Превосходная','Шедевр мастера']]
]
async function verify(browser,[locale,width,height,ranks]){
 const p=await browser.newPage({viewport:{width,height},locale,isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route(/^https?:/,r=>r.abort())
 p.setDefaultTimeout(7000)
 try{
  await p.goto(url)
  await require('./first-visit.cjs')(p)
  await p.tap('#trial')
  await guestBake(p)
  const before=await p.evaluate(()=>JSON.stringify([s.mix,s.kitchenStage,s.fest.batch,s.gold]))
  await p.tap('#qualityHelp')
  assert.deepEqual(await p.locator('.qualityScale span span').allTextContents(),ranks)
  assert.equal(await p.locator('.qualityGuide .skillHints dt').count(),4)
  assert(await p.locator('.qualityGuide').evaluate(el=>el.scrollTop===0&&el.scrollWidth<=el.clientWidth+1))
  await p.tap('.qualityGuide button')
  assert.equal(await p.evaluate(()=>JSON.stringify([s.mix,s.kitchenStage,s.fest.batch,s.gold])),before)
  // Tori accepts any topping, even after the ordinary timer. The lesson pays 104 G.
  await p.evaluate(()=>{
   s.kitchenStage=4;s.kitchenQty=10;s.kitchenReadyAt=Date.now()-10000
   s.fest.batch.beats=2;s.fest.batch.proof=true;s.fest.heat=2
   render()
   if(!finishWork(Date.now(),(festival.target()+1)%3))throw Error('Tori order')
  })
  await handOver(p)
  assert.equal(await p.evaluate(()=>s.gold),104)
  assert.match(await p.innerText('.skillResult'),/4\/4.*\+2/)
  assert.equal(await p.innerText('.skillResult.mastered .qualityName'),ranks[4])
  assert(!await p.isVisible('.craftScore'))
  await p.tap('.receiptDetails summary')
  assert.equal(await p.locator('.receiptDetails .craftScore .earned').count(),4)
  await p.tap('#celebrateClose')
  assert.equal(await p.innerText('#batchNote .qualityName'),ranks[4])
  await p.evaluate(()=>home.navigate('collect',6))
  await p.tap('.bakePrint')
  assert.equal(await p.innerText('.bakeViewer .qualityName'),ranks[4])
  assert(await p.locator('.bakeViewer').evaluate(el=>el.scrollTop===0&&el.scrollWidth<=el.clientWidth+1))
  await p.tap('.bakeViewer .quiet')
  await p.evaluate(()=>home.navigate('orders',1))
  const tested=await p.evaluate(ranks=>{
   const check=(ok,msg)=>{if(!ok)throw Error(msg)}
   const fit=el=>el.scrollWidth<=el.clientWidth+1
   function make(mask,{late=false,quick=false,fever=false,cap=false}={}){
    const now=Date.now()
    s=fresh();s.ovenLevel=10;s.orders=6;ensureOrders()
    s.orderRecipe[0]=0;s.orderQty[0]=2;s.tasting.cards[0]=-1;s.tasting.regulars[0]=-1;s.calm[0]=true
    check(acceptOrder(0,s.orderIds[0])&&initKitchen(0,0)&&!tori.active(),'ordinary order')
    const d=s.fest.batch
    d.beats=mask&1?2:1;d.proof=!!(mask&2);s.fest.heat=mask&4?2:0
    if(quick)d.quick=true
    if(fever)s.fest.chain=2
    s.kitchenStage=4;s.kitchenQty=10;s.kitchenReadyAt=now-(late?20000:0)
    if(cap)s.gold=LIMIT-41
    const before=s.gold
    check(finishWork(now,late||mask&8?festival.target():'plain'),'settlement')
    festival.results()
    const card=document.querySelector('.celebrate-card'),report=card.querySelector('.qualityReport')
    check(report&&fit(card)&&fit(report)&&fit($('batchNote')),'layout '+mask)
    const ledger=[...card.querySelectorAll('.receiptSplit b')].reduce((sum,e)=>sum+Number(e.textContent.replace(/\D/g,'')),0)
    check(ledger===s.gold-before&&(!cap||ledger===41),'payout '+mask)
    check(!finishWork(now,1),'duplicate payment')
    const saved=normalize(JSON.parse(JSON.stringify(s)))
    if(quick){
     check(!report.querySelector('.skillResult,.skillHints'),'quick rating')
     check(saved.fest.batch.quick&&saved.memories.book[0].quick,'quick save')
     check(s.fest.chain===2,'quick reset the streak')
     return
    }
    const hits=[1,2,4,8].filter(bit=>mask&bit).length,perfect=(mask&12)===12
    check(bakebook.current().bits===mask&&saved.memories.book[0].bits===mask&&festival.quality().includes(ranks[hits]),'record '+mask)
    check(saved.fest.batch.grade===d.grade&&saved.memories.book[0].grade===d.grade,'saved grade '+mask)
    check(d.grade===(perfect?2:mask||late?1:0),'internal grade '+mask)
    check(d.extra===Number(!!(mask&1))+Number(!!(mask&2)),'bonus bread '+mask)
    check(s.fest.fever===(perfect&&fever?2:0)&&s.fest.chain===Number(perfect&&!fever),'streak '+mask)
    for(const el of [report,$('batchNote')]){
     check(el.querySelector('.qualityName').textContent===ranks[hits]&&el.textContent.includes(hits+'/4'),'quality '+mask)
     check(!!el.querySelector('.skillResult.mastered')===(hits===4),'gold '+mask)
     check(el.querySelectorAll('.skillHints dd').length===4-hits,'tips '+mask)
    }
    const chips=[...card.querySelectorAll('.craftScore span')]
    check(chips.length===4&&chips.every((el,j)=>el.classList.contains('earned')===!!(mask&(1<<j))),'breakdown '+mask)
    const missed=chips.filter(el=>!el.classList.contains('earned')).map(el=>el.textContent.slice(2))
    check([...report.querySelectorAll('dt')].every((el,j)=>el.textContent===missed[j]),'miss labels '+mask)
    check(report.getBoundingClientRect().top>=0&&report.querySelector('.skillResult').getBoundingClientRect().bottom<innerHeight,'rating below fold '+mask)
   }
   for(let mask=0;mask<16;mask++)make(mask)
   make(0,{late:true})
   make(12,{fever:true})
   make(15,{cap:true})
   make(0,{quick:true,fever:true})
   return 20
  },ranks)
  assert.deepEqual(errors,[])
  console.log(browser.browserType().name(),locale,width+'x'+height,'guide, first guest, '+tested+' settlements OK')
 }finally{await p.close()}
}
;(async()=>{
 for(const engine of [chromium,webkit]){
  const b=await engine.launch(engine===chromium?{channel:'chrome'}:{})
  try{for(const scenario of cases)await verify(b,scenario)}finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1})
