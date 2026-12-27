const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright')
const url=process.env.BAKERY_PREVIEW||require('node:url').pathToFileURL(process.cwd()+'/index.html').href
const wk=process.argv.includes('--webkit')
;(async()=>{
 const b=await (wk?webkit:chromium).launch(wk?{}:{channel:'chrome'})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'ko-KR'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.url().startsWith(url)&&r.status()>=400)errors.push(r.url())})
  await p.route(/^https?:/,r=>r.request().url().startsWith(url)?r.continue():r.abort())
  const tap=sel=>p.locator(sel).first().tap()
  const snap=async(tag,ms=330)=>{await p.waitForTimeout(ms);await p.screenshot({path:'output/service-'+(wk?'wk-':'')+tag+'.png'})}
  p.setDefaultTimeout(7500)
  await p.goto(url);await require('./tools/first-visit.cjs')(p);await tap('#trial')
  await p.evaluate(()=>{
   window.clips=[];window.speech=[]
   const speak=bakeryAudio.voice
   bakeryAudio.voice=(id,emotion)=>{speech.push([id,emotion]);return speak(id,emotion)}
   const original=bakeryAudio.play
   bakeryAudio.play=(key,...args)=>{clips.push(key);return original(key,...args)}
  })
  assert(await p.evaluate(()=>s.sound&&bakeryDays.week().day===1&&bakeryDays.week().max===3))
  await snap('home',740)
  await tap('#storefront .welcomeStrip')
  await snap('entry',720)
  await p.waitForSelector('.startGuestBake')
  assert(!await p.isVisible('dialog[open]'))
  assert.deepEqual(await p.evaluate(()=>clips.slice(0,2)),['bell','paws'])
  await tap('.response');await snap('conversation')
  await tap('.turnAway');await tap('.confirmDecline')
  await snap('declined')
  assert.match(await p.innerText('.chatLog'),/힝/)
  assert.deepEqual(await p.evaluate(()=>speech),[[0,'hello'],[0,'reply'],[0,'sad']])
  assert(await p.locator('.walkIn').evaluate(face=>face.src.endsWith('/sad-0.webp')&&face.naturalWidth===512))
  await p.waitForSelector('.startGuestBake')
  assert(await p.evaluate(()=>s.memories.counter.rep===28&&s.orders===0&&bakeryDays.week().visits===1&&s.lastOrder[0].state==='DECLINED'))
  await tap('.startGuestBake')
  const [i,previous]=await p.evaluate(()=>{
   const k=s.activeOrder
   s.kitchenStage=4;s.kitchenReadyAt=Date.now();s.kitchenQty=s.orderQty[k]
   s.fest.heat=2;render()
   return [s.kitchenRecipe,s.gold]
  })
  await tap('#finishChoices button:nth-child('+await p.evaluate(()=>festival.target()+1)+')')
  await p.waitForSelector('[data-mode=parcel]')
  await snap('wrap')
  assert(await p.evaluate(()=>s.fest.batch.parcel&&!s.fest.batch.parcel.packed&&!finishWork(Date.now(),0)&&!deliverOrder(s.activeOrder)&&s.orders===0))
  const resume=async mode=>{
   await p.reload();await tap('#resumeBakery');await tap('.welcomeStrip')
   await p.waitForSelector('[data-mode='+mode+'] .wrapAction')
  }
  await resume('parcel')
  await tap('.packing');await snap('box')
  await resume('give')
  assert.equal(await p.evaluate(()=>s.gold),previous)
  await p.evaluate(()=>{window.thanks=[];const fn=bakeryAudio.voice;bakeryAudio.voice=(id,mood)=>{thanks.push([id,mood]);return fn(id,mood)}})
  await tap('.wrapAction')
  await p.evaluate(()=>document.querySelector('.wrapAction')?.click())
  await snap('gold',980)
  await p.waitForSelector('.receiptNext')
  assert.deepEqual(await p.evaluate(()=>thanks),[[3,'joy']])
  assert(await p.evaluate(i=>s.fest.batch.onTime&&s.memories.book[i].times===1&&s.gold>0&&s.orders===1&&!finishWork(Date.now(),2)&&bakeryDays.week().visits===2,i))
  console.log('Entry, inline choice, refusal, next guest, saved packing, double tap and payment OK')
  await tap('.receiptNext');await p.waitForSelector('.startGuestBake');await tap('.hallBack')
  const result=await p.evaluate(()=>{
   const check=(yes,reason)=>{if(!yes)throw Error(reason)}
   const old=JSON.parse(JSON.stringify(s));delete old.memories.counter.week;old.sound=false
   const legacy=normalize(old)
   check(legacy.memories.counter.week.day===1&&!legacy.sound&&legacy.gold===s.gold&&legacy.orders===s.orders,'legacy')
   s=fresh();s.ovenLevel=10;s.tasting.next=7;ensureOrders()
   const caps=[]
   while(bakeryDays.week().day<8){
    const w=bakeryDays.week()
    caps.push(w.max)
    check(w.max>=3&&w.max<=7,'daily limit')
    const quota=w.max
    for(let visit=0;visit<quota;visit++){
     const k=tastingMenu.front()[0],i=visit===0?3:0
     s.orderRecipe[k]=i
     check(acceptOrder(k,s.orderIds[k]),'accept')
     s.stock[i]=s.orderQty[k]
     s.fest.batch.grade=visit===0?2:1
     check(deliverOrder(k,true,Date.now(),true,visit===0)&&!deliverOrder(k),'one settlement')
     if(visit<quota-1)check(w.max===quota&&!w.report,'no early award')
    }
    s=normalize(JSON.parse(JSON.stringify(s)))
    check(caps.length<=7,'rollover')
   }
   const w=bakeryDays.week(),r=w.report
   check(caps.length===7&&caps[0]===3&&caps[6]>caps[0],'growth')
   check(r.day===7&&w.day===8&&r.visits===s.orders&&r.best===3&&r.points===s.orders*2+7,'review')
   check(r.paid===r.rep*2+r.points*12&&w.rows.flat().every(x=>x===0),'reward')
   save();home.navigate('bakery');render()
   return [caps,r,s.gold]
  })
  if(await p.isVisible('#celebrateClose'))await tap('#celebrateClose')
  await tap('.welcomeStrip');await p.waitForSelector('.association')
  await snap('review')
  assert.match(await p.innerText('.serviceTop strong'),/Day 7 · 일요일/)
  assert.match(await p.innerText('.association'),/햄스터 베이킹 진흥협회/)
  assert.match(await p.innerText('.association'),/우유 식빵/)
  await p.reload();await tap('#resumeBakery')
  await tap('.breakfastStory .finish')
  await tap('#storefront .heading')
  assert.equal(await p.evaluate(()=>s.gold),result[2])
  assert.equal(await p.evaluate(()=>bakeryDays.week().report.unread),false)
  console.log('7 days',result[0],result[1].paid,'G, top recipe and no replay after reload')
  await tap('.hallBack')
  await p.evaluate(()=>{
   const check=(yes,reason)=>{if(!yes)throw Error(reason)}
   s=fresh();ensureOrders();tastingMenu.welcome()
   const k=tastingMenu.front()[0],i=s.orderRecipe[k]
   s.orderQty[k]=20
   check(acceptOrder(k,s.orderIds[k])&&initKitchen(i,k),'start bulk order')
   s.fest.batch.front=true;s.fest.chain=2;s.fest.heat=2
   s.kitchenStage=4;s.kitchenReadyAt=Date.now();s.kitchenQty=3
   finishWork(Date.now(),festival.target())
   check(s.stock[i]>0&&s.stock[i]<20&&s.orders===0&&!s.fest.batch.parcel&&s.fest.fever===2,'keep short batch')
   check(initKitchen(i,k),'prepare rest')
   s.kitchenStage=4;s.kitchenReadyAt=Date.now();s.kitchenQty=20-s.stock[i]
   s.fest.batch.front=true;s.fest.heat=2
   finishWork(Date.now(),festival.target())
   check(s.fest.batch.parcel&&s.fest.fever===2,'hold fever')
  })
  await tap('.wrapAction');await tap('.wrapAction')
  await p.waitForSelector('.receiptNext')
  assert(await p.evaluate(()=>s.orders===1&&s.fest.fever===1&&s.sold===20))
  await tap('#celebrateClose')
  await p.evaluate(()=>{
   s=fresh();ensureOrders();tastingMenu.welcome()
   for(let j=0;j<21;j++){
    const k=tastingMenu.front()[0]
    if(!counter.decline(k,s.orderIds[k]))throw Error('decline')
   }
   const r=bakeryDays.week().report
   if(!r||r.best!==-1||r.paid!==0||s.gold!==0||r.visits!==0)throw Error('unearned income')
  })
  console.log('Partial batches, fever at handover and refusal-only week OK')
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
