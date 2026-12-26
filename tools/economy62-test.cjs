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
  // v6.1 calm-order price, calculated before changes in combo, skill or reputation.
  // Neither opening menu has a timed ticket or a VIP tip.
  check(!o.remain&&o.type!==2,'unexpected tip or speed pay')
  const old=o.reward+Math.round(o.reward*s.combo*.025)+craftPay(o,true,heat,hot)
  const slip={},quote=bakerPath.quote(o,true,true,hot,0,heat,slip)
  check(finishWork(now,pick)&&s.gold===cash,'wrap or spoil')
  if(miss){
   check(s.lastOrder[k]?.state==='FAILED'&&!b.parcel&&!finishWork(now,pick)&&!deliverOrder(k),'failed bake')
   return {i:o.i,old:0,paid:0}
  }
  const parcel=b.parcel
  check(parcel&&!finishWork(now,pick,null,parcel),'no payment before wrapping')
  parcel.packed=true
  check(finishWork(now,parcel.pick,parcel.drop,parcel)&&!finishWork(now,pick,null,parcel),'single payment')
  const paid=s.gold-cash
  check(paid===Math.min(quote,LIMIT-cash)&&Object.values(slip).reduce((a,n)=>a+n,0)===quote,'quote / receipt mismatch')
  check(quote>=old&&quote-old<=15&&quote-old===slip.starter,'starter cap')
  if(o.i===9)check(paid===old,'rare cake changed')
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
  check(bonus()===14&&bonus({...o,reward:500})===15,'limit before fever')
  for(const type of [2,4,5,6])check(!bonus({...o,type}),'premium guest '+type)
  check(!bonus({...o,card:7})&&!bonus({...o,i:9}),'seasonal or cake')
  s.empire.renovations=1;check(!bonus({...o,id:8,card:-1}),'special')
  s.room=2;check(!bonus(),'expanded bakery');s.room=1
  s.home.level=2;check(!bonus(),'expanded attic');s.home.level=1
  s.orders=6;check(bonus()===14,'seventh order')
  s.orders=7;check(!bonus()&&memories.roomCost()===400,'discount cutoff')
  s.orders=1;s.fest.batch.quick=true
  check(!bonus()&&s.gold===cash,'quick or quote side effect')
  s.kitchenStage=4;s.kitchenReadyAt=now;s.kitchenQty=specialYield()
  const quickPay=bakerPath.quote(o,true,false,false,0,false)
  check(finishWork(now,'plain')&&s.gold-cash===quickPay&&!finishWork(now,'plain'),'quick settlement')
  reset();bake(true);bake(false,'spoiled')
  check(s.orders===1&&s.gold===104,'failed ordinary bake')
  // Exercise the translated receipt, save restore and a credit clipped to the gold cap.
  for(const capped of [false,true]){
   reset();bake(true)
   if(capped)s.earned=s.gold=LIMIT-50
   $('tutorialModal').hidden=true
   const {paid}=bake(true)
   const lines=[...document.querySelectorAll('.receiptSplit span')]
   const ledger=lines.reduce((n,line)=>n+Number(line.querySelector('b').textContent.replace(/\D/g,'')),0)
   check(ledger===paid&&paid===(capped?50:257),'visible receipt total')
   const label={ko:'새내기 수당',en:'New baker bonus',ru:'Бонус новичка'}[locale]
   if(!capped)check(lines.some(line=>line.textContent.includes(label)&&line.textContent.includes('14 G')),'starter receipt')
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
    assert.deepEqual(perfect.rows.map(r=>r.paid),[104,257,2525])
    assert.equal(perfect.old,2872)
    console.log('Cake share %',...[perfect.old,perfect.gold].map(n=>(100*2525/n).toFixed(2)))
   }
   if(menu==='spoiled'||menu==='declined')assert.equal(rows[0].gold,361)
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
