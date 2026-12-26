// Local play only. Real touch targets, isolated storage and no account service.
const {chromium,webkit}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const engine=process.argv.includes('--webkit')?webkit:chromium
const locale=process.argv.find(k=>['ko','en','ru'].includes(k))||'ko'
const [width,height,check,daily,weekly]={
 ko:[390,844,'출석 보상','일일 미션 보상','주간 미션 보상'],
 en:[360,640,'Check-in reward','Daily reward','Weekly reward'],
 ru:[320,568,'награду за вход','за задания дня','за задания недели']
}[locale]
async function run(){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  const p=await browser.newPage({locale,viewport:{width,height},hasTouch:true,isMobile:true,
   timezoneId:'Asia/Seoul',reducedMotion:'reduce',serviceWorkers:'block'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route(/^https?:/,r=>r.abort())
  p.setDefaultTimeout(7000)
  await p.clock.setFixedTime(new Date('2026-01-11T14:58:00Z'))
  const tap=q=>p.locator(q).tap()
  const calendar='#storefront .spot-calendar',menu='#storefront .menu'
  const route='.routeMenu'
  const gift='[data-route="daily:0"]',week='[data-route="daily:1"]'
  const album=p.locator('#menuDrawer summary').last()
  const page=()=>p.evaluate(()=>$('pagePick').value)
  async function badges(expected){
   const status=await p.evaluate(()=>{
    const shop=$('storefront').shadowRoot,drawer=$('menuDrawer')
    const nodes=[shop.querySelector('.spot-calendar'),shop.querySelector('.menu'),document.querySelector('.routeMenu'),
     [...drawer.querySelectorAll('summary')].at(-1),drawer.querySelector('[data-route="daily:0"]'),drawer.querySelector('[data-route="daily:1"]')]
    return nodes.filter(Boolean).map(el=>{
     const dots=el.querySelectorAll('.rewardDot')
     const hint=el.getAttribute('aria-description')
     if(dots.length!==Number(!!hint)||hint!==el.getAttribute('title')||
       dots.length&&dots[0].getAttribute('aria-hidden')!=='true')return 'inconsistent badge'
     return hint||''
    })
   })
   const all=expected.join(' · ')
   for(const [i,hint] of status.entries()){
    const want=i===5?expected.filter(h=>h===weekly):i===4?expected.filter(h=>h!==weekly):expected
    assert.deepEqual([check,daily,weekly].filter(k=>hint.includes(k)),want,'badge '+i+' '+hint+' expected '+all)
    if(!want.length)assert.equal(hint,'')
   }
   assert.equal(status[0],status[1])
   assert.equal(status[0],status[2])
   if(status.length>3){
    assert.equal(status.length,6)
    assert.equal(status[0],status[3])
   }
  }
  async function fit(locator){
   await locator.scrollIntoViewIfNeeded()
   assert(await locator.evaluate(el=>{
    const badge=el.querySelector('.rewardDot'),style=getComputedStyle(badge)
    const b=badge.getBoundingClientRect(),r=el.getBoundingClientRect()
    return b.width>=12&&b.width===b.height&&style.pointerEvents==='none'&&style.backgroundColor==='rgb(226, 34, 56)'&&
     b.top>=r.top&&b.left>=r.left&&b.right<=r.right+1&&b.bottom<=r.bottom+1&&el.scrollWidth<=el.clientWidth+1&&
     r.width>=44&&r.height>=44&&el.contains(el.getRootNode().elementFromPoint(b.x+b.width/2,b.y+b.height/2))
   }),String(locator))
  }
  await p.goto(pathToFileURL(process.cwd()+'/index.html').href)
  await require('./first-visit.cjs')(p)
  await tap('#trial')
  await badges([check])
  await fit(p.locator(calendar));await fit(p.locator(menu))
  await tap(menu)
  await badges([check])
  await fit(album)
  await album.tap()
  await fit(p.locator(gift))
  assert.equal(await p.locator('#menuDrawer .rewardDot').count(),2)
  await tap(gift)
  await fit(p.locator(route))
  assert.equal(await page(),'daily:0')
  assert.deepEqual(await p.evaluate(()=>[s.gold,s.journal.stamps,home.ledger.size]),[0,0,0])
  await tap('#checkin')
  await badges([])
  await tap('#celebrateClose')
  const first=await p.evaluate(()=>[s.gold,s.journal.stamps])
  assert(first[0]>=30&&first[1]===1)
  await p.reload();await tap('#resumeBakery')
  await badges([])
  assert.deepEqual(await p.evaluate(()=>[s.gold,s.journal.stamps]),first)

  // Each goal can be the only one ready. Actions such as Bake or Orders do not count.
  await tap(menu)
  await album.tap()
  for(const field of ['picked','served','bake','sell','order']){
   await p.evaluate(field=>{
    s.daily=journal.daily(day(),s.ovenLevel)
    s.daily.legacy=true
    s.daily[field]=['picked','served'].includes(field)?true:50
    render()
   },field)
   await badges([daily])
  }
  await p.evaluate(()=>{
   Object.assign(s.daily,{picked:true,served:true,bake:50,sell:50,order:50,craft:50,match:50,legacy:false})
   Object.assign(s.v4.week,{orders:15,craft:20,perfect:7,picks:3})
   render()
  })
  await badges([daily,weekly])
  assert.equal(await p.locator('#menuDrawer .rewardDot').count(),3)
  await fit(p.locator(week))
  await tap(gift)
  for(const goal of ['pick','visit','bake','sell','order']){
   await tap('[data-mission="'+goal+'"] button')
   await badges([daily,weekly])
  }
  assert(await p.isEnabled('#v4DailyClaim'))
  await tap('#v4DailyClaim')
  await badges([weekly])
  await tap('#routeHome')
  await tap(calendar)
  assert.equal(await page(),'daily:1')
  await tap('#v4WeekClaim')
  await badges([weekly])
  await tap('[data-mission="special"] button')
  await badges([])
  assert.equal(await p.evaluate(()=>s.gold),first[0]+100+180+640+500+320)
  assert(await p.evaluate(()=>!claimDailyAll()&&!claimWeek()&&!journal.claim('special')))
  await p.reload();await tap('#resumeBakery')
  await badges([])
  await tap(menu)
  assert.equal(await p.locator('#menuDrawer .rewardDot').count(),0)
  await tap('.dismissMenu')
  await tap(calendar)
  assert.equal(await page(),'daily:0')

  // A stale local snapshot must still respect ledger entries, including at the gold cap.
  await p.evaluate(()=>{
   s.checkDate=''
   s.daily.claimed=[]
   s.v4.week.special=s.v4.week.claimed=false
   s.v4.allDaily=''
   for(const id of ['attendance','bake','sell','order','pick','visit'])home.ledger.set(id,day())
   home.ledger.set('special',s.v4.week.id.padStart(10,'0'))
   render()
  })
  await badges([])
  assert(await p.isDisabled('#checkin'))
  await p.evaluate(()=>{
   home.ledger.clear()
   s.checkDate=day();s.gold=LIMIT
   render()
  })
  await badges([])
  assert(await p.isDisabled('[data-mission="bake"] button'))
  await p.evaluate(()=>{s.gold=LIMIT-dailyPay(100);render()})
  await badges([daily])
  assert(await p.isEnabled('[data-mission="pick"] button'))
  await p.evaluate(()=>{s.gold=LIMIT-dailyPay(90);render()})
  await badges([daily])
  assert(await p.isDisabled('[data-mission="pick"] button'))
  if(await p.isVisible('#celebrateClose'))await tap('#celebrateClose')
  await tap('[data-mission="bake"] button')
  await badges([])
  assert.equal(await p.evaluate(()=>s.gold===LIMIT),true)

  // Korean midnight comes before the weekly reset at Monday 00:00 UTC.
  await p.evaluate(()=>{s.gold=0;render()})
  await p.clock.setFixedTime(new Date('2026-01-11T15:01:00Z'))
  await p.evaluate(()=>{advance();render()})
  await badges([check,weekly])
  await p.clock.setFixedTime(new Date('2026-01-12T00:01:00Z'))
  await p.evaluate(()=>{advance();render()})
  await badges([check])
  assert.deepEqual(errors,[])
  console.log(engine.name(),locale,'reward dots, all claims, balances, local resume, ledger, gold cap and clock boundaries passed')
 }finally{await browser.close()}
}
run().catch(err=>{console.error(err);process.exitCode=1})
