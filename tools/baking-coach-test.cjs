// Real board taps in isolated trial contexts; only the clocks and repeat visitors are fixtures.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict')
const {guestBake,work,handOver}=require('../gesture-test.cjs')
const url=process.env.BAKE_PREVIEW||require('node:url').pathToFileURL(process.cwd()+'/index.html').href
async function run(engine){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 const errors=[]
 try{
  async function open(locale='ko-KR'){
   const p=await browser.newPage({viewport:{width:390,height:844},locale,isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'})
   p.setDefaultTimeout(7500)
   p.on('pageerror',e=>errors.push(e.message))
   await p.route(/^https?:/,r=>r.request().url().startsWith(url)?r.continue():r.abort())
   await p.goto(url);await require('./first-visit.cjs')(p);await p.tap('#trial')
   await p.waitForSelector('#storefront .firstOrder .accept')
   return p
  }
  const p=await open()
  const snap=n=>p.screenshot({path:'output/coach-'+engine.name()+'-'+n+'.png'})
  assert(await p.evaluate(()=>getComputedStyle(document.body).touchAction==='manipulation'))
  const doubleTap=async q=>{
   const loc=p.locator(q).first(),scale=()=>p.evaluate(()=>visualViewport.scale)
   const base=await scale()
   await loc.tap();await loc.tap()
   await p.waitForTimeout(330)
   assert.equal(await scale(),base,'double-tap zoom '+q)
  }
  // The rail is interactive now. Double-tap its selected destination to
  // exercise the same zoom guard without deliberately leaving the bakery.
  await doubleTap('#storefront .frontRail [aria-current="page"]')
  assert.equal(await p.evaluate(()=>$('pagePick').value),'bakery:0')
  await guestBake(p)
  await doubleTap('#benchRecipe')
  assert(await p.isVisible('#skipBakeCoach'))
  for(const i of [1,1,3,4])await p.tap('#ingredientButtons button:nth-child('+i+')')
  await p.tap('#specialBakeButton')
  await p.clock.setFixedTime(new Date())
  const cue=ms=>p.evaluate(ms=>{
   const t=Date.now()
   if(s.kitchenStage===1)s.fest.batch.start=t-ms
   if(s.kitchenStage===2)s.fest.batch.rise=t-ms
   if(s.kitchenStage===3){s.job.start=t-ms;s.job.end=s.job.start+4000}
   festival.timer(t)
   return !$('breadSignal').hidden&&$('breadSignal').dataset.mode==='now'
  },ms)
  const hit=async(selector,rx=.5,ry=.5)=>{
   const b=await p.locator(selector).boundingBox()
   await p.touchscreen.tap(b.x+b.width*rx,b.y+b.height*ry)
  }
  const state=()=>p.evaluate(()=>[s.kitchenStage,s.kitchenHits,s.fest.batch.beats,s.fest.batch.proof,s.fest.heat])
  assert(!await cue(50))
  await doubleTap('#workArt')
  assert.deepEqual(await state(),[1,0,0,false,0])
  if(engine===chromium){
   const c=await p.context().newCDPSession(p)
   const b=await p.locator('#workArt').boundingBox()
   const pos=()=>p.evaluate(()=>[scrollY,visualViewport.scale])
   const before=await pos()
   const touch=(type,touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints})
   const pts=(r,y)=>[1,2].map(id=>({x:b.x+b.width/2+(id===1?-r:r),y:b.y+y,id}))
   // Let the page overflow so a broken touch-action really would scroll.
   await p.evaluate(()=>document.body.style.paddingBottom='450px')
   await touch('touchStart',pts(25,230).slice(0,1))
   await touch('touchMove',pts(25,105).slice(0,1))
   await touch('touchEnd',[])
   await p.waitForTimeout(60)
   assert.deepEqual(await pos(),before)
   await touch('touchStart',pts(25,140))
   await touch('touchMove',pts(90,170))
   await touch('touchEnd',[])
   assert.deepEqual(await pos(),before)
   assert.deepEqual(await state(),[1,0,0,false,0])
   await p.evaluate(()=>document.body.style.paddingBottom='')
  }
  assert(await cue(700))
  const stamp=async n=>{
   const badge=p.locator('#skillRibbon')
   assert(await badge.isVisible())
   assert.equal(await badge.locator('span').count(),4)
   assert.equal(await badge.locator('.earned').count(),n)
   assert(await badge.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&getComputedStyle(el).pointerEvents==='none'))
  }
  await stamp(0)
  await snap('knead')
  await hit('#workArt',.06,.07);await hit('#timingMeter',.14)
  assert.deepEqual(await state(),[1,0,0,false,0])
  await hit('#workArt')
  assert.deepEqual(await state(),[1,1,1,false,0])
  await hit('#workArt')
  assert.deepEqual(await state(),[1,1,1,false,0])
  assert(await cue(2100))
  await hit('#timingMeter')
  assert.equal((await state())[0],2)
  assert.equal((await state())[2],2)
  await stamp(1)
  for(let i=0;i<5&&await p.evaluate(()=>s.kitchenHits<shapeGoal());i++)await work(p)
  assert(!await cue(200))
  await hit('#workArt')
  assert.equal((await state())[0],2)
  assert(await cue(2000))
  await snap('proof')
  await hit('#timingMeter',.69)
  assert.equal((await state())[0],3)
  assert.equal((await state())[3],true)
  assert(!await cue(500))
  for(const id of ['workArt','heatControl','workProgress'])
   assert.equal(await p.evaluate(id=>getComputedStyle($(id)).touchAction,id),'none',id)
  await hit('#workArt')
  assert.equal((await state())[4],0)
  assert(await cue(3000))
  await stamp(2)
  await snap('oven')
  await hit('#workProgress',.15)
  assert.equal((await state())[4],0)
  await hit('#workArt')
  assert.equal((await state())[4],2)
  await stamp(3)
  assert(await p.isHidden('#breadSignal'))
  await p.evaluate(()=>{s.job.end=Date.now();completeBatch();render.prev='';render()})
  await p.tap('#plainFinish');await handOver(p)
  const next=p.locator('.receiptNext.withTicket')
  await next.waitFor()
  const expected=await p.evaluate(()=>{
   const o=order(tastingMenu.front()[0])
   return storefront.visitor(o).name+' · '+bakerPath.dish(o)
  })
  assert.equal(await next.locator('small').innerText(),expected)
  assert.equal(await p.locator('#celebrate .qualityReport .qualityName').innerText(),'최상급')
  assert.match(await p.innerText('#celebrate .skillResult'),/3\/4/)
  await p.tap('.receiptHome')
  assert(await p.evaluate(()=>!bakeCoach.active()&&s.orders===1))
  await p.close()
  console.log(engine.name(),'first lesson, timing, intentional taps, full order and one payment OK')
  const q=await open('en-US')
  await guestBake(q);await q.tap('#skipBakeCoach')
  assert(await q.isHidden('#skipBakeCoach'))
  await q.reload();await q.tap('#resumeBakery')
  assert(await q.evaluate(()=>!bakeCoach.active()&&s.memories.counter.coachDone))
  await q.close()
  const r=await open()
  // Three separate shop days for Tori. Backing out is not a decline.
  for(let n=1;n<=3;n++){
   await r.evaluate(n=>{
    while(bakeryDays.week().day<n){
     const j=tastingMenu.front()[0],o=order(j)
     if(counter.key(o)===0)throw Error('same-day return after decline')
     s.stock[o.i]=o.qty
     if(!acceptOrder(j,o.id)||!deliverOrder(j))throw Error('advance day')
    }
    const k=tastingMenu.front()[0]
    s.memories.counter.waiting[k]=null
    s.tasting.cards[k]=-1;s.tasting.regulars[k]=0
    if(counter.key(order(k))!==0)throw Error('next-day Tori missing')
    counterHall.enter(k,'talk')
   },n)
   await r.tap('.hallChoices .turnAway')
   if(n===3)assert(await r.isVisible('.finalWarning'))
   await r.tap('.hallChoices .quiet')
   assert.equal(await r.evaluate(()=>s.memories.counter.people[0].declines),n-1)
   await r.tap('.hallChoices .turnAway');await r.tap('.confirmDecline')
   assert.equal(await r.evaluate(()=>s.memories.counter.people[0].declines),n)
   if(n===2){
    await r.waitForSelector('.lastChance[open]')
    await r.screenshot({path:'output/coach-'+engine.name()+'-warning.png'})
    await r.tap('.lastChance button')
    await r.waitForSelector('.lastChance',{state:'detached'})
   }else assert(!await r.locator('.lastChance').count())
   await r.reload();await r.tap('#resumeBakery')
  }
  const outcome=await r.evaluate(()=>{
   const a=s.memories.counter
   const count=a.people[0].declines
   const rep=a.rep
   for(let i=0;i<120;i++){
    const k=i%3
    newOrder(k,Date.now(),true,true);ensureOrders()
    if(counter.key(order(k))===0||storefront.visitor(order(k)).id===0)throw Error('return visit')
   }
   for(let id=1;id<31;id++){
    a.people[id].declines=3
    const o=counter.admit({id:500,regular:-1,card:id>=7&&id<11?id:-1,type:id<7?id:1,arrival:id>=27?{neighbor:id}:id>=11?{friend:id-11,by:1}:null})
    if(id===30?!o.closed:counter.blocked(counter.key(o)))throw Error('blocked visitor '+id)
   }
   return [count,rep]
  })
  assert.deepEqual(outcome,[3,24])
  assert.deepEqual(errors,[])
  console.log(engine.name(),'skip, reload, cancellation, second warning, third exclusion, 120 tickets and 31 identities OK')
 }finally{await browser.close()}
}
run(process.argv.includes('--webkit')?webkit:chromium).catch(e=>{console.error(e);process.exitCode=1})
