const {chromium,webkit,devices}=require('playwright')
const fs=require('fs'),assert=require('node:assert/strict')
const url=process.env.BAKERY_PREVIEW||require('node:url').pathToFileURL(process.cwd()+'/index.html').href
const wk=process.argv.includes('--webkit'),tag=wk?'webkit':'chrome'
;(async()=>{
 const browser=await (wk?webkit:chromium).launch(wk?{}:{channel:'chrome'})
 const p=await browser.newPage({...devices['iPhone 13'],viewport:{width:390,height:844},deviceScaleFactor:1,locale:'ko-KR'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(url))errors.push(r.url())})
 await p.route(/^https?:/,r=>r.request().url().startsWith(url)?r.continue():r.abort())
 p.setDefaultTimeout(6000)
 const tap=q=>p.locator(q).first().tap()
 const snap=async name=>{await p.waitForTimeout(370);await p.screenshot({path:'output/studio-'+tag+'-'+name+'.png'})}
 const drag=async(a,b)=>{
  await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...b,{steps:12});await p.mouse.up()
 }
 try{
  fs.mkdirSync('output',{recursive:true})
  await p.goto(url);await require('./tools/first-visit.cjs')(p);await tap('#trial')
  await snap('home')
  await require('./gesture-test.cjs').guestBake(p)
  for(const j of [1,1,3,4])await tap('#ingredientButtons button:nth-child('+j+')')
  await tap('#specialBakeButton')
  await require('./gesture-test.cjs').work(p);await require('./gesture-test.cjs').work(p)
  assert.equal(await p.evaluate(()=>s.kitchenStage),2)
  for(let i=0;i<10;i++){
   if(i)await p.evaluate(i=>{
    s.ovenLevel=10;initKitchen(i);s.kitchenStage=2;home.navigate('orders',1);render()
   },i)
   const box=await p.locator('#workArt').boundingBox()
   const xy=([x,y])=>[box.x+box.width*x/360,box.y+box.height*y/360]
   await snap('shape'+i)
   for(let j=0;j<7;j++){
    const {hits,goal,points}=await p.evaluate(i=>({hits:s.kitchenHits,goal:shapeGoal(),points:studio.line(i,s.kitchenHits)}),i)
    if(hits>=goal)break
    const [a,b]=points.map(xy)
    if(i===4){
     await p.mouse.move(...xy([180,98]));await p.mouse.down()
     for(let k=1;k<=22;k++)await p.mouse.move(...xy([180+Math.sin(k*.28)*82,180-Math.cos(k*.28)*82]))
     await p.mouse.up()
    }else if(i===5)await p.mouse.click(...a,{delay:430})
    else if(i===7)await p.touchscreen.tap(...a)
    else if(i===9)await drag(xy([135,175]),a)
    else await drag(a,b)
    assert(await p.evaluate(h=>s.kitchenHits>h,hits),'gesture '+i+' at '+hits)
   }
   assert(await p.evaluate(()=>s.fest.batch.hand>=shapeGoal()&&s.kitchenHits===shapeGoal()),'hand '+i)
   await snap('done'+i)
   if(i===4){
    await p.evaluate(()=>{s.kitchenStage=4;s.kitchenQty=4;s.kitchenReadyAt=Date.now();render()})
    assert(!await p.evaluate(()=>finishWork(Date.now(),'plain')))
    await require('./gesture-test.cjs').glaze(p)
    await p.evaluate(()=>{finishWork(Date.now(),'plain');render();home.navigate('collect',6)})
    assert(await p.evaluate(()=>s.memories.book[4].ribbon&&[...document.querySelectorAll('#pages .keptPastry .keptBase')].some(el=>el.getAttribute('src')===BREAD_ART[4])),'glaze saved')
   }
   if(!i){
    await tap('#specialBakeButton')
    await p.waitForFunction(()=>$('heatControl').classList.contains('idealHeat'))
    await tap('#heatControl')
    await p.waitForSelector('#finishChoices button');await tap('#finishChoices button:nth-child('+await p.evaluate(()=>festival.target()+1)+')')
    await require('./gesture-test.cjs').handOver(p);await p.waitForSelector('.receiptNext')
    await snap('first')
    assert.equal(await p.locator('.receiptDetails[open]').count(),0,'No tap-through')
    assert((await p.textContent('.craftNotes')).includes('손맛'))
    assert(await p.evaluate(()=>s.orders===1&&s.memories.book[0].ribbon))
    assert(await p.evaluate(()=>pocket.enabled&&JSON.parse(localStorage.getItem('hb.studio.local.1')).orders===1),'automatically saved before tapping anything')
    const gold=await p.evaluate(()=>s.gold)
    await p.reload();await snap('resume');await tap('#resumeBakery')
    assert(await p.evaluate(g=>s.orders===1&&s.gold===g&&s.memories.book[0].ribbon&&home.guest,gold))
    await tap('#storefront nav button:nth-child(3)')
    await snap('room')
    const r=await p.locator('#roomScene .roomSpot').first().boundingBox()
    await drag([r.x+r.width/2,r.y+r.height/2],[r.x+r.width/2+45,r.y+r.height/2-40])
    await tap('#studioRoom button:nth-of-type(2)')
    assert(await p.evaluate(()=>s.home.layout[0][0]>15&&s.home.layout[0][2]===115))
    await tap('#photoMode');await tap('#roomScene')
    await tap('#dock button:nth-child(4)');await snap('album')
    assert(await p.evaluate(()=>normalize(JSON.parse(JSON.stringify(s))).memories.photos[0].positions[0][2]===115))
    await tap('#dock button:nth-child(2)');await snap('friends')
    console.log('First sale, local resume, ribbon, room drag/resize, photo and album OK')
   }
  }
  console.log('10 hand shaping challenges OK')
  assert(await p.evaluate(()=>{
   const old=s;try{
    const raw=localStorage.getItem('hb.studio.local.1')
    const sibling=JSON.parse(raw);sibling.gold+=1
    localStorage.setItem('hb.studio.local.1',JSON.stringify(sibling))
    save()
    if(pocket.enabled||JSON.parse(localStorage.getItem('hb.studio.local.1')).gold!==sibling.gold)return false
    s=fresh();const m=s.memories.studio
    for(let i=0;i<11;i++){
     for(let n=1;n<=8;n++){
      const t=new Date(2026,4,n).getTime()
      const o={type:i,regular:-1,card:i>=7?i:-1,id:0}
      keepsake.visit(o,'',t);keepsake.visit(o,'',t)
     }
     if(m.guestDays[i].length!==7)return false
    }
    for(let j=0;j<2;j++)keepsake.record({date:day(),i:0,bits:15,hand:true})
    return m.stamps.length===1&&m.days===1&&normalize(JSON.parse(JSON.stringify(s))).memories.studio.guestDays[10].length===7
   }finally{s=old}
  }))
  for(const [w,h,l] of [[320,568,'ru'],[360,740,'en'],[390,844,'ko']]){
   await p.setViewportSize({width:w,height:h})
   await p.evaluate(lang=>{$('language').value=lang;$('language').onchange();home.navigate('collect',6);memories.album();document.querySelectorAll('.postBook,.guestPages,.missingBakes').forEach(x=>x.open=true)},l)
   await p.waitForTimeout(150)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'album '+l)
  }
  assert(await p.evaluate(()=>{
   const saved=s
   try{
    s=fresh();ensureOrders();acceptOrder(0,0);const o=order(0)
    initKitchen(o.i,0);s.kitchenStage=4;s.kitchenQty=o.qty;s.kitchenReadyAt=Date.now()
    if(!finishWork(Date.now(),1))return false
    const close=$('celebrateClose'),modal=$('celebrate')
    const click=()=>close.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:1}))
    click()
    if(modal.hidden)return false
    close.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))
    click()
    return modal.hidden
   }finally{s=saved}
  }),'trailing click ignored and new press accepted')
  assert.deepEqual(errors,[])
  console.log(tag,'11 guest journals, 7 days, no duplicate stamps, migration OK')
 }catch(err){await snap('error');console.error(errors);throw err}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
