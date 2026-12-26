// Offline, deterministic day-one comparison. Run from the repo with
// node tools/economy62-test.cjs [--webkit]. No existing player save is opened.
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const {chromium,webkit}=require('playwright')
const engine=process.argv.includes('--webkit')?webkit:chromium
const file=pathToFileURL(resolve(__dirname,'../index.html')).href

function simulate(locale){
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 const now=Date.now()
 check(lang===locale,'trial language')
 check(home.guest&&!scopeUid,'isolated trial')
 // Suppress result dialogs while replaying the order, packaging and settlement functions.
 $('tutorialModal').hidden=false
 const random=Math.random
 function reset(){
  let seed=62
  Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  home.ledger.clear()
  s=fresh();s.sound=false
  ensureOrders();tastingMenu.welcome()
  check(bakeryDays.week().max===3&&memories.roomCost()===800,'first shop day')
 }
 function bake(heat,mode=''){
  const miss=mode==='spoiled'
  const k=tastingMenu.front()[0],o=order(k),cash=s.gold
  check(acceptOrder(k,o.id)&&initKitchen(o.i,k),'accept')
  // Set up the end of baking, including decoration and the selected heat result.
  const b=s.fest.batch
  b.front=true;s.kitchenStage=4;s.kitchenQty=specialYield();s.kitchenReadyAt=now
  if(o.i===9){
   s.kitchenReadyAt-=2000
   for(let j=0;j<6;j++)cakeStudio.apply()
   check(!cakeStudio.pending(),'cake decoration')
  }
  s.fest.heat=heat?2:0
  const pick=miss?'plain':festival.target(),hot=festival.finishChain(heat,true)
  // Freeze the previous build's ledger independently of the new tasting rate.
  // First-day recipe, full topping, no mastery or VIP, unupgraded bakery.
  check(!o.remain&&o.type!==2,'unexpected tip or speed pay')
  const formerBase=o.reward>80?80+Math.round((o.reward-80)*.28):o.reward
  const regular=formerBase+Math.round(formerBase*.5)
  const formerCraft=(heat?Math.round(regular*(s.orders?1.65:1.25)):regular)*(heat&&hot?3:1)*(o.i===9?3:1)
  const formerGrant=s.orders&&[0,1,3].includes(o.type)&&o.i!==9?Math.min(15,Math.round(o.reward*.2)):0
  const old=o.reward+Math.round(o.reward*s.combo*.025)+formerCraft+formerGrant
  const slip={},quote=bakerPath.quote(o,true,true,hot,0,heat,slip)
  check(finishWork(now,pick)&&s.gold===cash,'wrap or spoil')
  if(miss){
   check(s.lastOrder[k]?.state==='FAILED'&&!b.parcel&&!finishWork(now,pick)&&!deliverOrder(k),'failed bake')
   return {i:o.i,old:0,paid:0}
  }
  const parcel=b.parcel
  check(parcel&&!finishWork(now,pick,null,parcel),'no payment before wrapping')
  parcel.packed=true
  if(mode==='packed')return JSON.parse(JSON.stringify(s))
  check(finishWork(now,parcel.pick,parcel.drop,parcel)&&!finishWork(now,pick,null,parcel),'single payment')
  const paid=s.gold-cash
  check(paid===Math.min(quote,LIMIT-cash)&&Object.values(slip).reduce((a,n)=>a+n,0)===quote,'quote / receipt mismatch')
  if(o.i===9){
   check(slip.hand===36&&slip.cake===2*(slip.hand+slip.topping+slip.skill+slip.fever)&&!slip.starter,'cake ledger')
   check(paid<old,'tasting cake not adjusted')
  }else{
   const grant=formerGrant?[0,80,60][s.orders-1]:0
   check(quote===old-formerGrant+grant&&slip.starter===grant,'opening support')
  }
  return {i:o.i,old,paid}
 }
 function dayOne(menu,heatMask,attendance){
  reset()
  if(attendance){
   const roll={30:.1,40:.5,70:.9}[attendance]
   check(festival.checkIn(new Date(now),roll)&&!festival.checkIn(new Date(now),roll),'check-in once')
   check(s.gold===attendance&&s.v4.lastCheckGold===20,'day-one attendance')
  }
  const rows=[]
  for(let j=0;j<3;j++){
   const k=tastingMenu.front()[0]
   if(j===2){
    check(order(k).i===9,'scheduled tasting cake')
    // A controlled comparison, not a random draw. Replace only the cake
    // with the next tasting recipe on the same ticket for equal work.
    check(order(k).type===6,'festival invitation')
    if(menu==='loaf'||menu==='ordinary'){
     s.tasting.cards[k]=3;s.orderRecipe[k]=3
     // Remove the festival rate as well to isolate three ordinary deliveries.
     if(menu==='ordinary')s.orderKind[k]=bakerPath.guestKind(s.orderIds[k])
    }
   }
   if(j===2&&menu==='declined'){
    check(counter.decline(k,s.orderIds[k]),'decline')
    rows.push({i:9,old:0,paid:0})
   }else rows.push(bake(!!(heatMask&(1<<j)),j===2?menu:''))
  }
  check(bakeryDays.week().day===2&&memories.roomCost()===800,'three visits')
  const old=rows.reduce((n,r)=>n+r.old,attendance)
  check(s.gold===rows.reduce((n,r)=>n+r.paid,attendance)&&s.gold===s.earned,'cash reconciliation')
  return {menu,heatMask,attendance,old,gold:s.gold,rows}
 }
 function guards(){
  reset();bake(true)
  const k=tastingMenu.front()[0],o=order(k),cash=s.gold
  check(acceptOrder(k,o.id)&&initKitchen(o.i,k),'eligibility')
  function bonus(ticket=o,hand=true,onTime=true){
   const p={}
   bakerPath.quote(ticket,hand,onTime,true,0,true,p)
   return p.starter
  }
  check(!bonus(o,false)&&!bonus(o,true,false),'stock or late topping')
  check(bonus()===80&&bonus({...o,reward:500})===80,'flat grant before fever')
  check(festival.windowMs()===4000,'opening topping window')
  for(const [n,want] of [0,80,60,40,20,15,15,0].entries()){
   s.orders=n
   check(bonus()===want,'grant on delivery '+(n+1))
  }
  s.orders=1
  for(const type of [2,4,5,6])check(!bonus({...o,type}),'premium guest '+type)
  check(!bonus({...o,card:7})&&!bonus({...o,i:9}),'seasonal or cake')
  s.empire.renovations=1;check(!bonus({...o,id:8,card:-1}),'special')
  s.room=2;check(!bonus(),'expanded bakery');s.room=1
  s.home.level=2;check(!bonus(),'expanded attic');s.home.level=1
  s.orders=6;check(bonus()===15,'seventh order')
  s.orders=7;check(!bonus()&&memories.roomCost()===400,'discount cutoff')
  s.orders=1;s.fest.batch.quick=true
  check(!bonus()&&s.gold===cash,'quick or quote side effect')
  s.kitchenStage=4;s.kitchenReadyAt=now;s.kitchenQty=specialYield()
  const quickPay=bakerPath.quote(o,true,false,false,0,false)
  check(finishWork(now,'plain')&&s.gold-cash===quickPay&&!finishWork(now,'plain'),'quick settlement')
  reset();bake(true);bake(false,'spoiled')
  check(s.orders===1&&s.gold===104,'failed ordinary bake')
  // Reload identical wrapped orders with and without the new rate marker.
  reset();bake(true);bake(true)
  const packed=bake(true,'packed')
  for(const legacy of [false,true]){
   const raw=JSON.parse(JSON.stringify(packed))
   if(legacy)delete raw.fest.batch.tastingRate
   s=normalize(raw)
   s=normalize(JSON.parse(JSON.stringify(s)))
   const before=s.gold,parcel=s.fest.batch.parcel
   check(parcel?.packed&&finishWork(now,parcel.pick,parcel.drop,parcel),'packed cake reload')
   check(!finishWork(now,parcel.pick,parcel.drop,parcel)&&s.gold-before===(legacy?2525:977),'preserve pending rate once')
  }
  // A correct topping after the window still saves the pastry. The missed
  // items must explain exactly the gap to the matching on-time run.
  for(const heat of [0,2]){
   reset();bake(true)
   const k=tastingMenu.front()[0],o=order(k),before=s.gold
   check(acceptOrder(k,o.id)&&initKitchen(o.i,k),'late order')
   s.fest.batch.front=true;s.kitchenQty=specialYield();s.kitchenStage=4
   s.kitchenReadyAt=now-4501;s.fest.heat=heat
   $('tutorialModal').hidden=true
   check(finishWork(now,festival.target())&&s.gold===before,'rescue')
   const p=s.fest.batch.parcel
   p.packed=true
   check(finishWork(now,p.pick,p.drop,p)&&s.gold-before===140,'late pay')
   const parts=[...document.querySelectorAll('.missedParts span')].map(el=>Number(el.textContent.replace(/\D/g,'')))
   check(parts.join(',')===(heat?'80,35,68':'80,35'),'missed parts '+parts)
   check(parts.reduce((n,v)=>n+v,140)===(heat?323:255),'missed total')
   $('celebrate').hidden=true;$('tutorialModal').hidden=false
  }
  // Exercise the translated receipt, save restore and a credit clipped to the gold cap.
  for(const capped of [false,true]){
   reset();bake(true)
   if(capped)s.earned=s.gold=LIMIT-50
   $('tutorialModal').hidden=true
   const {paid}=bake(true)
   const lines=[...document.querySelectorAll('.receiptSplit span')]
   const ledger=lines.reduce((n,line)=>n+Number(line.querySelector('b').textContent.replace(/\D/g,'')),0)
   check(ledger===paid&&paid===(capped?50:323),'visible receipt total')
   const label={ko:'새내기 수당',en:'New baker bonus',ru:'Бонус новичка'}[locale]
   if(!capped)check(lines.some(line=>line.textContent.includes(label)&&line.textContent.includes('80 G')),'starter receipt')
   const saved=normalize(JSON.parse(JSON.stringify(s)))
   check(saved.gold===s.gold&&saved.earned===s.earned&&saved.orders===2,'saved assets')
   $('celebrate').hidden=true;$('tutorialModal').hidden=false
  }
 }
 const samples=[]
 try{
  for(const menu of ['cake','loaf','ordinary'])for(let heat=0;heat<8;heat++)
   for(const attendance of [0,30,40,70])samples.push(dayOne(menu,heat,attendance))
  samples.push(dayOne('spoiled',3,0),dayOne('declined',3,0))
  guards()
  return samples
 }finally{Math.random=random}
}

async function run(){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  let reference
  for(const locale of ['ko-KR','en-US','ru-RU']){
   const p=await browser.newPage({locale,timezoneId:'Asia/Seoul',serviceWorkers:'block',reducedMotion:'reduce'})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.route(/^https?:/,r=>r.abort())
   await p.clock.setFixedTime(new Date('2026-01-05T03:00:00Z'))
   await p.goto(file)
   await require('./first-visit.cjs')(p)
   await p.click('#trial')
   const samples=await p.evaluate(simulate,locale.slice(0,2))
   if(reference)assert.deepEqual(samples,reference)
   else reference=samples
   assert.deepEqual(errors,[])
   console.log(engine.name(),locale,samples.length,'day-one trials OK')
   await p.close()
  }
  for(const menu of ['cake','loaf','ordinary','spoiled','declined']){
   const rows=reference.filter(x=>x.menu===menu)
   const perfect=rows.find(r=>r.heatMask===7&&!r.attendance)
   if(perfect)console.log(menu,'perfect heat: old -> new',perfect.old,perfect.gold,perfect.rows)
   if(menu==='cake'){
    assert.deepEqual(perfect.rows.map(r=>r.old),[104,257,2525])
    assert.deepEqual(perfect.rows.map(r=>r.paid),[104,323,977])
    assert.equal(perfect.old,2886)
    const same=(other,row)=>reference.find(r=>r.menu===other&&r.heatMask===row.heatMask&&r.attendance===row.attendance)
    for(const row of rows){
     assert(row.rows[2].paid / row.gold < .7,'cake share under 70%')
     assert(row.gold<2*same('ordinary',row).gold,'all opening routes within 2x')
     assert(row.rows[2].paid>same('loaf',row).rows[2].paid,'rare cake still valuable')
    }
    console.log('Cake share %',...['old','paid'].map(k=>(100*perfect.rows[2][k]/perfect.rows.reduce((n,r)=>n+r[k],0)).toFixed(2)))
   }
   if(menu==='ordinary'){
    assert.equal(perfect.old,743)
    assert.equal(perfect.gold,860)
    assert(perfect.gold>=800,'attic without cake or attendance')
   }
   if(menu==='spoiled'||menu==='declined')assert.equal(rows[0].gold,427)
   for(const attendance of [0,30,40,70]){
    const matches=rows.filter(r=>r.attendance===attendance)
    if(!matches.length)continue
    const afford=k=>matches.filter(r=>r[k]>=800).length
    const range=k=>[Math.min(...matches.map(r=>r[k])),Math.max(...matches.map(r=>r[k]))].join('–')
    console.log(menu,'check-in',attendance,'G:',range('old'),'->',range('gold'),'G. Attic',afford('old'),'->',afford('gold'),'of',matches.length)
   }
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
