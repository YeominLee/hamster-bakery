// Local deterministic benchmark. No real users, network, ads or production writes.
const {chromium}=require('playwright')
const {execFileSync}=require('node:child_process')
const {pathToFileURL}=require('node:url')
const {join,basename}=require('node:path')
const assert=require('node:assert/strict')

function simulate(){
 const clock=Date,dayMs=86400000,start=Date.UTC(2026,0,5,3),samples=[],milestones=[]
 let now=start,passive=0,upgrades=0,unlockCost=0,work=0,batches=0,large=0,festivalCount=0
 const shortfalls=[]
 window.Date=class extends clock{
  constructor(...args){super(...(args.length?args:[now]))}
  static now(){return now}
 }
 window.confirm=()=>true
 s=fresh();s.tutorialSeen=true;s.sound=false;home.ledger.clear()
 // Suppress result dialogs during the synchronous run.
 $('tutorialModal').hidden=false
 const p4=typeof journal!=='undefined'
 const check=(ok,label)=>{if(!ok)throw Error(label+' at '+batches)}
 const advanceTo=t=>{now=t;passive+=advance(now)}
 function claim(){
  if(p4){
   for(const k of ['pick','visit','special'])journal.claim(k)
   for(const [k] of missions)journal.claim(k)
  }else{
   if(missions.some(([k,,n])=>!s.daily.claimed.includes(k)&&s.daily[k]>=n)){
    renderDaily()
    for(const button of document.querySelectorAll('#missions button:not(:disabled)'))button.click()
   }
  }
  claimDailyAll();claimWeek()
 }
 function upgrade(){
  const before=s.gold
  // Buy at most one oven and one helper per minute. No trading or property.
  if(batches%2===0){
   if(s.workers<100&&s.gold>=workerCost()){s.gold-=workerCost();s.workers++;xp(10)}
   if(s.ovenLevel<100&&s.gold>=ovenCost()){s.gold-=ovenCost();s.ovenLevel++;xp(10)}
  }
  if(signatureReady()&&s.gold>=roomCost()){
   check(expandBakery(),'expand')
   milestones.push([Math.round((now-start)/1000),'room',s.room])
  }
  upgrades+=before-s.gold
  if(batches%10===0){
   friendAlbum.earn(s);friendAlbum.draw()
   const buy=[...document.querySelectorAll('.friendCard .friendAction:enabled')].find(b=>!s.unlockedSkins.includes(Number(b.closest('article').dataset.id)))
   if(buy){
    const goldBefore=s.gold
    buy.click()
    unlockCost+=goldBefore-s.gold
    milestones.push([Math.round((now-start)/1000),'baker',s.skin])
    s.skin=0
   }
  }
 }
 function bake(){
  const r=signatureRow()
  const pick=p4&&!s.daily.picked
  const sig=r&&!signatureReady()&&s.ovenLevel>=RECIPES[r[4]][4]
  const visitor=p4&&!s.daily.served?s.orderKind.indexOf(6):-1
  let slot=-1
  if(pick)check(initKitchen(s.daily.pick),'pick')
  else if(sig)check(startSignature(),'signature')
  else{
   slot=visitor>=0?visitor:batches%3
   const o=order(slot)
   if(o.type===5)large++
   if(o.type===6)festivalCount++
   check(acceptOrder(slot,o.id)&&initKitchen(o.i,slot),'order')
  }
  s.mix=kitchenNeeds()
  const skilled=batches%3!==2
  check(kitchenAction(now),'ingredients')
  for(let n=0;n<24&&s.kitchenStage===1;n++)kitchenAction(now+(n<2?600:2000))
  for(let n=0;n<shapeGoal();n++)kitchenAction(now+4000)
  now+=6100
  check(kitchenAction(now),'oven')
  const {start:from,end}=s.job
  if(skilled)festival.controlHeat(from+(end-from)*.75)
  advanceTo(end+150)
  const before=s.gold,orders=s.orders,guest=slot<0?null:order(slot)
  check(finishWork(now,festival.target()),'finish')
  const n=total()
  if(guest&&orders===s.orders)shortfalls.push({type:guest.type,need:guest.qty,made:n})
  gold(growth.sale());s.sold+=n;s.daily.sell+=n;s.stock.fill(0);xp(Math.min(n,1000))
  work+=s.gold-before
  batches++
  claim();upgrade()
 }
 function record(label){
  const rewards=s.earned-passive-work
  check(s.gold===s.earned-upgrades-unlockCost,'cash reconciliation')
  samples.push({label,earned:s.earned,passive,work,rewards,upgrades,unlockCost,gold:s.gold,
   room:s.room,oven:s.ovenLevel,helpers:s.workers,bakers:s.unlockedSkins.length,orders:s.orders,next:roomCost()})
 }
 for(let d=0;d<30;d++){
  const t=start+d*dayMs
  advanceTo(t)
  check(festival.checkIn(new Date(),.5),'check-in')
  for(let j=1;j<=(d?30:120);j++){
   bake();advanceTo(t+j*30000)
   if(!d&&[10,30,60,120].includes(j))record(j/2+'m')
  }
  advanceTo(t+dayMs-1)
  if([1,7,30].includes(d+1))record((d+1)+'d')
 }
 const combination=[]
 // Repeat an identical workload with individual passives and deliberate switches.
 for(const level of [0,550])for(const mode of ['starter','yield','sale','royal','switch']){
  s=fresh();s.unlockedSkins=[0,8,13,14];s.sound=false
  for(const id of s.unlockedSkins){growth.recruit(id);s.crew[id].xp=level}
  let units=0,vips=0
  for(let id=20;id<40;id++){
   s.skin=mode==='royal'||mode==='switch'?14:0
   s.orderIds[0]=id;newOrder(0)
   if(order(0).type===2)vips++
   s.skin=mode==='yield'||mode==='switch'?13:0
   initKitchen(0);units+=specialYield()
  }
  s.stock[0]=units;s.skin=mode==='sale'||mode==='switch'?8:0
  combination.push([level,mode,units,growth.sale(),vips])
 }
 return {samples,milestones,batches,large,festivalCount,shortfalls,combination}
}
async function run(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const p=await browser.newPage({timezoneId:'Asia/Seoul',serviceWorkers:'block'})
  await p.route(/^https?:/,route=>route.abort())
  if(process.argv.includes('--baseline'))await p.route('file://**',route=>{
   const file=basename(new URL(route.request().url()).pathname)
   if(file==='ready.js'||!/^(index\.html|[\w-]+\.(js|css))$/.test(file))return route.continue()
   const body=execFileSync('git',['show','5d0f7fd:'+file],{maxBuffer:16000000,windowsHide:true})
   return route.fulfill({body,contentType:(file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':'text/html')+';charset=utf-8'})
  })
  await p.goto(pathToFileURL(join(__dirname,'index.html')).href);await require('./tools/first-visit.cjs')(p)
  for(const sel of ['#pickLanguage button[lang=ko]','#welcomeDone','#trial','#tutorialSkip'])await p.click(sel)
  const result=await p.evaluate(simulate)
  assert.equal(result.samples.length,7)
  assert.equal(result.batches,990)
  console.log(JSON.stringify(result))
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
