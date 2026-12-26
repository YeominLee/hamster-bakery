// Offline only. Exercise the split tour independently of the first bake.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const locale=process.argv[2]||'ko'
const engine=process.argv.includes('--webkit')?webkit:chromium
const [width,height,basic,extra]={
 ko:[390,844,'핵심 탐방','심화 탐방'],
 en:[360,640,'Bakery basics','More menus'],
 ru:[320,568,'Основы','Другие разделы']
}[locale]
async function test(){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  const p=await browser.newPage({viewport:{width,height},locale,isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'})
  p.setDefaultTimeout(6500)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route(/^https?:/,r=>r.abort())
  const tap=q=>p.locator(q).tap()
  const label=q=>p.locator(q).innerText()
  const read=()=>p.evaluate(()=>[s.gold,s.menuTour?.seen.length||0,s.menuTour?.complete||false,menuTour.running()])
  const resume=async()=>{await p.reload();await tap('#resumeBakery')}
  const menu='#storefront .menu',marked='#menuDrawer[open] .menuItem.tourMark'
  const fit=async q=>assert(await p.locator(q).evaluate(el=>{
   const r=el.getBoundingClientRect()
   return r.height>=44&&r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth+1&&
    el.scrollWidth<=el.clientWidth+1&&el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
  }),q)
  await p.goto(pathToFileURL(process.cwd()+'/index.html').href)
  await require('./first-visit.cjs')(p)
  await tap('#trial')
  await tap(menu)
  assert((await label('.tourLink')).includes(basic))
  assert((await label('.tourExtra')).includes(extra))
  await fit('.tourLink');await fit('.tourExtra')
  await tap('.tourLink')
  await tap('.tourNote .tourPause')
  assert.deepEqual(await read(),[0,0,false,false])
  await tap(menu)
  await tap('.tourExtra') // Optional menus are available without any prerequisites.
  await tap(marked)
  await tap('.tourNote .tourPause')
  assert.deepEqual(await read(),[10,1,false,false])
  await resume()
  await tap(menu)
  assert.match(await label('.tourExtra'),/1 \/ 20/)
  await tap('.tourLink')
  const stations=['character','spot-oven','spot-shelf','spot-trophy','spot-calendar']
  for(const [i,station] of stations.entries()){
   assert.match(await label('.tourText'),new RegExp(i+' / 5'))
   await tap('#storefront .'+station)
   if(i===1||i===2)await tap('.stationClose')
   assert.deepEqual(await read(),[(i+2)*10,i+2,false,i<4])
   if(i<4)await tap('.tourMore')
  }
  assert.match(await label('.tourText'),/5 \/ 5/)
  assert.match(await label('.tourNextCourse'),/1 \/ 20/)
  assert(await p.isHidden('#menuDrawer'))
  assert.equal(await p.locator('.tourNote .tourMark').count(),0)
  await fit('.tourExit');await fit('.tourNextCourse')
  await tap('.tourExit')
  await p.waitForSelector(menu)
  assert(await p.isHidden('.tourNote'))
  await resume()
  await tap(menu)
  assert.match(await label('.tourLink'),/1 \/ 20/)
  assert(await p.isHidden('.tourExtra'))
  await tap('.tourLink')
  assert.equal(await p.getAttribute(marked,'data-route'),'bakery:1')
  await tap('.dismissMenu')
  await p.waitForFunction(()=>!menuTour.running())
  assert.deepEqual(await read(),[60,6,false,false])

  // Simulate a pre-split save with just the last advanced stop outstanding.
  await p.evaluate(()=>{
   const seen=['manage','orders:1','orders:0',...home.categories().flatMap(g=>g.items.map(r=>r.id+':'+r.n))]
   s.menuTour=menuTour.clean({seen:seen.slice(0,-1),complete:false})
   save()
  })
  await resume()
  await tap(menu)
  assert.match(await label('.tourLink'),/19 \/ 20/)
  await tap('.tourLink')
  // Interrupt only the bonus write. A retry must not pay the last 10 G again.
  await p.evaluate(()=>{
   const saveClaim=markOnce
   markOnce=(key,period)=>key!=='tour-complete'&&saveClaim(key,period)
  })
  await tap(marked)
  assert.deepEqual(await read(),[70,25,false,true])
  await resume()
  await tap(menu)
  await tap('.tourLink')
  await tap(marked)
  assert.deepEqual(await read(),[170,25,true,false])
  assert(await p.isVisible('.tourNote .rankLink'))
  await tap('.tourNote .rankLink')
  await tap('.rankLesson .rankSkip')
  await tap('#pageBar .routeMenu')
  assert(await p.isHidden('.tourLink'))
  assert(await p.isHidden('.tourExtra'))
  assert(await p.isVisible('#menuDrawer .rankLink'))

  // A guest completion imported by a new member still has three new stops.
  // Even without a copied claim ledger the imported completion stays paid.
  const guestTour=await p.evaluate(()=>s.menuTour)
  await p.reload()
  await require('./first-visit.cjs')(p)
  await p.evaluate(tour=>{
   const user={uid:'mock-tour-upgrade'}
   switchSaveScope(user.uid)
   social.user=user
   home.session(user)
   s.menuTour=menuTour.clean(tour)
   s.rankTourDone=true
  },guestTour)
  await tap(menu)
  assert.match(await label('.tourLink'),/20 \/ 23/)
  assert(await p.isHidden('#menuDrawer .rankLink'))
  await tap('.tourLink')
  for(let n=1;n<=3;n++){
   await tap(marked)
   assert.deepEqual(await read(),[10*n,25+n,true,n<3])
   assert(await p.isHidden('.tourNote .rankLink'))
   await tap('.tourMore')
  }
  assert.equal(await p.evaluate(()=>scopeLedger('tour-complete')),'')
  assert.deepEqual(errors,[])
  console.log(engine.name(),locale,'skipping, independent progress, 5-stop exit, save migration, bonus retry, rank lesson, 3 extra member stops passed')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
