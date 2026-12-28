// node tools/championship-test.cjs [--webkit] [--all]  (BAKE_PREVIEW for a private package)
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
const engine=process.argv.includes('--webkit')?webkit:chromium
const url=process.env.BAKE_PREVIEW||require('node:url').pathToFileURL(process.cwd()+'/index.html').href
const out='output/64/'+engine.name()
fs.mkdirSync(out,{recursive:true})
async function run(browser,width,height,locale,idx){
 const p=await browser.newPage({locale,viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block'})
 p.setDefaultTimeout(6500)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route(/^https?:/,r=>r.request().url().startsWith(url)?r.continue():r.abort())
 const snap=async key=>p.screenshot({path:out+'/'+width+'-'+idx+'-'+key+'.png',animations:'disabled'})
 const stage=()=>p.evaluate(()=>s.empire.contest?.stage)
 async function bounds(key){
  await p.waitForTimeout(80)
  await snap(key)
  const problems=await p.evaluate(()=>[...document.querySelectorAll('#contestArena button,#contestArena [role=button]')].filter(el=>el.offsetHeight).flatMap(el=>{
   const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.bottom-3)
   return r.top<0||r.bottom>innerHeight||r.left<0||r.right>innerWidth||r.height<43.8||r.width<43.8||!el.contains(hit)||el.scrollWidth>el.clientWidth+1?[[el.className,r.x,r.y,r.width,r.height,hit?.className]]:[]
  }))
  assert.deepEqual(problems,[],key+' '+JSON.stringify(problems))
 }
 try{
  await p.goto(url)
  await require('./first-visit.cjs')(p)
  await p.tap('#trial')
  await p.tap('#storefront .spot-trophy')
  const stats=()=>p.evaluate(()=>[s.gold,s.xp,s.memories.counter.rep,s.empire.compWins,s.empire.compBest,s.empire.compPoints])
  const orig=await stats()
  const start=p.locator('#competitionList .cupTry').nth(idx)
  await start.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  await start.tap()
  await p.waitForSelector('#contestArena:not([hidden])')
  await bounds('mix')
  const needs=await p.evaluate(()=>contestNeeds(s.empire.contest.i))
  for(const [k,q] of needs.entries())for(let n=0;n<q;n++)await p.locator('.cupBin').nth(k).tap()
  await p.tap('.cupActions .buy')
  assert.equal(await stage(),1)
  await bounds('knead')
  const session=engine===chromium?await p.context().newCDPSession(p):null
  async function drag(a,b,arc=false){
   const r=await p.locator('.cupBoard').boundingBox()
   const xy=pt=>({x:r.x+pt[0]*r.width/100,y:r.y+pt[1]*r.height/100})
   const from=xy(a),to=xy(b)
   const path=arc?Array.from({length:8},(_,j)=>xy([50-25*Math.cos((j+1)*Math.PI/8),50-25*Math.sin((j+1)*Math.PI/8)])):[to]
   if(session){
    for(const [type,touchPoints] of [['touchStart',[from]],...path.map(pt=>['touchMove',[pt]]),['touchEnd',[]]])await session.send('Input.dispatchTouchEvent',{type,touchPoints})
   }else{
    await p.mouse.move(from.x,from.y);await p.mouse.down();for(const pt of path)await p.mouse.move(pt.x,pt.y,{steps:arc?1:3});await p.mouse.up()
   }
  }
  if(idx>=4){
   const box=await p.locator('.cupBoard').boundingBox()
   await p.mouse.move(box.x+box.width*.25,box.y+box.height*.39)
   await p.mouse.down();await p.mouse.move(box.x+box.width*.75,box.y+box.height*.39,{steps:15});await p.mouse.up()
   assert.equal(await p.evaluate(()=>s.empire.contest.hits),0,'a straight chord is not whisking')
  }
  const counts=await p.evaluate(()=>[contestKneads(s.empire.contest.i),contestShapes(s.empire.contest.i)])
  for(let j=0;j<counts[0];j++){
   await p.waitForFunction(()=>!!document.querySelector('.cupTrack.sweet'))
   await drag([25,50],[76,50],idx>=4)
   assert.equal(await stage(),j+1===counts[0]?2:1)
  }
  await bounds('shape')
  for(let j=0;j<counts[1];j++){
   const {a,b}=await p.evaluate(()=>championship.stroke(s.empire.contest))
   await drag(a,b)
   assert.equal(await p.evaluate(()=>s.empire.contest.hits),j+1)
  }
  await bounds('ready')
  await p.tap('.cupFire')
  assert.equal(await stage(),3)
  await bounds('heat')
  const count=await p.evaluate(()=>({0:1,1:2,2:2,3:2,4:2,5:3})[s.empire.contest.i])
  for(let j=0;j<count;j++){
   await p.waitForFunction(()=>!!document.querySelector('.cupTrack.sweet'))
   await p.tap('.cupFire')
   if(j<count-1){
    const again=await p.evaluate(()=>{
     const btn=document.querySelector('.cupFire')
     btn.dispatchEvent(new PointerEvent('pointerdown',{isPrimary:true,button:0}))
     return s.empire.contest.stage===3&&s.empire.contest.heat
    })
    assert.equal(again,j+1,'double press must not skip a heat check')
   }
  }
  assert.equal(await stage(),4)
  await bounds('finish')
  const k=await p.evaluate(()=>{const c=s.empire.contest;return (COMPETITIONS[c.i][14]-c.start%3+3)%3})
  await p.locator('.cupFinish').nth(k).tap()
  if(idx>=4){
   assert(await p.locator('.cupServe').isDisabled())
   await p.tap('.cupPipe')
   await p.locator('.cupFinish').nth(k).tap()
   assert.equal(await p.locator('.cupDrop').count(),1,'same icing retains garnishes')
   const animation=el=>!matchMedia('(prefers-reduced-motion: no-preference)').matches||getComputedStyle(el).animationName==='cupGlaze'
   assert(await p.locator('.cupDrop').evaluate(animation),'new garnish animates')
   await snap('garnish')
   assert(await p.locator('.cupDrop').evaluate(el=>el.src===document.querySelector('.cupFinish[aria-pressed=true] img').src&&getComputedStyle(el).maskImage!=='none'),'decorations match served artwork')
   assert.equal(await p.evaluate(()=>normalize(JSON.parse(JSON.stringify(s))).empire.contest.piped),1,'garnish restored')
   for(let j=1;j<(idx===5?4:3);j++)await p.tap('.cupPipe')
   assert(await p.locator('.cupDough.cupComplete').evaluate(animation),'complete cake animates')
  }
  if(idx>=4)assert(await p.evaluate(()=>document.activeElement.matches('.cupServe')),'focus follows the final decoration')
  await p.tap('.cupServe')
  await p.waitForSelector('#celebrate:visible')
  await snap('medal')
  const res=await p.evaluate(()=>s.empire.contestLast)
  assert(res.practice&&!res.failed&&res.reward===0&&res.score>=530,JSON.stringify(res))
  assert.deepEqual(await stats(),orig)
  assert.deepEqual(errors,[])
  console.log(engine.name(),width,locale,res)
  await p.tap('#celebrateClose')
  await p.tap('#contestResult .cupTry')
  assert.equal(await stage(),0)
  await p.locator('.cupBin').last().focus()
  await p.keyboard.press('Enter');await p.keyboard.press('Enter')
  assert.deepEqual(await p.evaluate(()=>s.empire.contest.mix),[0,0,0,0,0,0,0,2])
  assert(await p.evaluate(()=>{
   const c=s.empire.contest
   contestClear()
   championship.render()
   if(c.penalty!==55 || document.querySelector('.cupFlash').hidden)return false
   s.empire.contest=normalizeContest(JSON.parse(JSON.stringify(c)))
   championship.render()
   return s.empire.contest.penalty===55 && document.querySelector('.cupFlash').hidden
  }),'restore keeps the penalty without announcing it again')
  await p.tap('#arenaQuit')
  assert.equal(await stage(),undefined)
  await p.evaluate(()=>{
   const prior=s
   const check=(ok,label)=>{if(!ok)throw Error(label)}
   try{
    for(let i=0;i<COMPETITIONS.length;i++){
     s=fresh()
     const r=COMPETITIONS[i]
     s.room=15;s.ovenLevel=15;s.signatureSeals.fill(10);s.gold=r[5]
     const now=Date.now()-15000
     check(enterCompetition(i,now),'entry '+i)
     const c=s.empire.contest
     c.mix=contestNeeds(i);contestAction(now+100)
     while(c.stage<3)contestAction(now+4500,foldSide(c))
     const backup=JSON.stringify(s)
     while(c.stage===3)contestAction(c.ovenAt+350)
     check(finishContest(r[14],now+5000)&&!s.empire.contestLast.stars&&!s.empire.contestLast.reward&&!s.gold,'raw medal')
     s=normalize(JSON.parse(backup))
     let d=s.empire.contest
     while(d.stage===3){
      contestAction(d.ovenAt+championship.target(d).at)
      const next=normalize(JSON.parse(JSON.stringify(s)))
      check(next.empire.contest.heat===d.heat&&next.empire.contest.due===d.due,'reload')
      s=next;d=s.empire.contest
     }
     check(finishContest(r[14],now+11000)&&s.empire.contestLast.score===1000&&s.empire.compWins[i]===3&&s.gold===r[6],'perfect '+i)
     check(!finishContest(r[14],now+11001)&&s.gold===r[6],'duplicate')
     check(enterCompetition(i,now,true)&&expireContest(now+80001)&&!s.empire.contest&&s.gold===r[6],'timeout')
    }
   }finally{s=prior}
  })
  console.log('all 6 raw, perfect, reload, duplicate payout and timeout OK')
 }catch(e){await snap('error');console.error(errors);throw e}finally{await p.close()}
}
;(async()=>{
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  const samples=[[320,568,'ru-RU',5],[390,844,'ko-KR',0],[360,640,'en-US',1]]
  if(process.argv.includes('--all'))samples.push([375,667,'en-US',2],[390,844,'ko-KR',3],[360,720,'ru-RU',4])
  for(const row of samples)await run(browser,...row)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
