// First-week goals use existing save scopes; the guest ledger stays in memory.
const bakerPath=(()=>{
 const tr=(...labels)=>labels[li()]
 const targets=[1,3,3,1,2,2],prizes=[30,100,150,100,0,0]
 const tasks=[
  ['첫 직원 고용','Hire your first helper','Наймите помощника'],
  ['주문 3회 납품','Deliver 3 orders','Выполните 3 заказа'],
  ['완벽 제빵 3회','3 perfect bakes','3 идеальные выпечки'],
  ['내 방에 가구 놓기','Place furniture','Поставьте мебель'],
  ['다락방 확장','Expand your attic','Расширьте мансарду'],
  ['새 햄찌 해금','Unlock a baker','Откройте хомячка']
 ]
 const fresh=()=>({step:0,perfect:0,placed:false,bond:{}})
 function restore(raw,b){
  const v=raw.path||{},m=b.path=fresh()
  m.step=int(v.step,0,tasks.length)
  m.perfect=int(v.perfect,0,3)
  m.placed=v.placed===true||(!raw.path&&Array.isArray(raw.home?.items)&&raw.home.items.join()!=='0,2,-1,-1'&&raw.home.items.some(i=>Number.isInteger(i)&&i>=0))
  for(const id of b.unlockedSkins)if(v.bond?.[id])m.bond[id]=int(v.bond[id],0,30)
  return b
 }
 const progress=i=>[s.workers,s.orders,s.path.perfect,Number(s.path.placed),s.home.level,s.unlockedSkins.length][i]
 function prize(i){
  return prizes[i]? '+'+prizes[i]+' G':i===4?tr('왕관 장식','Crown decor','Корона'):festival.label(9)
 }
 const funds=(amount)=>Math.max(0,amount-s.gold)
 const short=n=>tr('부족 ','Need ','Не хватает ')+fmt(funds(n))+' G'
 function orders(){
  if(s.kitchenStage===4||s.job?.mode==='special'||s.kitchenRecipe>=0&&s.kitchenStage<5&&(s.activeOrder>=0||activeSignature()))home.navigate('orders',1)
  else home.navigate('orders')
 }
 function route(i){
  if(!i){if(s.gold<workerCost())orders();else home.navigate('bakery',1);return}
  if(i===3||i===4){home.navigate('attic');return}
  if(i===5){home.navigate('collect');return}
  orders()
 }
 function claim(i){
  if(i!==s.path.step||i>=tasks.length||progress(i)<targets[i]||s.gold>LIMIT-prizes[i])return false
  if(!markOnce('growth',String(i+1))){
   // A restored backup must not replay a paid milestone.
   const already=Number(scopeLedger('growth'))
   if(Number.isInteger(already)&&already>i&&already<=targets.length)s.path.step=already
   return false
  }
  s.path.step++
  if(prizes[i])gold(prizes[i])
  if(i===5)s.fest.title=9
  showCelebrate('🏅',tr(...tasks[i]),prize(i))
  return true
 }
 function details(i){
  if(i===0&&!s.workers)return tr('고용 비용 ','Cost ','Цена ')+fmt(workerCost())+' G'+(funds(workerCost())?' · '+short(workerCost()):'')
  if(i===4&&s.home.level<2)return funds(800)?short(800):'800 G'
  if(i===5&&s.unlockedSkins.length===1)return tr('첫 목표 · 주문 ','First goal · Orders ','Заказы ')+Math.min(5,s.orders)+'/5 · '+fmt(Math.min(s.gold,10000))+'/10,000 G'
  return Math.min(progress(i),targets[i])+'/'+targets[i]
 }
 function draw(){
  if(!home.active)return
  document.body.classList.toggle('inAttic',tab==='attic')
  document.body.classList.toggle('inBakery',tab==='bakery'&&!$('bakery').classList.contains('subpage'))
  if(tab==='attic'){
   const amt=800*s.home.level
   set('roomBudget',s.home.level<3&&funds(amt)?short(amt):'')
   const points=s.path.bond[s.skin]||0
   set('bondLabel',tr('친밀도 ','Bond ','Дружба ')+points+'/30')
  }
  if(tab!=='bakery'||$('bakery').classList.contains('subpage'))return
  const i=s.path.step,box=$('goalCard')
  box.hidden=i>=tasks.length||!$('lesson').hidden
  if(box.hidden)return
  const ready=progress(i)>=targets[i]
  set('goalLabel',tr(...tasks[i])+' · '+prize(i))
  set('goalProgress',details(i))
  set('goalAct',ready?t('claim'):i===0&&funds(workerCost())?tr('주문','Orders','Заказы'):tr('이동','Go','Перейти'))
  $('goalAct').onclick=()=>{
   if(i!==s.path.step)return
   if(ready)act(()=>claim(i))
   else route(i)
  }
 }
 function graduation(){
  home.navigate('bakery')
  const panel=$('nextSteps')
  panel.hidden=false
  set('nextGoal',tr('집 확장 · ','Attic upgrade · ','Расширение · ')+(s.home.level===3?tr('완료','Done','Готово'):funds(s.home.level*800)?short(s.home.level*800):tr('확장 가능','Ready','Доступно')))
  set('nextDelivery',tr('다음 주문 받기','Next order','Следующий заказ'))
  set('seeRoom',tr('내 방 보기','My room','Моя комната'))
  for(const [id,go] of [['nextDelivery',orders],['seeRoom',()=>home.navigate('attic')]]){
   $(id).onclick=()=>{$('celebrate').hidden=true;go()}
  }
 }
 function baked(skilled){
  if(skilled)s.path.perfect=Math.min(3,s.path.perfect+1)
  s.path.bond[s.skin]=Math.min(30,(s.path.bond[s.skin]||0)+1)
 }
 function room(area,ham){
  if(s.path.step>=5)area.append(itemArt('icons','crown'))
  const pet=node('button','pet')
  pet.setAttribute('aria-label',tr('햄찌 쓰다듬기','Pet your baker','Погладить'))
  area.append(pet)
  pet.onclick=()=>{
   if(ham.dataset.play)return
   ham.dataset.play='yes'
   const reward=window.v50Files['hamsters/'+s.skin+'/celebrate']
   const idle=ham.src
   ham.src=reward||idle
   const msg=node('span','petNote',tr('같이 구워요!','Let’s bake!','Печём вместе!'))
   if(s.path.bond[s.skin]>=10)msg.textContent=tr('오늘도 기다렸어요!','I missed you!','Я скучал!')
   area.append(msg)
   setTimeout(()=>{ham.src=idle;delete ham.dataset.play;msg.remove()},1600)
  }
 }
 // Only fresh handmade VIP orders earn a tip. No penalty on expiry.
 function tip(slot,now){
  const id=s.orderIds[slot]
  if(guestType(id)!==2)return 0
  return Math.max(0,Math.ceil((s.orderDue[slot]-orderLimit(slot,id)+45000-now)/1000))
 }
 const tipGold=o=>Math.round(o.reward*.5)
 function vip(row,k,now){
  const sec=tip(k,now),el=row.querySelector('.vipTime')
  if(!el)return
  const text=sec?tr('수제 납품 팁 ','Handmade tip ','Чаевые ')+ '+'+fmt(tipGold(order(k,now)))+' G · '+sec+'s':''
  if(el.textContent!==text)el.textContent=text
  el.hidden=!sec
 }
 function guideCup(card,i){
  if(i!==0||contestEligible(i))return
  const btn=node('button','quiet wide')
  const needsSeal=!signatureReady()&&s.room===1
  btn.textContent=needsSeal?tr('특별한 빵 만들기','Bake a signature bread','Испечь фирменный хлеб'):tr('빵집 확장하기','Expand bakery','Расширить пекарню')
  btn.onclick=()=>{
   if(s.job||s.kitchenStage===4||s.kitchenRecipe>=0&&s.kitchenStage<5)home.navigate('orders',1)
   else if(needsSeal&&!$('signatureStart').disabled)$('signatureStart').click()
   else home.navigate('bakery',3)
  }
  card.append(btn)
 }
 function motion(){
  if(s.kitchenRecipe<0||s.kitchenStage<1||s.kitchenStage>2)return ''
  if(s.kitchenStage===1)return tr('그림을 좌우로 밀어 반죽하거나 버튼을 눌러요.','Swipe across the dough or tap.','Проведите по тесту или нажмите.')
  if(s.kitchenHits>=shapeGoal())return t('bakeOrder')
  const verbs=[
   ['말기','Roll','Свернуть'],['칼집 내기','Score','Надрезать'],['꼬기','Twist','Скрутить'],['접기','Fold','Сложить'],['글레이즈','Glaze','Глазурь'],['크림 짜기','Pipe','Крем'],['고리 만들기','Shape ring','Кольцо'],['칩 얹기','Add chips','Посыпать'],['격자 엮기','Weave','Сплести'],['딸기 얹기','Add berries','Ягоды']
  ]
  return tr(...verbs[s.kitchenRecipe])+' · '+(s.kitchenRecipe%2?'↕':'↔')+' '+tr('그림을 밀거나 버튼을 눌러요.','Swipe or tap.','Проведите или нажмите.')
 }
 function wire(){
  const art=$('workArt')
  let start=null
  art.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||![1,2].includes(s.kitchenStage)||s.job)return
   start={id:e.pointerId,x:e.clientX,y:e.clientY,stage:s.kitchenStage}
   art.setPointerCapture(e.pointerId)
  })
  art.addEventListener('pointercancel',()=>start=null)
  art.addEventListener('pointerup',e=>{
   if(!start||start.id!==e.pointerId)return
   const a=start;start=null
   if(s.kitchenStage!==a.stage||s.job||a.stage===2&&s.kitchenHits>=shapeGoal())return
   const dx=Math.abs(e.clientX-a.x),dy=Math.abs(e.clientY-a.y)
   if(a.stage===2&&s.kitchenRecipe%2?dy>24&&dy>dx:dx>24&&dx>dy){
    act(kitchenAction);sound('tap')
   }
  })
 }
 return {fresh,restore,draw,graduation,baked,room,claim,tip,tipGold,vip,guideCup,orders,wire,motion,short}
})()
