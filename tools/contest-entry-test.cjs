// Contest entry through the actual trophy, in a fresh game without Firebase.
// node tools/contest-entry-test.cjs [--webkit]   BAKE_PREVIEW can point to a private package.
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const url=process.env.BAKE_PREVIEW||require('node:url').pathToFileURL(process.cwd()+'/index.html').href
const engine=process.argv.includes('--webkit')?webkit:chromium
async function run(){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  for(const [locale,width,height] of [['ko-KR',390,844],['ru-RU',320,568],['en-US',360,640]]){
   const p=await browser.newPage({locale,viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block'})
   p.setDefaultTimeout(6000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.route(/^https?:/,r=>r.request().url().startsWith(url)?r.continue():r.abort())
   await p.goto(url)
   await require('./first-visit.cjs')(p)
   await p.tap('#trial')
   await p.tap('#storefront .spot-trophy')
   assert.equal(await p.evaluate(()=>lang),locale.slice(0,2))
   const cards=p.locator('#competitionList>.compbox'),sheet=p.locator('dialog.cupHelp[open]')
   const click=async el=>{
    await el.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}))
    await el.tap()
   }
   const open=async(index=1)=>{
    const lock=cards.nth(index).locator('button.cupLock')
    assert.equal(await lock.getAttribute('aria-haspopup'),'dialog')
    await click(lock)
    await sheet.waitFor()
    assert.equal(await sheet.count(),1)
    assert.equal(await sheet.locator('h2').innerText(),await cards.nth(index).locator('h3').innerText())
    assert.equal(await sheet.locator('.cupCondition').count(),4)
    assert(await sheet.evaluate(d=>d.scrollWidth<=d.clientWidth&&[...d.querySelectorAll('button')].every(n=>n.offsetHeight>=44&&n.scrollWidth<=n.clientWidth+1)))
   }
   const state=()=>p.evaluate(()=>[s.room,s.ovenLevel,signatureTotal(),s.gold,s.empire.contest,s.kitchenRecipe])
   const go=async key=>{
    await click(sheet.locator('[data-need='+key+'] button'))
    await sheet.waitFor({state:'hidden'})
   }
   const setup=(room,oven,gold)=>p.evaluate(([r,o,g])=>{
    s.room=r;s.ovenLevel=o;s.gold=g
    s.signatureSeals[0]=1;s.signatureSeals[1]=1
    home.navigate('contest');render()
   },[room,oven,gold])
   assert.equal(await cards.count(),6)
   assert(await p.locator('#cupRoute').isVisible())
   const original=await state()
   for(let i=0;i<6;i++){
    await open(i)
    if(i===1){
     await sheet.locator('img').evaluate(img=>img.decode())
     await p.screenshot({path:'output/contest-'+engine.name()+'-'+locale+'.png',animations:'disabled'})
    }
    await click(sheet.locator(i%2?'.cupBack':'.stationClose'))
    await sheet.waitFor({state:'hidden'})
    assert.deepEqual(await state(),original)
   }
   await open()
   await go('seals')
   await p.locator('#signatureStart.cupTarget').waitFor()
   assert.deepEqual(await state(),original)
   for(const [key,id] of [['room','expand'],['oven','upgrade']]){
    await setup(2,1,1250)
    await open()
    assert.deepEqual(await sheet.locator('.ready').evaluateAll(es=>es.map(e=>e.dataset.need)),['seals','fee'])
    assert.equal(await sheet.locator('[data-need=seals] span').textContent(),'2 / 2')
    if(key==='room')await p.screenshot({path:'output/contest-ready-'+engine.name()+'-'+locale+'.png',animations:'disabled'})
    await go(key)
    await p.locator('#'+id+'.cupTarget').waitFor()
    assert.deepEqual(await state(),[2,1,2,1250,null,-1])
   }
   await setup(3,2,200)
   await open()
   assert.equal(await sheet.locator('.cupGo').count(),1)
   assert.match(await sheet.locator('[data-need=fee] small').textContent(),/800/)
   await go('fee')
   await p.locator('#serviceFloor').waitFor()
   assert.deepEqual(await state(),[3,2,2,200,null,-1])
   await p.tap('#serviceFloor[data-mode=talk] .hallBack')
   await p.locator('#serviceFloor').waitFor({state:'hidden'})
   await setup(3,2,1200)
   assert.equal(await cards.nth(1).locator('.cupLock').count(),0)
   await click(cards.nth(1).locator('button.buy'))
   await p.locator('#contestArena').waitFor()
   assert.deepEqual(await p.evaluate(()=>[s.empire.contest.i,s.gold]),[3,200])
   await open(2)
   assert.equal(await sheet.locator('.cupGo').count(),0)
   await click(sheet.locator('.cupBack'))
   assert.deepEqual(await p.evaluate(()=>[s.empire.contest.i,s.gold]),[3,200])
   assert.deepEqual(errors,[])
   console.log(engine.name(),locale,width,'OK: 6 cards, 4 routes, fee only, one entry, active contest')
   await p.close()
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
