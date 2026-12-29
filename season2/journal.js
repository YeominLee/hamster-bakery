// Daily tasks follow the existing local check-in day. Weekly tasks share the
// season's UTC clock. Neither clock depends on the display language.
const journal=(()=>{
 const tr=(...v)=>v[li()]
 const fresh=()=>({stamps:0,invitedId:-1,report:null,returnAt:0,lastReturn:0})
 const ordinal=date=>Math.floor(Date.parse(date+'T00:00:00Z')/86400000)
 function daily(date,oven){
  return {date,bake:0,sell:0,order:0,claimed:[],craft:0,match:0,
   pick:ordinal(date)%Math.min(oven,RECIPES.length),picked:false,invited:false,served:false,legacy:false}
 }
 function restore(a,b){
  const old=a.journal||{},j=b.journal=fresh(),d=a.daily||{},week=b.v4.week
  j.stamps=Number.isInteger(old.stamps)?int(old.stamps):b.checkDate?b.streak:0
  j.invitedId=int(old.invitedId,-1,99999999)
  j.returnAt=int(old.returnAt,0,Date.now())
  j.lastReturn=int(old.lastReturn,0,Date.now())
  const r=old.report
  if(r&&r.seconds>=60)j.report={at:int(r.at,0,Date.now()),seconds:int(r.seconds,0,28800),capped:r.capped===true,paid:int(r.paid),fees:int(r.fees),gross:int(r.gross)}
  const today=day()
  b.daily=daily(today,b.ovenLevel)
  if(d.date===today){
   const next=b.daily
   // Preserve the old three goals for the remainder of a pre-P4 save's day.
   next.legacy=!a.journal||d.legacy===true
   for(const k of ['bake','sell','order','craft','match'])next[k]=int(d[k])
   for(const k of ['picked','invited','served'])next[k]=d[k]===true
   if(Number.isInteger(d.pick)&&d.pick>=0&&d.pick<Math.min(b.ovenLevel,RECIPES.length))next.pick=d.pick
   next.claimed=['bake','sell','order','pick','visit'].filter(k=>Array.isArray(d.claimed)&&d.claimed.includes(k))
  }
  if(a.v4?.week?.id===week.id){
   for(const k of ['craft','perfect','picks'])week[k]=int(a.v4.week[k])
   week.special=a.v4.week.special===true
  }
  return b
 }
 function checkIn(){
  const j=s.journal
  j.stamps=int(j.stamps+1)
  return j.stamps%30===0?gold(dailyPay(500)):0
 }
 function complete(i,skilled){
  const d=s.daily,w=s.v4.week
  d.craft=int(d.craft+1);w.craft=int(w.craft+1)
  if(skilled)w.perfect=int(w.perfect+1)
  if(i===d.pick){
   if(!d.picked)w.picks=int(w.picks+1)
   d.picked=true;d.match=int(d.match+1)
  }
 }
 // Only change a *new* customer after delivery. Existing guests, the first
 // three tutorial slots and scheduled VIPs keep their terms.
 function invite(id,kind){
  const d=s.daily
  if(!d.picked||d.served||d.invited||id<3||kind===2||s.orderKind.includes(6))return kind
  d.invited=true;s.journal.invitedId=id
  return 6
 }
 function away(prev,now,secs,paid,fees,gross){
  if(now-prev<60000)return
  const j=s.journal
  j.report={at:now,seconds:Math.min(secs,28800),capped:now-prev>28800000,paid,fees,gross:Math.round(gross)}
  const last=Math.max(j.lastReturn,Number(scopeLedger('return')))
  if(j.returnAt<=last)j.returnAt=0
  if(now-prev>=72*3600000&&prev>=last&&!j.returnAt)j.returnAt=now
 }
 function canReturn(){
  const j=s.journal,last=scopeLedger('return')
  return !!j.returnAt&&last!==null&&j.returnAt-Math.max(Number(last),j.lastReturn)>=72*3600000
 }
 function task(k){
  const d=s.daily,w=s.v4.week
  if(k==='special'){
   const [label,n,goal]=[
    [tr('수제 주문 납품','Handmade deliveries','Заказы вручную'),w.orders,15],
    [tr('완벽 제빵','Perfect bakes','Идеальная выпечка'),w.perfect,7],
    [tr('오늘의 빵을 만든 날','Days baking the daily pick','Дней с выпечкой дня'),w.picks,3],
    [tr('직접 제빵','Handmade batches','Выпечка вручную'),w.craft,20]
   ][((Number(w.id)||0)%4+4)%4]
   return {label,n,goal,base:320}
  }
  if(k==='pick')return {label:name(RECIPES[d.pick]),n:+d.picked,goal:1,base:100}
  if(k==='visit')return {label:tr('축제 손님 수제 납품','Festival delivery by hand','Заказ гостя фестиваля вручную'),n:+d.served,goal:1,base:180}
  if(k==='return')return {n:+canReturn(),goal:1,base:400}
  const [,label,goal,base]=missions.find(m=>m[0]===k)
  const rotation=d.legacy?0:ordinal(d.date)%4
  if(rotation===1&&k==='bake')return {label:tr('직접 제빵','Handmade batches','Выпечка вручную'),n:d.craft,goal:3,base}
  if(rotation===2&&k==='sell')return {label:tr('오늘의 빵 수제 제작','Bake the daily pick','Приготовить выпечку дня'),n:d.match,goal:2,base}
  if(rotation===3&&k==='order')return {label:tr('주문 납품','Deliver orders','Выполнить заказы'),n:d.order,goal:3,base}
  return {label:t(label),n:d[k],goal,base}
 }
 function period(k){
  if(k==='special'||k==='weekly')return s.v4.week.id.padStart(10,'0')
  if(k==='return')return String(s.journal.returnAt).padStart(15,'0')
  return s.daily.date
 }
 function claimed(k){
  if(k==='special')return s.v4.week.special
  if(k==='return')return !canReturn()
  return s.daily.claimed.includes(k)
 }
 function allDone(){
  return missions.every(([k])=>claimed(k)||scopeLedger(k)===s.daily.date)
 }
 // Use the same read-only checks for the menu, the journal and reward actions.
 // Only the action can record a claim in the ledger.
 function canCheckIn(date=day()){
  return s.checkDate<date&&onceAvailable('attendance',date)
 }
 function canClaimDaily(date=day()){
  return s.daily.date===date&&s.v4.allDaily!==date&&allDone()&&s.gold<=LIMIT-dailyPay(250)&&onceAvailable('daily-all',date)
 }
 function canClaimWeek(points){
  return !s.v4.week.claimed&&points>=100&&s.gold<=LIMIT-500&&onceAvailable('weekly',period('weekly'))
 }
 function mission(k,details=task(k)){
  const {label,n,goal,base}=details,pay=dailyPay(base),p=period(k)
  const done=claimed(k)||!onceAvailable(k,p),ready=n>=goal
  return {label,n,goal,pay,p,done,ready,available:ready&&!done&&s.gold<=LIMIT-pay}
 }
 function rewards(points){
  const today=day(),attendance=canCheckIn(today),bonus=canClaimDaily(today),season=canClaimWeek(points)
  // Skip ledger reads for unfinished goals. Keep each eligible ID in the
  // daily view key so one payout crossing the gold cap refreshes its own row.
  function eligible(k){
   const info=task(k)
   return info.n>=info.goal&&mission(k,info).available
  }
  const goals=s.daily.date===today?['pick','visit',...missions.map(([k])=>k)].filter(eligible):[]
  return {attendance,bonus,season,goals,special:eligible('special')}
 }
 function claim(k,expected=period(k)){
  dailyRoll();rollWeek()
  if(expected!==period(k))return false
  const {available,pay}=mission(k)
  if(!available||!markOnce(k,expected))return false
  if(k==='special')s.v4.week.special=true
  else if(k==='return'){s.journal.lastReturn=s.journal.returnAt;s.journal.returnAt=0}
  else s.daily.claimed.push(k)
  gold(pay);xp(k==='special'?40:10);msg('reward');sound('reward')
  return true
 }
 function startPick(expected){
  if(s.daily.date!==expected)return
  // Never discard an accepted order, a signature or a partially mixed bowl.
  if(s.job||s.kitchenRecipe>=0&&s.kitchenStage<5&&
    (s.activeOrder>=0||activeSignature()||s.kitchenStage||s.mix.some(Boolean)||s.fest.batch.secret)){
   home.navigate(s.job?.mode==='normal'?'bakery':'orders',s.job?.mode==='normal'?0:1)
   return
  }
  if(initKitchen(s.daily.pick))home.navigate('orders',1)
 }
 function calendar(root){
  const n=s.journal.stamps,done=n?(n-1)%30+1:0
  set('stampCount',tr('누적 출석','Check-ins','Отметки')+' '+done+'/30 · +'+fmt(dailyPay(500))+' G')
  const grid=$('stampGrid')
  grid.replaceChildren()
  for(let i=1;i<=30;i++){
   const c=node('span',i<=done?'stamped':'',String(i))
   if(i===done)c.setAttribute('aria-current','true')
   grid.append(c)
  }
  set('stampHint',tr('빠진 날이 있어도 도장은 유지돼요. 30개마다 추가 보상!','Missed days keep your stamps. Bonus every 30 check-ins.','Отметки не сгорают. Бонус за каждые 30 посещений.'))
  root.setAttribute('aria-label',t('v4Calendar'))
 }
 function row(root,k){
  const {label,n,goal,pay,p,done,ready,available}=mission(k)
  const detail=Math.min(goal,n)+'/'+goal+' · +'+fmt(pay)+' G'
  const recipe=k==='pick'||(k==='sell'&&!s.daily.legacy&&ordinal(s.daily.date)%4===2)
  const action=done?t('claimed'):ready?t('claim'):recipe?tr('굽기','Bake','Печь'):k==='visit'?tr('주문','Orders','Заказы'):t('claim')
  line(root,label,detail,action,()=>{
   if(ready)claim(k,p)
   else if(recipe)startPick(p)
   else if(k==='visit')bakerPath.orders()
  },done||(ready?!available:!recipe&&k!=='visit'))
  const card=root.lastElementChild
  card.dataset.mission=k
  if(k==='pick'){
   const img=artImage(BREAD_ART[s.daily.pick])
   img.alt='';card.prepend(img)
   card.querySelector('.desc').prepend(node('small','',tr('오늘의 수제 빵','Daily bake','Выпечка дня')))
  }
  if(k==='visit'&&!ready){
   const here=s.orderKind.includes(6)
   card.querySelector('small').textContent=(here?tr('방문 중','Here now','Гость здесь'):s.daily.invited?tr('다음 축제 손님','Next festival guest','Следующий гость'):
    s.daily.picked?tr('납품 후 초대 · VIP 제외','After delivery · non-VIP','После заказа · кроме VIP'):
    tr('오늘의 빵 제작 후 주문 납품','Bake the pick, then deliver an order','Испеките блюдо дня и выполните заказ'))+' · +'+fmt(pay)+' G'
  }
 }
 function report(){
  const box=$('awaySummary'),r=s.journal.report
  box.replaceChildren(node('strong','',tr('최근 오프라인 수익','Last offline earnings','Доход за время отсутствия')))
  if(r){
   const time=Math.floor(r.seconds/60)+tr('분',' min',' мин')
   box.append(node('small','',(r.at?day(new Date(r.at))+' · ':'')+time+(r.capped?tr(' · 8시간 한도',' · 8h limit',' · лимит 8 ч'):'')),
    node('small','',tr('매출','Gross','Выручка')+' '+fmt(r.gross)+' G · '+tr('지출','Costs','Расходы')+' '+fmt(r.fees)+' G'),
    node('strong','',tr('지급 완료','Credited','Начислено')+' +'+fmt(r.paid)+' G'))
  }else box.append(node('small','',tr('1분 이상 자리를 비우면 최대 8시간까지 정산해요.','After 1 min away, earn up to 8 hours of income.','После минуты отсутствия доход начисляется максимум за 8 ч.')))
  if(canReturn()){
   const p=period('return')
   line(box,tr('72시간 복귀 선물','72h welcome gift','Подарок за возврат через 72 ч'),'+'+fmt(dailyPay(400))+' G',t('claim'),()=>claim('return',p),s.gold>LIMIT-dailyPay(400))
  }
 }
 function draw(){
  const el=$('missions'),pick=$('dailyPick'),extra=$('weeklySpecial')
  el.replaceChildren();pick.replaceChildren();extra.replaceChildren()
  row(pick,'pick');row(pick,'visit')
  for(const [k] of missions)row(el,k)
  row(extra,'special')
  report()
 }
 function wire(){
  $('nextFriend').onclick=()=>{
   const next=friendAlbum.next()
   if(!next)return
   home.navigate('collect',0)
   friendAlbum.inspect(next)
  }
  $('openDaily').onclick=()=>home.navigate('daily',canReturn()?1:0)
 }
 function links(){
  const show=document.body.classList.contains('inBakery')
  $('stats').classList.toggle('largeTotals',s.gold>=1e6||total()>=1e6)
  if(!show)return
  $('journeyLinks').hidden=!$('lesson').hidden
  const next=friendAlbum.next(),btn=$('nextFriend')
  btn.hidden=!next
  if(next){
   const n=s.friendGoals.includes(next.id)?next.target:Math.min(next.count(s),next.target)
   set('nextFriend',tr('다음','Next','Далее')+' · '+growth.nickname(next.id)+' '+n+'/'+next.target+' ›')
   const label=growth.nickname(next.id)+' · '+next.labels[li()]+' '+n+'/'+next.target
   if(btn.getAttribute('aria-label')!==label)btn.setAttribute('aria-label',label)
  }
  const gift=!!s.journal.returnAt&&canReturn()
  set('openDaily',gift?tr('복귀 선물','Welcome gift','Подарок'):s.checkDate!==day()?tr('오늘 출석','Check in','Отметиться'):tr('오늘의 빵','Daily bake','Выпечка дня'))
 }
 return {fresh,daily,restore,checkIn,complete,invite,away,claim,allDone,canClaimDaily,canClaimWeek,rewards,calendar,draw,links,wire}
})()
