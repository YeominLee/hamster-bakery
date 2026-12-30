const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict')
// --site <directory> serves only a built site. Keep legacy and source-image QA fixtures local.
const {resolve,join}=require('node:path')
const siteOption=process.argv.indexOf('--site')
const siteRoot=siteOption<0?process.cwd():resolve(process.argv[siteOption+1])
assert(fs.existsSync(join(siteRoot,'index.html')),'Missing test site index.html')
const server=require('http').createServer((req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
 if(path==='cache-fixture.html')return res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>Cache fixture</title>')
 if(path==='legacy.html')return res.writeHead(200,{'Content-Type':'text/html'}).end(require('child_process').execFileSync('git',['show','backup/pre-v50:index.html'],{maxBuffer:8000000}))
 const file=join(siteRoot,path)
 if(!/^(cozy\/(?:arrival\.js|arrival\.css|releases\.js|rewarded\.js|reputation\.js|rank-tour\.js|tour\.js|cast\.js|viewport\.css|navigation\.js|navigation\.css|storefront\.js|bakery\.css|orders\.css)|evening\/[\w./-]+|assets\/[\w./-]+|[\w.-]+)$/.test(path)||path.includes('..')||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end()
 res.setHeader('Content-Type',({js:'application/javascript',html:'text/html',css:'text/css',svg:'image/svg+xml',webp:'image/webp',woff2:'font/woff2',png:'image/png',webmanifest:'application/manifest+json'})[path.split('.').pop()]||'text/plain')
 res.end(fs.readFileSync(file))
})
async function checkHome(p){
 await p.waitForSelector('#storefront .character')
 assert.equal(await p.locator('#storefront .spot').count(),4)
 assert.equal(await p.locator('#storeReturn,.manageShop,[data-route^="orders:"]').count(),0)
}
async function checkArtwork(){
 const browser=await require('playwright').webkit.launch()
 try{
  const p=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844},locale:'ko-KR'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text()+' '+m.location().url.split('?')[0])})
  p.setDefaultTimeout(8500)
  await p.goto('http://127.0.0.1:'+server.address().port+'/');await require('./tools/first-visit.cjs')(p)
  if(await p.isVisible('#installOffer'))await p.click('#offerLater')
  const tap=selector=>p.locator(selector).first().tap()
  assert.equal(await p.evaluate(()=>lang),'ko')
  assert(await p.locator('#welcome').isHidden())
  await tap('#gateHelp');await tap('#welcomeBack')
  for(const locale of ['en','ru','ko']){
   await tap('#pickLanguage button[lang="'+locale+'"]')
   assert.equal(await p.evaluate(()=>lang),locale)
   assert(await p.locator('#installTips').isVisible())
   await tap('#androidHelp summary')
   assert(await p.locator('#androidSteps').isVisible())
   if(locale!=='ko')await tap('#welcomeBack')
  }
  await tap('#welcomeDone')
  await p.reload()
  assert(await p.locator('#welcome').isHidden())
  await tap('#gateHelp')
  await tap('#welcomeDone')
  await tap('#trial')
  assert(await p.locator('#tutorialModal').isHidden())
  await checkHome(p)
  for(const [width,height] of [[320,568],[390,844]]){
   await p.setViewportSize({width,height})
   assert(await p.evaluate(()=>{
    const root=$('storefront').shadowRoot
    const a=root.querySelector('.spot-oven').getBoundingClientRect(),b=root.querySelector('.spot-shelf').getBoundingClientRect()
    return a.width>=44&&a.width===b.width&&a.height===b.height&&a.top===b.top&&a.right<b.left&&
     getComputedStyle(root.querySelector('.character')).touchAction==='pan-y pinch-zoom'&&!$('cancelKitchen')
   }))
  }
  await p.evaluate(()=>{s.gold=2400;render()})
  await tap('#storefront nav button:nth-child(3)')
  const checkResident=async()=>assert.ok(await p.evaluate(()=>{
   const room=$('roomScene').getBoundingClientRect()
   const ham=document.querySelector('#roomScene .resident').getBoundingClientRect()
   const pet=document.querySelector('#roomScene .pet').getBoundingClientRect()
   return ham.width>room.width*.37&&ham.top>=room.top&&ham.bottom<=room.top+room.height*.8&&
    ham.bottom>room.top+room.height*.65&&Math.abs(pet.bottom-ham.bottom)<16
  }))
  await checkResident()
  await tap('#roomScene .pet')
  await p.waitForTimeout(260)
  await checkResident()
  p.on('dialog',d=>d.accept())
  await tap('#roomUp')
  await tap('#roomItems button:nth-child(4)')
  await tap('#roomUp')
  assert.deepEqual(await p.evaluate(()=>[s.gold,s.home.level,s.home.items[2],localStorage.getItem(KEY)]),[0,3,3,null])
  await p.reload()
  assert(await p.locator('#frontDoor').isVisible())
  await tap('#trial')
  assert(await p.locator('#tutorialModal').isHidden())
  await checkHome(p)
  assert.equal(await p.evaluate(()=>s.home.level),1)
  await p.evaluate(()=>{
   for(const [type,x] of [['touchstart',300],['touchend',80]]){
    const ev=new Event(type,{bubbles:true})
    ev.changedTouches=[{clientX:x,clientY:240}]
    ev.touches=type==='touchend'?[]:ev.changedTouches
    $('storefront').dispatchEvent(ev)
   }
  })
  assert.equal(await p.evaluate(()=>$('pagePick').value),'collect:6')
  await tap('#forwardDot')
  await checkHome(p)
  assert.equal(await p.locator('#dock button').count(),4)
  for(let i=1;i<=4;i++){
   if(await p.isVisible('#storefront .menu'))await p.tap('#storefront nav button:nth-child('+i+')')
   else await tap('#dock button:nth-child('+i+')')
   {
    assert(await p.evaluate(j=>$('beads').children.length===4&&$('beads').children[j].ariaCurrent==='page',i-1))
    await tap(i===1?'#storefront .menu':'#pageBar .routeMenu')
    const group=p.locator('#menuDrawer details[open]')
    await group.locator('button').nth(1).tap()
    if(await p.locator('#beads button').count()>2){
     await tap('#forwardDot')
     await tap('#backDot')
    }
   }
   assert(await p.evaluate(()=>{
    const dots=[...$('beads').children],box=$('pagePick')
    return dots.length===box.length&&box.selectedIndex===1&&dots[1].ariaCurrent==='page'&&
     dots.filter(b=>b.ariaCurrent==='page').length===1&&$('pager').getBoundingClientRect().right<=innerWidth
   }))
   await tap('#beads button:first-child')
   assert.equal(await p.evaluate(()=>$('pagePick').selectedIndex),0)
  }
  console.log('guest isolation, room expansion and swipe passed')
  await p.reload()
  await tap('#trial');await tap('#storefront .menu');await tap('.menuGuide')
  await tap('#tutorialNext')
  await tap('#storefront .spot-oven');await tap('.stationQuick')
  await p.waitForFunction(()=>s.lesson===1)
  await tap('#lessonSkip')
  assert.deepEqual(await p.evaluate(()=>[s.gold,s.sold,total()]),[22,1,0])
  await tap(await p.isVisible('#storefront .menu')?'#storefront .menu':'#pageBar .routeMenu')
  await tap('.menuGuide')
  await tap('#tutorialNext')
  await tap('.startGuestBake')
  assert.equal(await p.evaluate(()=>kneadGoal()+shapeGoal()+2),6)
  const viewport=p.viewportSize()
  await p.setViewportSize({width:393,height:696})
  for(let n=0;n<10&&await p.evaluate(()=>s.kitchenStage===0);n++)await tap('.guided')
  assert.equal(await p.evaluate(()=>s.kitchenStage),1)
  assert.ok(await p.evaluate(()=>$('workPhoto').getBoundingClientRect().height>220&&
   $('specialBakeButton').hidden&&$('workArt').getBoundingClientRect().bottom<$('lesson').getBoundingClientRect().top))
  await p.setViewportSize(viewport)
  for(let i=0;i<20&&await p.evaluate(()=>s.kitchenStage<3);i++){
    assert(await p.isVisible('.guided'))
    await require('./gesture-test.cjs').work(p)
  }
  await p.waitForFunction(()=>s.kitchenStage===4)
  await tap('#finishChoices .guided')
  // Baking school shows its lesson celebration instead of the regular receipt.
  await tap('[data-mode="parcel"] .wrapAction')
  assert.deepEqual(await p.evaluate(()=>[s.lesson,s.orders]),[1,0])
  await tap('[data-mode="give"] .wrapAction')
  await p.waitForSelector('#serviceFloor',{state:'detached'})
  await p.waitForSelector('#celebrateClose')
  assert.deepEqual(await p.evaluate(()=>[s.lesson,s.orders]),[2,1])
  const orderGold=await p.evaluate(()=>s.gold)
  await tap('#celebrateClose')
  await p.setViewportSize({width:393,height:696})
  if(await p.evaluate(()=>tab!=='attic'))await tap('.guided')
  await p.waitForSelector('#roomItems .guided')
  await checkResident()
  await p.setViewportSize(viewport)
  for(let i=0;i<12&&await p.evaluate(()=>s.lesson<5);i++)await tap('.guided')
  assert.deepEqual(await p.evaluate(()=>[s.lesson,s.gold,s.orders]),[5,orderGold+170,1])
  assert.deepEqual(await p.evaluate(()=>[tab,$('nextSteps').hidden,!$('nextHire').hidden&&$('nextHire').textContent.includes('20')]),['bakery',false,true])
  await p.evaluate(()=>$('nextDelivery').click())
  await p.waitForSelector('.startGuestBake')
  assert.equal(await p.evaluate(()=>counterHall.canReturn()),true)
  await tap('.hallBack')
  await p.evaluate(()=>{s.lesson=0;openTutorial()})
  await tap('#tutorialNext')
  await tap('#storefront .spot-oven');await tap('.stationQuick')
  await p.waitForFunction(()=>s.lesson===1)
  assert.equal(await p.evaluate(()=>s.gold),orderGold+172)
  await tap('#lessonSkip')
  console.log('guided taps, resume, completion and reward replay guard passed')
  await p.reload()
  await tap('#trial')
  assert(await p.locator('#tutorialModal').isHidden())
  for(const [width,height] of [[320,568],[393,696],[390,844]]){
   await p.setViewportSize({width,height})
   for(const [id,k,sel] of [['bakery',3,'#renovationButton'],['contest',0,'#cupRoute']]){
    await p.evaluate(([id,k])=>home.navigate(id,k),[id,k])
    await p.waitForTimeout(150)
    assert(await p.evaluate(sel=>{
     const el=document.querySelector(sel),r=el.getBoundingClientRect()
     return r.bottom<=$('dock').getBoundingClientRect().top&&document.elementFromPoint(r.x+10,r.y+10)?.closest('button')===el
    },sel),width+' '+sel)
   }
  }
  assert.equal(await p.evaluate(()=>new Set([0,1,2].map(k=>bakerPath.dish(order(k)))).size),3)
  await checkOrderLayouts(p)
  await tap('#storefront nav button:nth-child(3)')
  assert(!await p.isVisible('#attic .villageLinks'))
  await tap('#dock button:first-child')
  await checkHome(p)
  await tap('#storefront .spot-trophy')
  await tap('#cupRoute')
  assert.equal(await p.evaluate(()=>!!activeSignature()),true)
  await p.reload()
  await tap('#trial')
  assert(await p.locator('#tutorialModal').isHidden())
  await p.evaluate(()=>{s.workers=10;s.gold=1234567;render()})
  for(const id of ['bakery','orders','collect','contest','gallery','interior','finance','empire']){
   await p.evaluate(id=>{if(id==='orders'){renderOrders();return}home.navigate(id)},id)
   await p.waitForTimeout(200)
   const counts=await p.evaluate(id=>{
    const images=[...$(id).querySelectorAll('img')]
    for(let j=0;j<5;j++){gold(20);render()}
    return [images.length,images.filter(i=>!i.isConnected).length]
   },id)
   console.log(id,counts)
   assert(counts[0]>0&&counts[1]===0,id+' replaced artwork')
  }
  await tap('#dock button:first-child')
  await require('./gesture-test.cjs').guestBake(p)
  const flour=await p.locator('#ingredientButtons img').first().elementHandle()
  assert(await p.evaluate(()=>{
   const previous=s
   try{
    const old=JSON.parse(JSON.stringify(s))
    delete old.mixHistory
    old.mix[0]=1
    old.mix[1]=1
    s=normalize(old)
    return undoIngredient()&&s.mix[0]===1&&s.mix[1]===0&&!undoIngredient()
   }finally{s=previous}
  }))
  for(const i of [1,2,5])await tap('#ingredientButtons button:nth-child('+i+')')
  await tap('#undoMix')
  assert.deepEqual(await p.evaluate(()=>s.mix.slice(0,5)),[1,1,0,0,0])
  await tap('#undoMix')
  assert.deepEqual(await p.evaluate(()=>s.mix.slice(0,5)),[1,0,0,0,0])
  await tap('#clearMix')
  assert(await p.locator('#undoMix').isDisabled())
  for(const i of [1,1,3,4])await tap('#ingredientButtons button:nth-child('+i+')')
  assert(await flour.evaluate(el=>el.isConnected&&el.naturalWidth>0))
  for(let i=0;i<20&&await p.evaluate(()=>s.kitchenStage<3);i++)await require('./gesture-test.cjs').work(p)
  await p.waitForFunction(()=>s.kitchenStage===4)
  await tap('#finishChoices button:nth-child('+await p.evaluate(()=>festival.target()+1)+')')
  await require('./gesture-test.cjs').handOver(p)
  assert(await p.evaluate(()=>s.kitchenStage===5&&s.orders===1))
  await checkP2(p)
  await checkP3(p)
  await checkP4(p)
  await checkP2Controls(p)
  await checkP3Controls(p)
  await checkP4Controls(p)
  await checkP5(p)
  await checkFonts(p)
  assert.deepEqual(errors,[])
  console.log('WebKit stable artwork and touch order passed')
 }finally{await browser.close()}
}
async function checkP2(p){
 const summary=await p.evaluate(()=>{
  const original=s,check=(ok,msg)=>{if(!ok)throw Error(msg)}
  const roundtrip=()=>normalize(JSON.parse(JSON.stringify(s)))
  try{
   const now=Date.now(),kinds=new Set(),catalog=new Set()
   for(let id=0;id<40;id++){
    s=fresh();s.ovenLevel=10;s.orderIds[0]=id;newOrder(0)
    const o=order(0),c=bakerPath.customer(o.type)
    kinds.add(o.type)
    check(o.state==='WAITING'&&o.remain===0,'customer waiting')
    check(id<3||c.bread.includes(o.i),'preferences')
    check(acceptOrder(0,id,now,true)&&s.orderDue[0]===now+c.seconds*1000,'customer deadline')
    s=roundtrip()
    check(s.orderKind[0]===o.type&&order(0,now).reward===o.reward,'customer save')
    s.stock[o.i]=o.qty
    const expected=bakerPath.quote(order(0,now))
    check(deliverOrder(0,false,now)&&s.gold===expected&&!deliverOrder(0,false,now),'stock quote')
   }
   check(kinds.size===7,'guest types')
   const legacy=fresh()
   delete legacy.orderKind;delete legacy.fest.batch
   legacy.orderIds[0]=11;legacy.orderRecipe[0]=0;legacy.orderQty[0]=4
   legacy.orderState[0]='ACCEPTED';legacy.orderDue[0]=now+42000;legacy.acceptedAt[0]=now-48000
   s=normalize(legacy)
   check(order(0,now).type===0&&order(0,now).remain===42000&&s.fest.batch.beats===0,'old guest mapping')
   function run(timed,finish,heat,secret=false){
    s=fresh()
    if(secret)s.path.mastery[0]=1
    check(initKitchen(0),'new bake')
    if(secret)check(festival.toggleSecret(),'secret on')
    s.mix=kitchenNeeds()
    const start=now-12000
    check(kitchenAction(start),'mix')
    kitchenAction(start+(timed?600:10));kitchenAction(start+(timed?650:20))
    check(s.fest.batch.beats===Number(timed),'beat counts once')
    s=roundtrip()
    while(s.kitchenStage===1)kitchenAction(start+(timed?2000:30))
    check(s.fest.batch.beats===(timed?2:0),'rhythm after restore')
    for(let n=0;n<shapeGoal();n++)kitchenAction(start+3000)
    s=roundtrip()
    check(kitchenAction(start+(timed?5100:3010))&&s.fest.batch.proof===timed,'proof')
    const {end,start:oven,qty}=s.job
    if(heat)check(festival.controlHeat(oven+(end-oven)*.75)&&s.fest.batch.temp===195,'degrees')
    completeBatch()
    s=roundtrip()
    const pick=finish?festival.target():'plain'
    check(finishWork(end+100,pick)&&!finishWork(end+100,pick),'finish once')
    const count=s.stock[0],grade=s.fest.batch.grade
    check(count===qty+(timed?2:0)+(finish?2:0)+(heat?1:0)+(finish&&secret?2:0),'yield')
    check(s.path.bond[0]===1&&s.fest.batch.found===(!secret&&finish&&heat),'bond and unlock')
    s=roundtrip()
    check(s.stock[0]===count&&s.fest.batch.grade===grade&&!finishWork(end+101,pick),'no replay')
    return [grade,count]
   }
   const outcomes=[run(false,false,false),run(true,false,false),run(false,true,true),run(true,true,true,true)]
   check(outcomes.map(v=>v[0]).join()==='0,1,2,2','quality')
   check(s.path.mastery[0]===2&&$('celebrate').dataset.effect==='perfect','perfect effect')
   for(let i=0;i<10;i++){
    s=fresh();s.ovenLevel=10;initKitchen(i)
    check(!festival.toggleSecret(),'locked secret')
    bakerPath.baked(true,i)
    check(festival.toggleSecret(),'secret unlock')
    s=roundtrip()
    const need=kitchenNeeds(),flavor=bakerPath.variant(i)[0]
    check(need[flavor]===RECIPE_NEEDS[i][flavor]+1,'secret ingredient')
    catalog.add(bakerPath.secretName(i))
    s.mix=need;check(!festival.toggleSecret(),'no mid-mix switch')
   }
   check(catalog.size===10,'ten different recipes')
   s=fresh();newOrder(0);acceptOrder(0,0);initKitchen(0,0)
   s.kitchenStage=4;s.kitchenReadyAt=now;s.kitchenQty=3
   s.fest.heat=2;s.fest.batch.beats=2;s.fest.batch.proof=true
   const quoted=bakerPath.quote(order(0,now),true,true)
   check(finishWork(now,festival.target())&&s.gold===quoted&&s.stock[0]===5,'handmade quote')
   check(s.path.mastery[0]===1&&s.fest.chain===1&&s.orders===1&&!finishWork(now,0),'single mastery')
   return {customers:kinds.size,recipes:catalog.size,outcomes,quoted}
  }finally{s=original;$('celebrate').hidden=true;render.prev='';render()}
 })
 console.log('P2 passed',JSON.stringify(summary))
}
async function checkP2Controls(p){
 const original=p.viewportSize()
 for(const language of ['ko','en','ru']){
  await p.evaluate(l=>{
   $('language').value=l;$('language').onchange()
   s=fresh();s.tutorialSeen=true;s.ovenLevel=10;s.orders=5
   s.path.mastery[4]=1;s.discovered[4]=true
   home.navigate('collect',1)
  },language)
  await p.tap('#breadAlbum button:nth-child(5)')
  assert(await p.evaluate(()=>s.fest.batch.secret&&s.kitchenRecipe===4&&tab==='orders'))
  await p.tap('#secretMix')
  assert(await p.evaluate(()=>!s.fest.batch.secret))
  for(const [width,height] of [[320,568],[375,667],[390,844],[393,852],[430,932],[1920,1080]]){
   await p.setViewportSize({width,height})
   for(const phase of ['knead','rise','oven','finish']){
    await p.evaluate(phase=>{
     s=fresh();s.tutorialSeen=true;s.orders=5;s.ovenLevel=10
     s.orderIds[0]=11;ensureOrders();acceptOrder(0,11);initKitchen(s.orderRecipe[0],0)
     s.mix=kitchenNeeds();kitchenAction()
     if(phase!=='knead'){
      s.kitchenStage=2;s.kitchenHits=shapeGoal();s.fest.batch.rise=Date.now()
      if(phase!=='rise'){
       startSpecialBake()
       if(phase==='finish'){s.job.end=Date.now();completeBatch()}
      }
     }
     home.navigate('orders',1);render()
    },phase)
    await p.waitForTimeout(45)
    const issue=await p.evaluate(phase=>{
     if(phase==='knead'){
      const box=$('workArt').getBoundingClientRect()
      if(!$('specialBakeButton').hidden||box.width<140||box.height<140||box.bottom>innerHeight||!$('workArt').contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)))return 'kneading surface'
     }
     const btns=phase==='knead'?'#workArt':phase==='oven'?'#heatControl':phase==='finish'?'#finishChoices button':'#specialBakeButton'
     if(document.documentElement.scrollWidth>innerWidth+1)return 'width'
     for(const btn of document.querySelectorAll(btns)){
      const r=btn.getBoundingClientRect()
      const edge=$('bottomBar').offsetHeight?$('bottomBar').getBoundingClientRect().top:innerHeight
      if(r.height<44||r.bottom>edge||!btn.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))return btn.id||btn.textContent
     }
     return null
    },phase)
    assert.equal(issue,null,language+' '+width+' '+phase+' '+issue)
   }
  }
  if(await p.evaluate(()=>donutGlaze.pending()))await require('./gesture-test.cjs').glaze(p)
  if(await p.evaluate(()=>cakeStudio.pending()))await require('./gesture-test.cjs').decorateCake(p)
  await p.tap('#plainFinish')
  assert(await p.evaluate(()=>s.kitchenStage===5&&s.fest.batch.grade===0))
 }
 await p.setViewportSize(original)
 console.log('P2 touch controls passed: 72 layouts')
}
async function checkP3(p){
 const result=await p.evaluate(()=>{
  const previous=s,now=Date.now(),ids=FRIENDS.map((_,i)=>i)
  const reload=()=>normalize(JSON.parse(JSON.stringify(s)))
  let checks=0
  const verify=(ok,label)=>{if(!ok)throw Error('P3 '+label);checks++}
  function roster(id,xp=550){
   s=fresh();s.skin=id;s.unlockedSkins=ids.slice()
   for(const i of ids){growth.recruit(i);s.crew[i].xp=xp}
  }
  try{
   verify(ids.length===16&&growth.bakers.length===16,'roster size')
   for(let l=0;l<3;l++)for(const field of [0,1,3,4]){
    const labels=growth.bakers.map(row=>row[field][l])
    verify(labels.every(Boolean)&&new Set(labels).size===16,'unique names, traits, titles, outfits '+l+'/'+field)
   }
   s=fresh();delete s.crew;s.gold=4000;s.unlockedSkins.push(5);s.path.bond[5]=30;s.skin=5
   s=reload()
   verify(s.gold===4000&&s.crew[5].xp===180&&growth.level(5)===6&&s.crew[0].xp===0,'legacy bond credit')
   s.crew[5].coat=false;s.crew[5].title=true;s.crew[14]={xp:550}
   s=reload()
   verify(s.crew[5].xp===180&&!growth.wearing(5)&&growth.named(5)&&!s.crew[14],'isolation and no migration replay')
   const messages=[0,10,20,30].map(n=>{s.path.bond[5]=n;return growth.message(5)})
   verify(new Set(messages).size===4,'bond speech')
   roster(0,0)
   for(const id of ids)s.path.bond[id]=30
   verify(new Set(ids.map(id=>growth.message(id))).size===16,'personal best-friend lines')
   for(const id of ids){
    const i=growth.favorite(id)
    verify(RECIPES[i]&&growth.award(id,i,true)===8&&growth.level(id)===2&&growth.tier(id)===1,'favourite '+id)
    verify(growth.award(id,(i+1)%10,true)===6&&growth.award(id,i,false)===2,'regular XP '+id)
    s.crew[id].xp=90
    verify(growth.tier(id)===2&&growth.level(id)===5,'second tier '+id)
    s.crew[id].xp=549
    verify(growth.award(id,i,true,true)===1&&growth.award(id,i,false)===0&&growth.level(id)===10,'cap '+id)
   }
   for(const id of ids){
    roster(id)
    s.orders=1;s.stock[0]=100
    verify(growth.sale()===(id===3?232:id===8?214:200)&&saleValue()===200,'sales '+id)
    verify(startBake(now)&&s.job.end-now===(id===0?1440:1600)&&s.energy===(id===1?93:90),'basic '+id)
    s.job=null;s.energy=100
    newOrder(0);acceptOrder(0,0,now,true)
    verify(s.orderDue[0]-now===bakerPath.customer(0).seconds*1000+(id===9?15000:0),'deadline '+id)
    initKitchen(4)
    const need=kitchenNeeds()
    verify(need[7]===(id===4?0:1)&&need[0]===(id===6?1:2)&&RECIPE_NEEDS[4][7]===1,'ingredients '+id)
    initKitchen(0)
    s.skin=(id+1)%16
    verify(kneadGoal()===(id===11?4:6)&&shapeGoal()===(id===15?2:4)&&festival.windowMs()===(id===2?2650:2200),'timing '+id)
    s.kitchenStage=2;s.kitchenHits=shapeGoal();s.fest.batch.rise=now-2640
    verify(startSpecialBake(now)&&s.fest.batch.proof===(id===7),'proof '+id)
    verify(s.job.end-now===(id===5?2816:3200)&&s.job.qty===(id===13?6:3)&&s.energy===(id===10?89:86),'oven '+id)
    verify(festival.controlHeat(now+(s.job.end-now)*.61)&&s.fest.heat===(id===12?2:1),'heat '+id)
   }
   const vipCounts=[0,8,90,300].map(xp=>{
    roster(14,xp)
    let count=0
    for(let id=20;id<40;id++){s.orderIds[0]=id;newOrder(0);if(order(0).type===2)count++}
    return count
   })
   verify(vipCounts.join()==='4,5,6,7','VIP progression')
   s.orderIds[0]=10;newOrder(0);acceptOrder(0,10,now);s.skin=0;s=reload()
   verify(order(0).type===2&&bakerPath.tip(0,now+1000)===44,'retained VIP')
   roster(0,0);startBake(now);s.skin=5;s=reload()
   completeBatch();completeBatch()
   verify(s.crew[0].xp===2&&!s.crew[5].xp&&!s.path.bond[0],'basic owner once')
   verify(s.sold===1&&s.daily.sell===1&&s.stock[0]===0,'resumed tap batch sold once')
   roster(0,0);s.path.bond[0]=9;s.path.bond[5]=30
   newOrder(0);acceptOrder(0,0,now,true);initKitchen(0,0)
   s.skin=5;s=reload()
   s.kitchenStage=4;s.kitchenQty=3;s.kitchenReadyAt=now;s.fest.heat=2
   const quote=bakerPath.quote(order(0,now),true,true)
   verify(growth.worker()===0&&bakerPath.premium(order(0,now))===0,'original baker premium')
   verify(finishWork(now,festival.target())&&s.gold===quote&&s.fest.batch.earnedXP===11,'pay before growth')
   s=reload()
   verify(!finishWork(now,0)&&s.gold===quote&&s.path.bond[0]===10&&s.path.bond[5]===30&&s.path.mastery[0]===1,'single credit')
   verify(s.crew[0].xp===11&&s.crew[5].xp===0&&festival.quality().includes('+11 XP'),'saved result')
   roster(6,7);initKitchen(0);s.mix=kitchenNeeds()
   growth.award(6,0,false);s=reload()
   verify(growth.level(6)===2&&s.mix[0]===2&&kitchenNeeds()[0]===2&&kitchenAction(now),'no mid-recipe level change')
   initKitchen(0);s=reload()
   verify(kitchenNeeds()[0]===1,'next recipe gets reduction')
   s.path.bond[6]=30;s.mix=RECIPE_NEEDS[0].slice()
   delete s.crew;delete s.fest.batch.skill;delete s.fest.batch.baker
   s=reload()
   verify(growth.level(6)===6&&kitchenAction(now),'unchanged legacy ingredients')
   roster(4);s.path.mastery[0]=1;initKitchen(0)
   s.activeOrder=0;s.path.flavor=7
   verify(kitchenNeeds()[7]===1,'preserve the extra order flavour')
   roster(13);s.tools[0]=100;s.workers=100;initKitchen(0)
   verify(specialYield()===155,'yield cap')
   return {checks,vipCounts,quote}
  }finally{s=previous;friendAlbum.dismiss();$('celebrate').hidden=true;render.prev='';render()}
 })
 console.log('P3 progression passed',JSON.stringify(result))
}
async function checkFonts(p){
 const issues=await p.evaluate(async()=>{
  const faces=await document.fonts.load('600 16px BakeryText','햄찌 Bakery Пекарня 1,234')
  const fallback=await document.fonts.load('600 16px BakeryNames','힣')
  if(!fallback.length||fallback.some(f=>f.status!=='loaded'))return ['nickname fallback missing']
  if(!faces.length||faces.some(f=>f.status!=='loaded'))return ['font not loaded']
  return [...document.querySelectorAll('body,button,select,input,textarea,dialog,h1,h2,small,svg text')]
   .filter(el=>!getComputedStyle(el).fontFamily.replace(/\s/g,'').startsWith('BakeryText,BakeryNames'))
   .map(el=>el.id||el.tagName).slice(0,10)
 })
 assert.deepEqual(issues,[])
 console.log('Bundled Pretendard and interface font inheritance passed')
}
async function checkP5(p){
 const original=p.viewportSize()
 await p.evaluate(async()=>{
  const before=s
  try{
   s=fresh()
   const stages=['idle','pin','mantle','honor','master']
   for(let id=0;id<16;id++){
    if(id)growth.recruit(id)
    const prefix='hamsters/'+id+'/'
    for(const [i,xp] of [0,8,24,90,300].entries()){
     Object.assign(s.crew[id],{xp,coat:true})
     const stage=stages[i]
     const img=regalia.portrait(id)
     img.loading='eager'
     await img.decode()
     if(!img.src.endsWith('/'+prefix+stage+'.webp')||img.naturalWidth<512)throw Error(prefix+stage)
    }
    s.crew[id].coat=false
    if(regalia.src(id)!==PORTRAITS[id])throw Error('unequip '+id)
   }
  }finally{s=before}
 })
 for(const language of ['ko','en','ru']){
  await p.evaluate(l=>{
   $('language').value=l;$('language').onchange()
   home.navigate('collect',4)
  },language)
  for(const [width,height] of [[320,568],[390,844],[1920,1080]]){
   await p.setViewportSize({width,height})
   assert(await p.evaluate(async()=>{
    // WebKit selects the lazy image source on the first layout after scrolling.
    await new Promise(requestAnimationFrame)
    const book=$('guestAlbum'),pics=[...book.querySelectorAll('img')]
    for(const img of pics){
     img.scrollIntoView({block:'center'})
     if(!img.complete||!img.currentSrc)await new Promise(requestAnimationFrame)
     await img.decode()
     if(!img.isConnected)throw Error('Guest portrait detached during decode')
    }
    return book.lang===lang&&book.children.length===11&&book.clientWidth>0&&book.scrollWidth<=book.clientWidth+1&&
     pics.length===11&&pics.every(img=>img.naturalWidth===512&&img.loading==='lazy')&&
     [...book.children].every((card,i)=>{
      const label=card.querySelector('strong').textContent,img=card.querySelector('img')
      if(i<7)return label===(i===0||i===3?counter.displayName(i):bakerPath.customer(i).title[li()])&&
       img.src.endsWith('/assets/v50/customers/'+i+'.webp')
      const id=counter.neighborStart+i-7,n=counter.neighbor(id)
      return label===n.name+' · '+n.trait&&img.src.endsWith('/assets/guests/'+id+'-hello.webp')
     })
   }))
  }
 }
 await p.setViewportSize(original)
 console.log('P5 wardrobe 80 states and guest book 9 layouts passed')
}
async function checkP3Controls(p){
 const original=p.viewportSize()
 for(const language of ['ko','en','ru']){
  await p.evaluate(l=>{
   $('language').value=l;$('language').onchange()
   s=fresh();s.tutorialSeen=true;s.crew[0].xp=550
   home.navigate('collect',0);render()
  },language)
  if(await p.isVisible('.firstBaker .quiet'))await p.tap('.firstBaker .quiet')
  const inspect=id=>p.tap('.friendCard[data-id="'+id+'"] .friendBio')
  for(const [width,height] of [[320,568],[375,667],[390,844],[393,852],[430,932],[1920,1080]]){
   await p.setViewportSize({width,height})
   for(const id of [0,14]){
    await inspect(id)
    const issue=await p.evaluate(id=>{
     const panel=$('friendProfile'),box=panel.getBoundingClientRect()
     if(!panel.open||box.top<0||box.bottom>innerHeight+1||panel.scrollWidth>panel.clientWidth+1||document.documentElement.scrollWidth>innerWidth+1)return 'overflow'
     if($('bakerName').textContent!==growth.nickname(id)||!panel.textContent.includes(growth.appeal(id)))return 'details'
     if(!panel.querySelector('.buy').disabled||!!s.crew[id]===(id===14))return 'eligibility'
     for(const b of panel.querySelectorAll('button'))if(b.getBoundingClientRect().height<44||b.scrollWidth>b.clientWidth+1)return b.textContent
     return ''
    },id)
    assert.equal(issue,'',language+' '+width+' #'+id+' '+issue)
    if(width===390){
     if(id===14){
      await p.tap('.tryOn')
      assert(await p.evaluate(()=>document.querySelector('.bioPic img').src.endsWith('/14/master.webp')&&document.querySelectorAll('.bioPic img').length===1&&!s.crew[14]))
     }else{
      const controls=p.locator('.bioBody .quiet')
      await p.tap('.tryOn')
      assert(await p.evaluate(()=>growth.wearing(0)&&document.querySelector('.bioPic img').src.endsWith('/0/idle.webp')))
      await p.tap('.tryOn')
      await controls.first().tap()
      assert(await p.evaluate(()=>!growth.wearing(0)&&document.querySelector('.bioPic img').src.endsWith('/0/idle.webp')))
      await controls.first().tap();await controls.nth(1).tap()
      assert(await p.evaluate(()=>growth.wearing(0)&&growth.named(0)))
     }
    }
    await p.tap('.bioClose')
   }
  }
  await p.tap('#dock button:first-child')
  await checkHome(p)
  await p.waitForFunction(()=>$('heroPortrait').getAttribute('href').endsWith('/0/master.webp')&&$('wornTitle').textContent===growth.title(0))
  await p.tap('#storefront nav button:nth-child(3)')
  await p.waitForFunction(()=>document.querySelector('#roomScene .resident')?.src.endsWith('/0/master.webp'))
  await p.tap('#roomScene .pet')
  assert(await p.evaluate(()=>document.querySelector('.petNote').textContent===growth.message(0)&&
   document.querySelector('.resident').src.endsWith('/0/celebrate.webp')))
  await p.waitForFunction(()=>document.querySelector('.resident').src.endsWith('/0/master.webp'))
 }
 await p.setViewportSize(original)
 await p.evaluate(()=>{
  s=fresh();s.tutorialSeen=true;s.crew[0].xp=6
  home.navigate('bakery');render()
 })
 await checkHome(p)
 await p.tap('#storefront .spot-oven');await p.tap('.stationQuick')
 await p.waitForFunction(()=>s.crew[0].xp===8&&$('bake').dataset.phase==='idle')
 await p.waitForFunction(()=>growth.level(0)===2&&$('heroPortrait').getAttribute('href').endsWith('/0/pin.webp'))
 await p.evaluate(()=>{
  s.unlockedSkins.push(3);growth.recruit(3);s.skin=3;s.crew[3].xp=300
  s.stock[0]=100;render()
 })
 await p.tap('#storefront .spot-shelf');await p.tap('.stationSell')
 assert(await p.isDisabled('.stationSell')&&await p.isDisabled('#sell'))
 await p.tap('.stationClose')
 await p.evaluate(()=>$('sell').click())
 assert(await p.evaluate(()=>s.gold===234&&s.sold===101&&total()===0))
 console.log('P3 owned and locked profiles passed: 36 layouts')
}
async function checkP4(p){
 const result=await p.evaluate(()=>{
  const prior=s,uid=scopeUid,ledger=new Map(home.ledger),clock=Date
  const ms=86400000,start=clock.UTC(2026,0,5,12)
  let now=start,checks=0
  window.Date=class extends clock{
   constructor(...args){super(...(args.length?args:[now]))}
   static now(){return now}
  }
  const check=(ok,label)=>{if(!ok)throw Error('P4 '+label);checks++}
  const copy=()=>JSON.parse(JSON.stringify(s)),reload=()=>{s=normalize(copy())}
  try{
   scopeUid=null;home.ledger.clear()
   s=fresh()
   const old=copy()
   delete old.journal
   old.daily={date:day(),bake:27,sell:20,order:2,claimed:['sell']}
   old.streak=6;old.checkDate=day(new Date(now-ms));old.gold=456
   old.v4.week.orders=9
   s=normalize(old);reload()
   check(s.journal.stamps===6&&s.daily.bake===27&&s.daily.legacy&&s.v4.week.orders===9&&s.gold===456,'legacy counters')
   check(journal.claim('order')&&!journal.claim('sell')&&!journal.claim('bake'),'legacy tasks')
   check(festival.checkIn(new Date(),0)&&s.fest.tickets===1&&s.journal.stamps===7,'seven + stamps')
   s=normalize(old)
   check(!festival.checkIn(new Date(),0)&&!journal.claim('order'),'backup cannot replay')
   home.ledger.clear();s=fresh()
   const choices=new Set(),rotations=new Set()
   for(let n=1;n<=30;n++){
    if(n>1)now+=n===8?2*ms:ms
    s.ovenLevel=10;dailyRoll();rollWeek()
    const before=s.gold
    check(festival.checkIn(new Date(),0)&&!festival.checkIn(new Date(),0),'check-in '+n)
    check(s.journal.stamps===n&&s.gold-before===s.v4.lastCheckGold+10+(n===30?500:0),'stamp amount '+n)
    if(n===8)check(s.streak===1&&s.journal.stamps===8,'missed day')
    renderDaily()
    rotations.add([...document.querySelectorAll('#missions strong')].map(x=>x.textContent).join('|'))
    choices.add(s.daily.pick)
    reload()
    check(s.journal.stamps===n&&!festival.checkIn(new Date(),0),'reload '+n)
   }
   check(choices.size===10&&rotations.size===4,'daily variations')
   check(s.streak===23&&s.fest.tickets===4,'voucher cadence')
   now+=ms;dailyRoll()
   check(festival.checkIn(new Date(),0)&&s.journal.stamps===31,'stamp rollover')
   home.ledger.clear();s=fresh();ensureOrders()
   const today=day()
   check(!journal.claim('pick')&&!journal.claim('special')&&!journal.claim('visit'),'no early rewards')
   check(acceptOrder(0,0)&&initKitchen(0,0),'accept matching recipe')
   s.kitchenStage=4;s.kitchenQty=4;s.kitchenReadyAt=now;s.fest.heat=2
   check(finishWork(now,festival.target())&&!finishWork(now,0),'finish once')
   check(s.daily.picked&&s.daily.match===1&&s.daily.craft===1&&s.v4.week.picks===1&&s.v4.week.perfect===1,'track one batch')
   reload()
   check(s.daily.invited&&order(0).type===6&&order(0).state==='WAITING'&&s.orderDue[0]===0,'festival saved')
   check(journal.claim('pick')&&!journal.claim('pick'),'daily pick once')
   check(acceptOrder(0,3)&&initKitchen(s.orderRecipe[0],0),'accept festival')
   s.kitchenStage=4;s.kitchenQty=20;s.kitchenReadyAt=now
   check(finishWork(now,'plain')&&s.daily.served&&s.v4.week.picks===1,'festival served')
   const backup=copy()
   check(journal.claim('visit')&&!journal.claim('visit'),'visit once')
   s=normalize(backup)
   check(!journal.claim('visit'),'old reward snapshot')
   s.daily.bake=s.daily.sell=s.daily.order=s.daily.craft=s.daily.match=50
   const goldBefore=s.gold
   for(const [k] of missions)check(journal.claim(k)&&!journal.claim(k),'daily once '+k)
   check(claimDailyAll()&&!claimDailyAll()&&s.gold-goldBefore===640,'total still 640')
   now+=ms;dailyRoll()
   check(!s.daily.picked&&!s.daily.invited&&!s.daily.served&&!s.daily.claimed.length&&!journal.claim('order',today),'midnight')
   s.daily.picked=true
   check(journal.invite(4,2)===2&&!s.daily.invited,'no VIP replacement')
   s.orderIds[0]=11;newOrder(0);acceptOrder(0,11);s.stock[s.orderRecipe[0]]=30
   check(deliverOrder(0,false)&&!s.daily.served&&!journal.claim('visit'),'no stock visitor bonus')
   const weekly=new Set()
   for(let i=0;i<4;i++){
    now+=ms*7;rollWeek();dailyRoll()
    check(!s.v4.week.special&&!s.v4.week.craft&&!journal.claim('special'),'weekly reset')
    s.v4.week.craft=20;s.v4.week.perfect=7;s.v4.week.orders=15;s.v4.week.picks=3
    renderDaily();weekly.add($('weeklySpecial').querySelector('strong').textContent)
    const amount=s.gold
    check(journal.claim('special')&&claimWeek()&&s.gold-amount===820,'weekly coexistence')
    reload()
    check(!journal.claim('special')&&!claimWeek(),'week replay')
   }
   check(weekly.size===4,'four weekly challenges')
   s=fresh();s.workers=1;s.lastUpdated=now-ms*3
   const prev=copy()
   check(advance(now)===0&&advance(now)===0,'no offline income')
   check(s.gold===0&&s.earned===0&&s.journal.report===null,'no idle receipts')
   reload()
   check(journal.claim('return')&&s.gold===400&&!journal.claim('return'),'one return payment')
   s=normalize(prev);advance(now)
   check(!journal.claim('return'),'stale return')
   s=fresh();s.workers=1;s.room=6
   now+=ms*3-1000;advance(now)
   check(!journal.claim('return')&&s.empire.expenses===0&&s.gold===0,'return boundary and no payroll')
   now+=ms*3;advance(now)
   check(journal.claim('return'),'second legitimate absence')
   s=fresh();s.room=5;newOrder(0)
   check(craftPay(order(0),false,false)===400&&craftPay(order(0),true,true)===2325,'skilled bridge')
   return {checks,recipes:choices.size,daily:rotations.size,weekly:weekly.size}
  }finally{
   window.Date=clock;s=prior;scopeUid=uid
   home.ledger.clear();for(const [k,v] of ledger)home.ledger.set(k,v)
   $('celebrate').hidden=true;render.prev='';renderV4.prev='';render()
  }
 })
 console.log('P4 retention passed',JSON.stringify(result))
}
async function checkP4Controls(p){
 const original=p.viewportSize()
 for(const language of ['ko','en','ru']){
  await p.evaluate(l=>{
   $('language').value=l;$('language').onchange()
   s=fresh();s.tutorialSeen=true;s.ovenLevel=10;s.daily.pick=9
   s.workers=2;s.lastUpdated=Date.now()-4*86400000;advance()
   home.navigate('bakery');render()
  },language)
  await p.tap('#storefront .spot-oven');await p.tap('.stationFriend')
  assert(await p.evaluate(()=>$('friendProfile').open&&$('bakerName').textContent===growth.nickname(5)))
  await p.tap('.bioClose')
  await p.tap('#dock button:first-child')
  assert(await p.evaluate(()=>{
   const root=$('storefront').shadowRoot
   return !$('notice')&&!root.querySelector('.points, img[src*="diamond"]')&&
    root.querySelector('.gold').offsetWidth>root.querySelector('header').offsetWidth/2
  }))
  await p.tap('#storefront .spot-oven');await p.tap('.stationGift')
  assert(await p.locator('#awaySummary .buy').isVisible())
  for(const [width,height] of [[320,568],[375,667],[390,844],[393,852],[430,932],[1920,1080]]){
   await p.setViewportSize({width,height})
   await p.evaluate(()=>{s=fresh();s.tutorialSeen=true;home.navigate('bakery');render()})
   await checkHome(p)
   const homeIssue=await p.evaluate(()=>{
    const root=$('storefront').shadowRoot,bottom=root.querySelector('nav').getBoundingClientRect().top
    for(const b of root.querySelectorAll('.spot,.welcomeStrip')){
     const box=b.getBoundingClientRect()
     if(box.height<44||box.right>innerWidth+1||b.scrollWidth>b.clientWidth+1||box.bottom>bottom+1)return b.className
    }
    return ''
   })
   assert.equal(homeIssue,'',language+' '+width+' home '+homeIssue)
   await p.evaluate(()=>{
    s.ovenLevel=10;s.daily.pick=9;s.workers=2;s.lastUpdated=Date.now()-4*86400000;advance()
    if(innerWidth===320){s.room=15;s.gold=28000000000}
    render();$('celebrate').hidden=true
   })
   for(const page of [1,0]){
    await p.evaluate(n=>{home.navigate('daily',n);$('stampBook').open=true},page)
    const issue=await p.evaluate(n=>{
     if(document.documentElement.scrollWidth>innerWidth+1)return 'viewport'
     if($('stampGrid').children.length!==30||$('v4Calendar').children.length!==7)return 'calendar'
     const panel=$('daily').children[n]
     if(panel.scrollWidth>panel.clientWidth+1)return 'panel'
     for(const b of panel.querySelectorAll('button,summary')){
      if(!b.offsetWidth)continue
      if(b.scrollWidth>b.clientWidth+1||b.getBoundingClientRect().height<44)return b.textContent
     }
     return ''
    },page)
    assert.equal(issue,'',language+' '+width+' page '+page+' '+issue)
   }
  }
  await p.setViewportSize(original)
  await p.tap('#stampCount')
  await p.tap('[data-mission=pick] button')
  assert(await p.evaluate(()=>tab==='orders'&&s.kitchenRecipe===9))
  await p.evaluate(()=>{s.mix[0]=1;home.navigate('daily',0)})
  await p.tap('[data-mission=pick] button')
  assert(await p.evaluate(()=>tab==='orders'&&s.mix[0]===1))
 }
 await p.tap('#leaveBench')
 assert(await p.isVisible('#storefront .character'))
 await p.tap('#storefront .spot-oven');await p.tap('.stationGift')
 await p.tap('#awaySummary .buy')
 assert(await p.evaluate(()=>!s.journal.returnAt&&!!s.journal.lastReturn))
 console.log('P4 touch passed: 18 home and 36 daily/weekly layouts')
}
async function checkOrderLayouts(p,sizes=[[320,568],[375,667],[390,844],[393,852],[430,932],[1920,1080]]){
 const previous=p.viewportSize(),locale=await p.evaluate(()=>lang)
 for(const language of ['ko','en','ru']){
  await p.evaluate(l=>{
   $('language').value=l;$('language').onchange();home.navigate('bakery');counterHall.enter(undefined,'talk')
  },language)
  for(const [width,height] of sizes){
   await p.setViewportSize({width,height})
   await p.waitForTimeout(70)
   const problems=await p.evaluate(l=>{
    renderOrders()
    const rows=[...$('orderList').children],issues=[]
    const strip=$('storefront').shadowRoot.querySelector('.welcomeStrip')
    if(!strip||Number(strip.dataset.slot)!==tastingMenu.front()[0])issues.push('mismatched guest')
    if(lang!==l||document.documentElement.scrollWidth>innerWidth+1)issues.push('viewport')
    if(rows.length!==1||s.orderIds.length!==3||Number(rows[0].dataset.slot)!==tastingMenu.front()[0])issues.push('queue')
    if(document.querySelector('.hallChoices').getBoundingClientRect().bottom>innerHeight+1)issues.push('counter overlap')
    renderOrders()
    if(!rows.every(el=>el.isConnected))issues.push('rebuild')
    for(const e of document.querySelectorAll('#serviceFloor button,#serviceFloor .guestBill,#orderList button,#orderList .guestRequest,#pager,#pageBar button,#dock button')){
     const r=e.getBoundingClientRect()
     if(!r.width)continue
     if(r.left<0||r.right>innerWidth+1||e.scrollWidth>e.clientWidth+1||e.matches('button')&&r.height<44)issues.push([e.id||e.className,r.width,r.height,e.scrollWidth])
    }
    return issues
   },language)
   assert.deepEqual(problems,[],language+' '+width+' '+JSON.stringify(problems))
  }
  await p.locator('.hallBack').click()
 }
 await p.setViewportSize(previous)
 await p.evaluate(l=>{$('language').value=l;$('language').onchange()},locale)
 console.log(sizes.length*3,'order layouts passed')
}
async function check(){
 if(process.argv.includes('--webkit'))return checkArtwork()
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const context=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:390,height:844}})
 const authPage=await context.newPage()
 await context.route('https://**',route=>route.abort())
 await authPage.route('https://www.gstatic.com/firebasejs/**',route=>{
  const url=route.request().url()
  const body=url.endsWith('firebase-app.js')?'export function initializeApp(){}':
   url.endsWith('firebase-auth.js')?`
    export function getAuth(){return {}}
    export function onAuthStateChanged(auth,cb){auth.notify=cb;cb(null)}
    export async function createUserWithEmailAndPassword(a,email){
     if(email.startsWith('fail'))throw {code:'auth/email-already-in-use'}
     const user={uid:email.startsWith('new')?'joined':email.startsWith('skip')?'skipped':'signup'}
     a.currentUser=user
     a.notify(user)
     await new Promise(r=>setTimeout(r,70))
     return {user}
    }
    export async function signInWithEmailAndPassword(a){a.notify({uid:'login'})}
    export async function signOut(a){a.notify(null)}
   `:`
    export function getFirestore(){return {}}
    export function doc(db,col,id){return col+'/'+id};export function collection(){};export function query(){}
    const docs=window.testDocs={}
    export function serverTimestamp(){return Date.now()}
    export async function runTransaction(db,callback){
     if(window.denySync)throw {code:'permission-denied'}
     return callback({get:getDoc,set:(k,v)=>docs[k]=v,delete:k=>delete docs[k]})
    }
    export function where(){};export async function getCountFromServer(){return {data:()=>({count:1})}}
    export function orderBy(){};export function limit(){}
    export async function getDocs(){return {docs:[]}}
    export async function getDoc(k){return {exists:()=>!!docs[k],data:()=>docs[k]}}
    export const getDocFromServer=getDoc
   `
  return route.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body})
 })
 authPage.setDefaultTimeout(6000)
 const base='http://127.0.0.1:'+server.address().port+'/'
 const pc=await browser.newPage({viewport:{width:1920,height:1080}})
 await pc.route('https://**',r=>r.abort())
 const pcErrors=[]
 pc.on('pageerror',e=>pcErrors.push(e.message))
 pc.on('console',m=>{if(m.type()==='error')pcErrors.push(m.text())})
 await pc.goto(base+'cache-fixture.html')
 await pc.evaluate(async()=>{await caches.open('hamster-bakery-shell-v5-release-25');await caches.open('hamster-bakery-shell-v6-cozy-24');await caches.open('hamster-bakery-shell-v6-cozy-25');await caches.open('hamster-bakery-shell-v6-cozy-26');await caches.open('hamster-bakery-shell-v6-cozy-27');await caches.open('hamster-bakery-shell-v6-cozy-28');await caches.open('hamster-bakery-shell-v6-cozy-29');await caches.open('hamster-bakery-shell-v6-cozy-30');await caches.open('hamster-bakery-shell-v6-cozy-31');await caches.open('hamster-bakery-shell-v6-cozy-32');await caches.open('hamster-bakery-shell-v6-cozy-33');await caches.open('hamster-bakery-shell-v6-cozy-34');await caches.open('hamster-bakery-shell-v6-cozy-35');await caches.open('hamster-bakery-shell-v6-cozy-36');await caches.open('hamster-bakery-shell-v6-cozy-37');await caches.open('hamster-bakery-shell-v6-cozy-38');await caches.open('hamster-bakery-shell-v6-cozy-39');await caches.open('hamster-bakery-shell-v6-cozy-40');await caches.open('hamster-bakery-shell-v6-cozy-41');await caches.open('hamster-bakery-shell-v6-cozy-42');await caches.open('hamster-bakery-shell-v6-cozy-43');await caches.open('hamster-bakery-shell-v6-cozy-44');await caches.open('hamster-bakery-shell-v6-cozy-45');await caches.open('hamster-bakery-shell-v6-cozy-46');await caches.open('hamster-bakery-shell-v6-cozy-47');await caches.open('hamster-bakery-shell-v6-cozy-48');await caches.open('hamster-bakery-shell-v6-cozy-49');await caches.open('hamster-bakery-shell-v6-cozy-50');await caches.open('hamster-bakery-shell-v6-cozy-51');await caches.open('hamster-bakery-shell-v6-cozy-55');await caches.open('hamster-bakery-shell-v6-cozy-56');await caches.open('hamster-bakery-shell-v6-cozy-57')})
 await pc.goto(base);await require('./tools/first-visit.cjs')(pc)
 if(await pc.isVisible('#installOffer'))await pc.click('#offerLater')
 await pc.waitForFunction(()=>!!navigator.serviceWorker.controller)
 assert.deepEqual(await pc.evaluate(async()=> (await caches.keys()).filter(k=>k.startsWith('hamster-bakery-shell-'))),['hamster-bakery-shell-v6-cozy-75'])
 assert(await pc.evaluate(async()=>{
  const path='assets/sound/characters/0-joy.mp3'
  const response=await fetch(path)
  return response.ok&&(await caches.match(path))?.ok
 }))
 await pc.click('#trial');assert(await pc.locator('#tutorialModal').isHidden())
 await checkOrderLayouts(pc,[[1920,1080]])
 await pc.click('#storefront .accept');await pc.click('.startGuestBake')
 assert.equal(await pc.evaluate(()=>s.orderState[0]),'ACCEPTED')
 assert.deepEqual(pcErrors,[])
 await pc.close()
 for(const mode of ['signup','login','signup']){
  await authPage.goto(base);await require('./tools/first-visit.cjs')(authPage)
  if(await authPage.isVisible('#installOffer'))await authPage.click('#offerLater')
  if(await authPage.locator('#welcome').isVisible()){
   await authPage.locator('#pickLanguage button[lang="ko"]').tap()
   await authPage.locator('#welcomeDone').tap()
  }
  await authPage.selectOption('#gateLanguage','ko');await authPage.locator(mode==='login'?'#loginTab':'#joinTab').tap()
  await authPage.fill('#gateMail','baker@example.invalid')
  await authPage.fill('#gatePass','sample123')
  await authPage.locator('#authenticate').tap()
  await authPage.waitForSelector('main')
  assert.equal(await authPage.evaluate(()=>scopeUid),mode)
  await authPage.evaluate(async()=>{
   await bakerySync.auto()
   const p='profiles/'+scopeUid,c='saves/'+scopeUid
   if(!/^플레이어 [0-9]+$/.test(testDocs[p]?.nick)||!JSON.parse(testDocs[c].payload).syncRev)throw Error('auto setup')
   $('socialNick').value='Cookie Baker'
   await bakerySync.run('rename')
   if(testDocs[p].nick!=='Cookie Baker')throw Error('rename')
   await bakerySync.run('hide')
   await bakerySync.auto()
   if(testDocs[p]||!JSON.parse(testDocs[c].payload).bakeryHidden)throw Error('privacy')
   await bakerySync.run('show')
   if(testDocs[p].nick!=='Cookie Baker')throw Error('republish')
   s.gold+=101
   await bakerySync.auto()
   if(JSON.parse(testDocs[c].payload).gold!==s.gold||testDocs[p].score!==makePublicProfile('test').score)throw Error('sync')
   if(JSON.parse(testDocs[c].payload).crew[0].xp!==s.crew[0].xp||'crew' in testDocs[p])throw Error('private growth save')
   const before=testDocs[c].payload
   testDocs[c].payload=JSON.stringify({...JSON.parse(before),syncRev:'other',gold:9999})
   await bakerySync.auto()
   if(JSON.parse(testDocs[c].payload).gold!==9999)throw Error('cloud conflict')
   const legacy=JSON.parse(before)
   delete legacy.syncRev
   testDocs[c]={payload:JSON.stringify(legacy),updatedAt:{seconds:12,nanoseconds:32}}
   const prompt=window.confirm
   try{window.confirm=()=>true;await bakerySync.run('restore')}finally{window.confirm=prompt}
   if(!JSON.parse(testDocs[c].payload).syncRev||s.syncRev.startsWith('legacy-'))throw Error('legacy restore')
   if(!localStorage.getItem(saveScope+'-before-cloud-restore'))throw Error('missing restore snapshot')
   window.denySync=true
   await bakerySync.auto()
   if(!$('syncNotice').textContent.includes('권한'))throw Error('permission notice')
   window.denySync=false
  })
  await context.setOffline(true)
  const rev=await authPage.evaluate(async()=>{await bakerySync.auto();return s.syncRev})
  await context.setOffline(false)
  await authPage.waitForFunction(old=>s.syncRev!==old,rev)
  if(mode==='signup'){
   await authPage.evaluate(()=>{
    if(s.tutorialSeen){
     if(s.home.level!==2||s.home.items[2]!==4)throw Error('room restore')
     if(s.crew[0].xp!==90||growth.wearing(0)||!growth.named(0))throw Error('growth restore')
     return
    }
    s.crew[0]={xp:90,coat:false,title:true}
    s.tutorialSeen=true;s.home={level:2,items:[0,2,4,-1]};save()
   })
  }else{
   assert.equal(await authPage.evaluate(()=>s.home.level),1)
   assert.equal(await authPage.evaluate(()=>s.crew[0].xp),0)
  }
  await authPage.evaluate(()=>$('socialLogout').click())
  await authPage.waitForSelector('#frontDoor')
 }
 // Real gate and storage, mocked auth callback deliberately arrives before the promise.
 const key='hb.studio.local.1'
 const submit=async email=>{
  await authPage.fill('#gateMail',email+'@example.invalid')
  await authPage.fill('#gatePass','example-only')
  await authPage.tap('#authenticate')
 }
 await authPage.tap('#trial')
 await require('./gesture-test.cjs').guestBake(authPage)
 await authPage.tap('#ingredientButtons button:first-child')
 assert.equal(await authPage.evaluate(k=>JSON.parse(localStorage.getItem(k)).mix[0],key),1)
 await authPage.reload();await authPage.tap('#resumeBakery')
 assert(await authPage.evaluate(()=>s.mix[0]===1&&s.orderState[0]==='ACCEPTED'))
 await authPage.evaluate(()=>{
  s.gold=4567;s.home.level=2;s.home.items=[0,2,4,-1];s.crew[0].xp=125
  home.ledger.set('daily-all',day());save()
 })
 await authPage.tap('#storefront .menu')
 await authPage.tap('.menuAccount')
 await authPage.waitForSelector('#carryRow')
 assert(await authPage.isChecked('#carryBakery'))
 assert((await authPage.textContent('#carryText')).includes('4,567'))
 await submit('fail')
 await authPage.waitForFunction(()=>!$('authenticate').disabled)
 assert.equal(await authPage.evaluate(k=>JSON.parse(localStorage.getItem(k)).gold,key),4567)
 await authPage.tap('#loginTab');await submit('existing')
 await authPage.waitForFunction(()=>scopeUid==='login')
 assert(await authPage.evaluate(k=>s.gold!==4567&&JSON.parse(localStorage.getItem(k)).gold===4567,key))
 await authPage.evaluate(()=>$('socialLogout').click());await authPage.waitForSelector('#frontDoor')
 await authPage.tap('#joinTab');await authPage.uncheck('#carryBakery');await submit('skip')
 await authPage.waitForFunction(()=>scopeUid==='skipped')
 assert(await authPage.evaluate(k=>s.gold!==4567&&JSON.parse(localStorage.getItem(k)).gold===4567,key))
 await authPage.evaluate(()=>$('socialLogout').click());await authPage.waitForSelector('#frontDoor')
 await authPage.tap('#joinTab');await authPage.check('#carryBakery');await submit('new')
 await authPage.waitForFunction(()=>scopeUid==='joined'&&s.syncRev)
 assert(await authPage.evaluate(k=>{
  const copy=JSON.parse(localStorage.getItem(saveScope)),cloud=JSON.parse(testDocs['saves/joined'].payload)
  return !localStorage.getItem(k)&&s.gold===4567&&copy.gold===4567&&cloud.gold===4567&&s.home.level===2&&s.crew[0].xp===125&&
   s.mix[0]===1&&scopeLedger('daily-all')===day()&&cloud.syncRev===s.syncRev
 },key))
 console.log('autosave, resume, signup failure, login isolation, decline, transfer before first sync and reward ledger passed')
 await authPage.evaluate(()=>$('socialLogout').click());await authPage.waitForSelector('#frontDoor')
 await authPage.close()
 console.log('mock Firebase sign-up, login, logout and account-specific rooms passed')
 const p=await context.newPage(),errors=[]
 p.setDefaultTimeout(7000)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text()+' '+m.location().url.split('?')[0])})
 p.on('response',r=>{if(r.status()===404&& !r.url().endsWith('favicon.ico'))errors.push(r.url())})
 await p.goto('http://127.0.0.1:'+server.address().port+'/legacy.html')
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
 await p.evaluate(()=>{s.gold=43210;save()})
 await p.goto(new URL('/',p.url()).href);await require('./tools/first-visit.cjs')(p)
 if(await p.isVisible('#installOffer'))await p.click('#offerLater')
 if(await p.locator('#welcome').isVisible()){
  await p.locator('#pickLanguage button[lang="ko"]').tap()
  await p.locator('#welcomeDone').tap()
 }
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem(KEY)).gold),43210)
 await p.locator('#trial').tap()
 assert(await p.locator('#tutorialModal').isHidden())
 await checkOrderLayouts(p)
 assert(await p.evaluate(()=>{s.gold=900;save();return JSON.parse(localStorage.getItem(KEY)).gold===43210}))
 await p.reload()
 await p.evaluate(()=>{switchSaveScope('mock-baker');home.session({uid:'mock-baker'});closeTutorial(true)})
 assert(await p.evaluate(()=>{window.confirm=()=>true;migrateGuest();closeTutorial(true);return s.gold===43210}))
 console.log('save restored')
 const due=await p.evaluate(()=>{
  const ok=(x,label)=>{if(!x)throw Error(label)}
  const now=Date.now()
  ensureOrders(now);ensureOrders(now+86400000)
  ok(s.orderState.every(v=>v==='WAITING')&&s.orderDue.every(v=>!v),'waiting')
  const o=order(0)
  s.stock[o.i]=o.qty*3
  ok(!deliverOrder(0)&&!initKitchen(o.i,0),'waiting locked')
  ok(acceptOrder(0,o.id,now)&&!acceptOrder(0,o.id,now+5000),'one accept')
  ok(deliverOrder(0)&&s.lastOrder[0].state==='COMPLETED','stock')
  const paid=s.gold
  ok(!deliverOrder(0)&&!acceptOrder(0,o.id)&&s.gold===paid,'replay')
  const k=1
  acceptOrder(k,s.orderIds[k],now,true)
  ok(initKitchen(s.orderRecipe[k],k),'kitchen')
  const legacy=JSON.parse(JSON.stringify(s))
  delete legacy.orderState;delete legacy.acceptedAt
  legacy.orderDue[0]=now+20000
  const migrated=normalize(legacy)
  ok(migrated.orderDue[k]===s.orderDue[k]&&!migrated.orderDue[0],'migration')
  const stock=s.stock.slice()
  ensureOrders(s.orderDue[k])
  ok(s.lastOrder[k].state==='EXPIRED'&&s.activeOrder===-1&&String(stock)===String(s.stock),'expiry')
  const count=s.orders,recipe=s.kitchenRecipe
  s.kitchenStage=4;s.kitchenQty=3
  finishWork(now,0)
  ok(s.orders===count&&s.stock[recipe]>=stock[recipe]+3,'late batch kept')
  const prior=s
  try{
   s=fresh();s.workers=1
   const end=s.lastUpdated+10000
   advance(end)
   ok(s.gold===0&&s.earned===0&&specialYield()===4,'staff increases batch size only')
   const earned=s.gold
   advance(end);ok(s.gold===earned,'staff replay')
   const original=Storage.prototype.setItem
   try{
    Storage.prototype.setItem=()=>{throw Error('full')}
    save()
    ok(!storageOK&&$('saveStatus').textContent.includes('저장 실패'),'save failure')
   }finally{Storage.prototype.setItem=original}
  }finally{s=prior}
  acceptOrder(2,s.orderIds[2],Date.now(),true);save()
  return s.orderDue[2]
 })
 await p.reload()
 await p.evaluate(()=>{switchSaveScope('mock-baker');home.session({uid:'mock-baker'})})
 assert.deepEqual(await p.evaluate(()=>[s.orderState[2],s.orderDue[2]]),['ACCEPTED',due])
 console.log('waiting, acceptance, stock, migration, expiration, replay and reload passed')
 await p.evaluate(()=>{
   const check=(ok,why)=>{if(!ok)throw Error(why)}
   const legacy={...fresh(),workers:8,skin:4}
   delete legacy.unlockedSkins
   const migrated=normalize(legacy)
   check(migrated.skin===4&&migrated.unlockedSkins.join()==='0,1,2,3,4','legacy')
   check(normalize({...fresh(),workers:100,skin:14}).skin===0,'staff bypass')
   check(normalize({...fresh(),unlockedSkins:[1,1,-1,99,'2']}).unlockedSkins.join()==='0,1','malformed')
   const goals=[
     [14,a=>a.empire.compWins.fill(3)],[12,a=>a.signatureSeals=SIGNATURE_BREADS.map(r=>r[7])],
     [10,a=>a.empire.luxuryOwned.fill(1,0,12)],[2,a=>a.empire.freshOrders=50],
     [7,a=>a.empire.compWins=[3,3,3,1,0,0]],[15,a=>a.empire.branches.fill(1)],
     [1,a=>a.streak=7],[4,a=>a.empire.handmadeOrders=25],[9,a=>a.empire.branches.fill(1,0,3)],
     [3,a=>a.orders=100],[13,a=>a.signatureSeals.fill(1,0,6)],[8,a=>a.owned=Array.from({length:12},(_,i)=>i)],
     [6,a=>a.discovered.fill(true)],[11,a=>a.baked=300],[5,a=>a.orders=5]
   ]
   for(const [id,complete] of goals){
     const a=fresh();complete(a);friendAlbum.earn(a)
     check(!a.unlockedSkins.includes(id)&&a.friendGoals.includes(id),'goal alone '+id);a.unlockedSkins.push(id)
     a.streak=0;a.skin=id
     check(normalize(a).skin===id,'permanent '+id)
   }
   s=fresh();s.tutorialSeen=true;s.gold=999;save();$('tab-collect').click()
   const buy=id=>document.querySelector('.friendCard[data-id="'+id+'"] button')
   check(buy(5).disabled&&s.unlockedSkins.length===1,'insufficient')
   s.gold=10000;render();check(buy(5).disabled,'gold alone');s.orders=5;render()
   const original=window.confirm
   try{
     window.confirm=()=>false;buy(5).click()
     check(s.gold===10000&&s.skin===0,'cancel')
     window.confirm=()=>true
     const first=buy(5);first.click();first.click()
     check(s.skin===5&&s.gold===9000&&s.empire.spent===1000,'charge once')
     for(const [id,complete] of goals){
       s=fresh();s.gold=1e12;render.prev='';render();check(buy(id).disabled,'gold bypass '+id);complete(s);friendAlbum.earn(s);render()
       const button=buy(id)
       button.click();button.click()
       check(s.gold===1e12-s.empire.spent&&s.gold<1e12&&s.skin===id&&s.unlockedSkins.length===2,'purchase '+id)
     }
     s=fresh();s.tutorialSeen=true;s.gold=10000;s.orders=5;render.prev='';render();buy(5).click()
   }finally{window.confirm=original}
 })
 await p.reload()
 await p.evaluate(()=>{switchSaveScope('mock-baker');home.session({uid:'mock-baker'})})
 assert.equal(await p.evaluate(()=>s.skin),5)
 await p.evaluate(()=>{$('tab-collect').click();document.querySelector('.friendBar button').click()})
 assert.equal(await p.locator('.friendCard').nth(1).getAttribute('data-id'),'14')
 for(const lang of ['ko','en','ru']){
   await p.tap('#pageBar .routeMenu')
   await p.selectOption('#menuLanguage',lang)
   if(await p.isVisible('#menuDrawer'))await p.tap('.dismissMenu')
   assert.equal(await p.locator('.friendCard').count(),16)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 await p.evaluate(()=>{s.orders=5;s.baked=300;s.gold=30000;save();render()})
 p.once('dialog',d=>d.accept())
 await p.locator('.friendCard[data-id="11"] button').tap()
 assert.equal(await p.evaluate(()=>s.skin),11)
 await p.evaluate(()=>{s.gold=100000;s.discovered.fill(true);render()})
 p.once('dialog',d=>d.accept())
 await p.locator('.friendCard[data-id="6"] button').tap()
 assert.deepEqual(await p.evaluate(()=>[s.skin,s.gold]),[6,0])
 console.log('friend migration, 15 goals, purchases, selection, reload and ranking passed')
 await p.evaluate(()=>{$('tab-bakery').click()})
 for(const language of ['ko','en','ru']){
 await p.tap('#storefront .menu')
 await p.selectOption('#menuLanguage',language)
 if(await p.isVisible('#menuDrawer'))await p.tap('.dismissMenu')
 assert.equal(await p.evaluate(()=>lang),language)
 }
 await checkHome(p)
 console.log('languages passed')
 await p.evaluate(()=>{
  const prior=s,check=(ok,label)=>{if(!ok)throw Error(label)}
  try{
   s=fresh()
   const date=new Date()
   date.setDate(date.getDate()-7)
   for(let i=1;i<=7;i++){
    date.setDate(date.getDate()+1)
    check(festival.checkIn(date,0)&&!festival.checkIn(date,0)&&s.streak===i,'daily limit')
   }
   s=normalize(JSON.parse(JSON.stringify(s)))
   check(s.fest.title===8&&s.fest.trim&&s.fest.tickets===1,'day seven')
   check(!festival.redeem(15)&&s.fest.tickets===1,'ticket alone');s.gold=1e12;check(!festival.redeem(15),'ticket plus gold');s.empire.branches.fill(1);s.gold=0;check(!festival.redeem(15),'ticket plus goal');s.gold=250000000;check(festival.redeem(15)&&s.gold===0&&s.skin===15&&!festival.redeem(14),'one discounted unlock')
   date.setDate(date.getDate()+2)
   check(festival.checkIn(date)&&s.streak===1,'missed day')
   s=fresh()
   s.kitchenRecipe=0;s.kitchenStage=2;s.kitchenHits=shapeGoal()
   check(missions.reduce((sum,m)=>sum+dailyPay(m[3]),dailyPay(250))===640,'daily sum')
   newOrder(0)
   check(craftPay(order(0),true)===54&&craftPay(order(0))===36,'handmade pay')
   check(startSpecialBake(),'oven')
   const {start,end,qty}=s.job
   check(festival.controlHeat(start+.75*(end-start))&&!festival.controlHeat(start),'single heat attempt')
   completeBatch()
   const before=s.stock[0],pick=festival.target()
   check(finishWork(end+100,pick)&&!finishWork(end+110,pick)&&s.stock[0]===before+qty+3,'single batch')
   check(s.fest.chain===1&&!festival.finishChain(true)&&festival.finishChain(true),'third perfect triggers fever')
   s=normalize(JSON.parse(JSON.stringify(s)))
   check(s.fest.fever===2&&festival.finishChain(true)&&festival.finishChain(true)&&!festival.finishChain(true),'saved fever lasts three batches')
   check(!festival.finishChain(false)&&s.fest.chain===0,'miss resets chain')
   s.fest.fever=2
   check(!festival.finishChain(false)&&!s.fest.fever,'miss ends fever')
   s=fresh();s.room=6;s.empire.properties[0]=10;newOrder(0)
   const skilled=craftPay(order(0),true,true)
   // Preserve the old payout floor (15s × 10 properties × 7G), even without automatic income.
   check(skilled>1050&&craftPay(order(0),true,true,true)===skilled*3,'skilled pay and fever')
   s.empire.properties[0]=0
   check(craftPay(order(0),true,true)===skilled,'investment independent')
   s.workers=100;s.ovenLevel=100
   check(craftPay(order(0),true,true)<=skilled*2+1,'bounded bakery boost')
   s=fresh();newOrder(0)
   check(craftPay(order(0),true,true)===68,'starter pay')
   s=fresh();s.room=2;s.gold=300;s.signatureSeals[0]=1
   const now=Date.now()
   check(enterCompetition(0,now),'contest entry')
   contestNeeds(0).forEach((count,i)=>{for(let j=0;j<count;j++)contestAdd(i,now)})
   for(let j=0;j<50&&s.empire.contest.stage<3;j++)contestAction(now+4000,foldSide(s.empire.contest))
   const done=now+4000+contestOvenMs(0)
   contestAction(done)
   check(finishContest(0,done+500)&&!finishContest(0,done+510)&&s.empire.compWins[0]===3&&s.gold===1200,'gold medal')
   check(enterCompetition(0,now),'repeat entry')
   const c=s.empire.contest
   c.stage=2
   contestAction(now,1-foldSide(c))
   check(c.hits===0&&c.penalty===65,'fold penalty')
   c.stage=4;c.ovenScore=350
   check(finishContest(0,now+5000)&&s.gold===1350,'repeat gold')
   for(const [penalty,effect,count] of [[500,'practice',7],[400,'bronze',12],[200,'silver',18],[0,'gold',28]]){
    s.gold=300
    enterCompetition(0,now)
    Object.assign(s.empire.contest,{stage:4,ovenScore:350,penalty})
    finishContest(0,now+5000)
    check($('celebrate').dataset.effect===effect&&$('confetti').childElementCount===count,effect)
   }
   showCelebrate('','Test','')
   check(!$('celebrate').dataset.effect&&!$('confetti').querySelector('b'),'clear medal effects')
  }finally{s=prior;$('celebrate').hidden=true;render.prev='';render()}
 })
 console.log('attendance, title, pass, manual bonuses and contest passed')
 await p.evaluate(async()=>{
  const prior=s
  const check=(v,m)=>{if(!v)throw Error(m)}
  try{
   s=fresh();s.gold=200000
   const raw=JSON.parse(JSON.stringify(s))
   delete raw.path
   raw.empire.renovations=5
   s=normalize(raw)
   check(bakerPath.backdrop().includes('atelier-2'),'existing remodel')
   s=fresh();s.gold=200000
   const flavors=new Set()
   for(let j=1;j<=20;j++){
    const before=s.gold,cost=renovationCost()
    check(bakerPath.upgrade()&&before-s.gold===cost,'remodel payment')
    $('celebrate').hidden=true
    if(![1,5,10,20].includes(j))continue
    const img=new Image()
    img.src=bakerPath.backdrop()
    await img.decode()
    check(img.naturalWidth===1024,'shop image')
    s.orderIds[0]=8;newOrder(0);acceptOrder(0,8);initKitchen(0,0)
    const k=s.path.flavor
    flavors.add(k)
    check(k>=0&&kitchenNeeds()[k]===RECIPE_NEEDS[0][k]+1,'special mix')
    check(bakerPath.premium(order(0))===25*flavors.size,'guest premium')
   }
   const balance=s.gold
   check(flavors.size===4&&!bakerPath.upgrade()&&s.gold===balance,'cap')
   s.orders=1;s.kitchenStage=2
   for(let i=0;i<10;i++){
    s.kitchenRecipe=i
    const angle='→↘↓↙←↖↑↗'.indexOf(bakerPath.cue())*Math.PI/4
    check(bakerPath.stroke(55*Math.cos(angle),55*Math.sin(angle))&&!bakerPath.stroke(-55*Math.cos(angle),-55*Math.sin(angle)),'direction')
    for(let j=0;j<11;j++)bakerPath.baked(true,i)
   }
   s=normalize(JSON.parse(JSON.stringify(s)))
   check(s.path.mastery.every(n=>n===10)&&s.path.bond[0]===30,'mastery and bond restore')
   check(bakerPath.premium({id:1,i:0})===35,'master and bond pay')
   for(const [slot,flavor] of [[0,-1],[1,5],[2,4]]){
    s=fresh();const now=Date.now()
    newOrder(slot,now);acceptOrder(slot,s.orderIds[slot],now);const o=order(slot,now)
    initKitchen(o.i,slot)
    check(s.path.flavor===flavor,'intro flavor')
    if(flavor>=0)check(kitchenNeeds()[flavor]===1,'intro mix')
    const predicted=bakerPath.quote(o,true,true)
    s.stock[o.i]=o.qty
    check(deliverOrder(slot,true,now,true,true)&&s.gold===predicted,'accurate order quote')
   }
  }finally{s=prior;home.navigate('bakery');render.prev='';render()}
 })
 console.log('remodel, special requests, recipe gestures, mastery and bond passed')
 await checkP2(p)
 await checkP3(p)
 await checkP4(p)
 await p.evaluate(()=>{
  const old=s
  try{
   s=fresh()
   const start=s.gold
   s.workers=1;s.orders=3;s.path.perfect=3;s.path.placed=true;s.home.level=2;s.unlockedSkins.push(5)
   for(let i=0;i<6;i++)if(!bakerPath.claim(i)||bakerPath.claim(i))throw Error('growth reward '+i)
   if(s.gold!==start+380||s.fest.title!==9||normalize(JSON.parse(JSON.stringify(s))).fest.title!==9)throw Error('growth restore')
   const base=Date.now()
   s=fresh();s.orderIds[0]=4;newOrder(0,base-180000)
   if(bakerPath.tip(0,base)||!acceptOrder(0,4,base))throw Error('VIP waiting')
   s.tools[2]=10
   if(bakerPath.tip(0,base+1000)!==44||bakerPath.tip(0,base+45000)!==0)throw Error('VIP clock changed')
   function payout(wait,hand){
    s=fresh();s.orderIds[0]=4;newOrder(0,base);acceptOrder(0,4,base)
    const o=order(0,base);s.stock[o.i]=o.qty
    if(!deliverOrder(0,hand,base+wait))throw Error('VIP delivery')
    return [s.gold,bakerPath.tipGold(o)]
   }
   const [early,tip]=payout(1000,true)
   if(early-payout(46000,true)[0]!==tip||payout(1000,false)[0]!==payout(46000,false)[0])throw Error('VIP tips')
  }finally{s=old;$('celebrate').hidden=true;render.prev='';render()}
 })
 await p.evaluate(async()=>{
 const previous={...social}
 let signed=false
 social.sdk={A:{signInWithEmailAndPassword:async(_,email,pass)=>{signed=email==='test@example.invalid'&&pass==='sample'}},
 F:{collection(){},query(){},orderBy(){},limit(){},doc(){},getDoc:async()=>({exists:()=>false}),
 getDocs:async()=>({docs:[{id:'sample',data:()=>({nick:'Test',score:123})},{id:'other',data:()=>({nick:'Baker',score:112})}]})}}
 $('socialEmail').value='test@example.invalid'
 $('socialPassword').value='sample'
 await socialAuthAction(false)
 if(!signed||$('socialPassword').value)throw Error('auth')
 social.user={uid:'sample'}
 await socialRank()
 if(leaderboardRows().filter(r=>r.real).length!==1||!leaderboardRows().some(r=>r.real&&r.name==='Baker'))throw Error('mixed board')
 if(social.rows[0].p.score!==123||!$('socialBoard').textContent)throw Error('rank')
 Object.assign(social,previous)
 })
 console.log('mock auth and rank passed')
 await p.evaluate(async()=>{
 for(const path of Object.values(window.v50Files)){
 const img=new Image();img.src=path;await img.decode()
 }
 if(document.documentElement.scrollWidth>innerWidth)throw Error('overflow')
 for(let i=0;i<FRIENDS.length;i++){
 s.skin=i;s.energy=100;s.restUntil=0;s.job=null;render()
 const before=s.baked
 for(let j=0;j<8;j++)$('bake').click()
 if(!s.job||$('bake').dataset.phase!=='baking')throw Error('start '+i)
 const qty=s.job.qty
 completeBatch();completeBatch();render()
 if(s.baked!==before+qty||$('bake').dataset.phase!=='celebrate')throw Error('reward '+i)
 }
 s.skin=0;render()
 })
 console.log('16 skins, repeated clicks and double completion passed')
 await p.evaluate(()=>{
 const b=$('bake'),r=b.getBoundingClientRect()
 const t=new Touch({identifier:1,target:b,clientX:r.x+r.width/2,clientY:r.y+r.height/2})
 for(const type of ['touchstart','touchend'])b.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches:type==='touchstart'?[t]:[],changedTouches:[t]}))
 if(!s.job)throw Error('touch')
 })
 await p.waitForFunction(()=>$('bake').dataset.phase==='celebrate')
 await p.waitForFunction(()=>$('bake').dataset.phase==='idle')
 console.log('touch cycle passed')
 await p.waitForFunction(()=>navigator.serviceWorker.controller)
 assert(await p.evaluate(async()=>{const keys=await caches.keys();return keys.includes('hamster-bakery-shell-v6-cozy-75')&&!keys.includes('hamster-bakery-shell-v5-release-25')}))
 await p.reload()
 const materials=JSON.parse(fs.readFileSync('assets/renewal/manifest.json','utf8')).assets.filter(a=>a.reference==='workbench')
 assert.equal(materials.length,10)
 const thumb=materials.find(a=>a.id==='chocolate-chip').thumbnail
 assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync(thumb.path)).digest('hex'),thumb.hash)
 for(const row of materials){
  assert(Math.min(...row.original)>=1024)
  for(const [file,digest] of [[row.source,row.sourceHash],[row.path,row.hash]])
   assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex'),digest)
 }
 materials.push(thumb)
 assert.equal(new Set(materials.map(a=>a.hash)).size,11)
 await p.evaluate(async files=>{for(const path of [...Object.values(window.v50Files),...files])await (await fetch(path)).blob()},materials.map(a=>a.path))
 await checkFonts(p)
 await context.setOffline(true)
 await p.reload()
 assert(await p.evaluate(()=>typeof guestStories==='object'&&typeof growth==='object'&&typeof regalia==='object'&&growth.bakers.length===16))
 assert(await p.evaluate(async rows=>{
  for(const row of rows){
   const img=new Image();img.src=row.path;await img.decode()
   if(img.naturalWidth!==row.size[0]||img.naturalHeight!==row.size[1])return false
  }
  return typeof bakebook==='object'
 },materials))
 console.log('10 workbench originals and cookie thumbnail, unique hashes, offline WebP decode and dimensions passed')
 assert(await p.evaluate(async()=>{for(const path of Object.values(window.v50Files))if(!(await fetch(path)).ok)return false;return !!$('bake')}))
 assert.deepEqual(errors,[])
 await checkFonts(p)
 console.log('offline passed')
 }finally{await browser.close()}
}
server.listen(0,'127.0.0.1',()=>check().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close()))
