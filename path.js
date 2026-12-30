// First-week goals use existing save scopes; the guest ledger stays in memory.
const bakerPath=(()=>{
 const tr=(...labels)=>labels[li()]
 const targets=[1,3,3,1,2,2],prizes=[30,100,150,100,0,0]
 const tasks=[
  ['첫 친구 만나기','Meet a helper','Встретьте друга'],
  ['주문 3회 납품','Deliver 3 orders','Выполните 3 заказа'],
  ['완벽 제빵 3회','3 perfect bakes','3 идеальные выпечки'],
  ['내 방에 가구 놓기','Place furniture','Поставьте мебель'],
  ['다락방 확장','Expand your attic','Расширьте мансарду'],
  ['새 햄찌 해금','Unlock a baker','Откройте хомячка']
 ]
 const fresh=()=>({step:0,perfect:0,placed:false,bond:{},theme:-1,flavor:-1,mastery:[]})
 function restore(raw,b){
  const v=raw.path||{},m=b.path=fresh()
  m.flavor=[2,4,5,6].includes(v.flavor)?v.flavor:-1
  m.theme=Number.isInteger(v.theme)&&v.theme>=0&&v.theme<=4?v.theme:-1
  m.mastery=RECIPES.map((_,i)=>int(v.mastery?.[i],0,10))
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
  if(i===5){if(s.orders<5||s.gold<1000)orders();else home.navigate('collect');return}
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
  if(i===0&&!s.workers)return tr('초대 비용 ','Cost ','Цена ')+fmt(workerCost())+' G'+(funds(workerCost())?' · '+short(workerCost()):'')
  if(i===4&&s.home.level<2)return funds(memories.roomCost())?short(memories.roomCost()):fmt(memories.roomCost())+' G'
  if(i===5&&s.unlockedSkins.length===1)return tr('첫 목표 · 주문 ','First goal · Orders ','Заказы ')+Math.min(5,s.orders)+'/5 · '+fmt(Math.min(s.gold,1000))+'/1,000 G'
  return Math.min(progress(i),targets[i])+'/'+targets[i]
 }
 function draw(){
  if(!home.active)return
  document.body.classList.toggle('inAttic',tab==='attic')
  document.body.classList.toggle('inBakery',tab==='bakery'&&!$('bakery').classList.contains('subpage'))
  if(tab==='attic'){
   const amt=memories.roomCost()
   set('roomBudget',s.home.level<3&&funds(amt)?short(amt):'')
   const points=s.path.bond[s.skin]||0
   set('bondLabel',tr('친밀도 ','Bond ','Дружба ')+points+'/30 · '+tr('수제','Craft','Вручную')+' +'+Math.floor(points/10)*5+'%')
  }
  if(tab!=='bakery'||$('bakery').classList.contains('subpage'))return
  const i=s.path.step,box=$('goalCard')
  const late=i>=tasks.length
  box.hidden=!$('lesson').hidden
  if(late&&!box.hidden){
   const n=s.empire.renovations,expand=n<20&&(!n||s.empire.compWins.every(x=>x===3))
   const cup=s.empire.compWins.findIndex(x=>x<3)
   const recipe=RECIPES.findIndex((_,k)=>mastery(k)<10)
   if(!expand&&cup<0&&recipe<0){box.hidden=true;return}
   set('goalLabel',expand?tr(...shops[tier()+1]):cup>=0?name(COMPETITIONS[cup]):name(RECIPES[recipe]))
   set('goalProgress',expand?tr('리모델링 ','Remodel ','Ремонт ')+n+'/'+milestones[tier()+1]+' · '+formatGold(renovationCost()):cup>=0?('★ '+s.empire.compWins[cup]+'/3 · '+s.empire.compBest[cup]+'/1000'):badge(recipe))
   set('goalAct',tr('이동','Go','Перейти'))
   $('goalAct').onclick=()=>expand?home.navigate('bakery',3):cup>=0?home.navigate('contest'):orders()
   return
  }
  if(box.hidden)return
  const ready=progress(i)>=targets[i]
  set('goalLabel',tr(...tasks[i])+' · '+prize(i))
  set('goalProgress',details(i))
  set('goalAct',ready?t('claim'):i===0&&funds(workerCost())||i===5&&(s.orders<5||s.gold<1000)?tr('주문','Orders','Заказы'):tr('이동','Go','Перейти'))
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
  const hire=!s.workers&&s.gold>=workerCost()
  set('nextGoal',hire?tr('첫 친구를 초대해 한 번에 더 많이 구워요','Invite a helper to bake more per batch','Пригласите друга, чтобы печь больше за раз'):tr('다음 목표 · 주문 3회 납품','Next · Deliver 3 orders','Цель · 3 заказа'))
  $('nextHire').hidden=!hire
  set('nextHire',tr('첫 친구 만나기','Meet a helper','Встретить друга')+' · '+formatGold(workerCost()))
  $('nextHire').onclick=()=>{$('celebrate').hidden=true;home.navigate('bakery',1)}
  set('nextDelivery',tr('다음 주문 받기','Next order','Следующий заказ'))
  $('nextDelivery').onclick=()=>{$('celebrate').hidden=true;orders()}
 }
 function baked(skilled,i,baker=s.skin){
  if(skilled&&RECIPES[i])s.path.mastery[i]=Math.min(10,mastery(i)+1)
  if(skilled)s.path.perfect=Math.min(3,s.path.perfect+1)
  s.path.bond[baker]=Math.min(30,(s.path.bond[baker]||0)+1)
  return growth.award(baker,i,true,skilled)
 }
 function room(area,ham){
  if(s.path.step>=5)area.append(itemArt('icons','crown'))
  const pet=node('button','pet')
  pet.setAttribute('aria-label',tr('햄찌 쓰다듬기','Pet your baker','Погладить'))
  area.append(pet)
  pet.onclick=()=>{
   if(ham.dataset.play)return
   if(s.skin===0)act(memories.pet)
   ham.dataset.play='yes';ham.dataset.bond=String(Math.floor((s.path.bond[s.skin]||0)/10))
   const reward=window.v50Files['hamsters/'+s.skin+'/celebrate']
   const idle=ham.src
   ham.src=reward||idle
   const msg=node('span','petNote',growth.message(s.skin))
   area.append(msg)
   setTimeout(()=>{ham.src=idle;delete ham.dataset.play;msg.remove()},1600)
  }
 }
 // Only fresh handmade VIP orders earn a tip. No penalty on expiry.
 function tip(slot,now){
  if(s.orderKind[slot]!==2||s.orderState[slot]!=='ACCEPTED'||!s.calm[slot]&&s.orderDue[slot]<=now)return 0
  return Math.max(0,Math.ceil((s.acceptedAt[slot]+45000-now)/1000))
 }
 const tipGold=o=>Math.round(o.reward*.5*(100+shopRep.bonus(s.memories.counter.rep))/100)
 function vip(row,k,now){
  const sec=tip(k,now),el=row.querySelector('.vipTime')
  if(!el)return
  const text=sec?tr('수제 납품 팁 ','Handmade tip ','Чаевые ')+ '+'+fmt(tipGold(order(k,now)))+' G · '+sec+'s':''
  if(el.textContent!==text)el.textContent=text
  el.hidden=!sec
 }
 // The popup reads the same thresholds as enterCompetition. Only an explicit
 // tap on an available entry button may debit the fee.
 function cupTarget(id){
  const el=$(id)
  if(!el)return
  document.querySelectorAll('.cupTarget').forEach(n=>n.classList.remove('cupTarget'))
  const target=el.disabled?el.closest('.line,.signature-card')||el:el
  if(target.tagName!=='BUTTON')target.tabIndex=-1
  target.focus({preventScroll:true})
  target.scrollIntoView({block:'center',behavior:'instant'})
  target.classList.add('cupTarget')
  setTimeout(()=>target.classList.remove('cupTarget'),2700)
 }
 function cupStep(key){
  if(key==='fee')return 'earn'
  if(key==='oven')return 'oven'
  if(key==='room'||signatureReady())return 'expand'
  if(s.fest.batch.parcel||s.kitchenRecipe>=0&&s.kitchenStage<5)return 'resume'
  const r=signatureRow()
  if(r&&s.ovenLevel<RECIPES[r[4]][4])return 'oven'
  return s.job?'job':'seal'
 }
 function prepareCup(step){
  if(step==='earn'||step==='resume')return home.navigate('orders')
  if(step==='job'){home.navigate('bakery');return storefront.openStation('oven')}
  home.navigate('bakery',step==='oven'?1:3)
  cupTarget({oven:'upgrade',seal:'signatureStart',expand:'expand'}[step])
 }
 function cupHelp(i){
  if(document.querySelector('dialog[open]')||!$('celebrate').hidden)return
  const owner=s,dialog=node('dialog','shopSheet cupHelp'),wrap=node('div','shopCard')
  const head=node('div','stationHead'),title=node('h2','',name(COMPETITIONS[i]))
  title.id='cupTitle'
  const close=node('button','stationClose','×')
  close.setAttribute('aria-label',tr('닫기','Close','Закрыть'))
  close.onclick=()=>dialog.close()
  head.append(artImage(window.v50Files['competitions/'+i]),title,close)
  const intro=node('p','cupIntro',tr('아직 참가할 수 없어요','Not ready to enter yet','Пока нельзя участвовать'))
  intro.id='cupIntro'
  wrap.append(head,intro)
  const actions={
   earn:tr('골드 벌기','Earn gold','Заработать'),
   oven:tr('오븐 강화','Upgrade oven','Улучшить печь'),
   expand:tr('빵집 확장','Expand shop','Расширить'),
   resume:tr('이어서 만들기','Resume bake','Продолжить'),
   job:tr('오븐 확인','Check oven','К печи'),
   seal:tr('인증 받기','Bake signature','За печатью')
  }
  const names={
   room:tr('빵집 확장 단계','Shop level','Уровень пекарни'),
   seals:t('sigCount'),oven:tr('오븐 레벨','Oven level','Уровень печи'),fee:t('competitionEntry')
  }
  for(const [key,have,need] of contestRequirements(i)){
   const ready=have>=need
   const row=node('div','cupCondition'+(ready?' ready':''))
   row.dataset.need=key
   const info=node('div','')
   const value=key==='fee'?fmt(have)+' / '+fmt(need)+' G':have+' / '+need
   info.append(node('strong','',names[key]),node('span','',value))
   row.append(info)
   if(ready){
    row.append(node('b','cupMet','✓ '+tr('충족','Met','Готово')))
   }else if(!s.empire.contest){
    if(key==='fee')info.append(node('small','',short(need)))
    if(key==='seals'){
     const r=signatureRow()
     if(signatureReady())info.append(node('small','',tr('확장 후 다음 빵을 만들어요','Expand for the next recipe','Расширьтесь для нового рецепта')))
     else if(r)info.append(node('small','',name(r)+' · '+t('needOven')+' '+RECIPES[r[4]][4]))
    }
    if(key==='room'&&!signatureReady()&&signatureRow())info.append(node('small','',tr('먼저 특별한 빵을 완성해요','Bake the signature first','Сначала фирменный хлеб')))
    if(key==='room'&&signatureReady())info.append(node('small','',tr('다음 확장 ','Next level ','Расширение ')+fmt(roomCost())+' G'))
    if(key==='oven')info.append(node('small','',tr('다음 강화 ','Next level ','Улучшение ')+fmt(ovenCost())+' G'))
    const step=cupStep(key)
    const go=node('button','cupGo',actions[step]+' ›')
    go.setAttribute('aria-label',names[key]+' · '+actions[step])
    go.onclick=()=>{
     if(!dialog.open||s!==owner)return
     dialog.close()
     prepareCup(step)
    }
    row.append(go)
   }
   wrap.append(row)
  }
  const back=node('button','cupBack',tr('대회 목록으로','Back to contests','К списку конкурсов'))
  back.onclick=close.onclick
  if(s.empire.contest){
   intro.textContent=tr('진행 중인 대회를 먼저 마쳐요','Finish the current contest first','Сначала завершите текущий конкурс')
   back.textContent=tr('진행 중인 대회로','Return to contest','Вернуться к конкурсу')
   back.onclick=()=>{dialog.close();if(s.empire.contest)cupTarget('contestArena')}
  }
  wrap.append(back)
  dialog.append(wrap)
  dialog.setAttribute('aria-labelledby',title.id)
  dialog.setAttribute('aria-describedby',intro.id)
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  dialog.onclose=()=>dialog.remove()
  document.body.append(dialog)
  dialog.showModal()
  dialog.scrollTop=0
 }
 function guideCup(card,i){
  card.dataset.event=i
  const price=COMPETITIONS[i][5],locked=!contestEligible(i),shortFee=s.gold<price
  const busy=!!s.empire.contest,explain=locked||shortFee
  const label=locked?t('competitionLocked'):shortFee?tr('참가비 부족','Need more gold','Не хватает золота'):busy?t('contestBusy'):t('contestStart')
  const btn=node('button','buy',label)
  if(explain){
   btn.classList.add('cupLock')
   btn.setAttribute('aria-haspopup','dialog')
   btn.textContent+=tr(' · 조건 보기 ›',' · Requirements ›',' · Условия ›')
   btn.onclick=()=>cupHelp(i)
  }else{
   btn.disabled=busy
   btn.onclick=()=>{
    let ok=false
    act(()=>{ok=enterCompetition(i)})
    if(ok)$('contestArena').scrollIntoView?.({block:'start',behavior:'auto'})
   }
  }
  if(i===0&&!locked){
   if(!shortFee)btn.textContent+=' · '+formatGold(price)
   card.prepend(btn)
  }else card.append(btn)
  if(i!==0||!locked)return
  const shortcut=node('button','quiet wide')
  const needsSeal=!signatureReady()&&s.room===1
  shortcut.textContent=needsSeal?tr('특별한 빵 만들기','Bake a signature bread','Испечь фирменный хлеб'):tr('빵집 확장하기','Expand bakery','Расширить пекарню')
  shortcut.onclick=()=>{
   if(s.job||s.kitchenStage===4||s.kitchenRecipe>=0&&s.kitchenStage<5)home.navigate('orders',1)
   else if(needsSeal&&!$('signatureStart').disabled)$('signatureStart').click()
   else home.navigate('bakery',3)
  }
  shortcut.id='cupRoute';card.prepend(shortcut)
 }
 const techniques=['roll','cut','twist','fold','circle','hold','circle','dot','grid','dot']
 function preparation(i){
  if(i===5||i===9)return 'whisk'
  if(i===0||i===8)return 'roll'
  if(i===2)return 'rope'
  if(i===7)return 'press'
  return 'knead'
 }
 function shapeTask(){
  return s.kitchenRecipe===5?tr('꾹 눌러 반죽을 짜고 원이 차면 떼요','Hold to pipe batter, release at a full ring','Зажмите, чтобы налить тесто. Отпустите на полном круге'):studio.task()
 }
 function motion(){
  if(s.kitchenRecipe<0||s.kitchenStage<1||s.kitchenStage>2)return ''
  if(s.kitchenStage===2)return s.kitchenHits>=shapeGoal()?t('bakeOrder'):shapeTask()
  switch(preparation(s.kitchenRecipe)){
   case 'whisk':return tr('거품기로 원을 그려요','Whisk in circles','Взбивайте по кругу')
   case 'roll':return tr('밀대를 좌우로 밀어요','Roll side to side','Катайте скалку туда-сюда')
   case 'rope':return tr('좌우로 길게 늘려요','Roll into a rope','Раскатайте в жгут')
   case 'press':return tr('좌우로 눌러 펴요','Press and spread','Расплющите тесто')
   default:return tr('좌우로 밀고 접어요','Push and fold','Растяните и сложите')
  }
 }
 function track(){
  const b=$('friendTrack')
  b.hidden=s.unlockedSkins.includes(5)||!$('lesson').hidden
  if(b.hidden)return
  const can=s.orders>=5&&s.gold>=1000
  b.classList.toggle('available',can)
  set('friendTrack',name(FRIENDS[5])+' · '+(can?tr('해금하러 가기','Unlock','Открыть'):tr('주문 ','Orders ','Заказы ')+Math.min(s.orders,5)+'/5 · '+fmt(Math.min(s.gold,1000))+'/1,000 G')+' ›')
 }
 function wire(){
  $('friendTrack').onclick=()=>{home.navigate('collect');requestAnimationFrame(()=>document.querySelector('.friendCard[data-id="5"]')?.scrollIntoView({block:'center'}))}

  const art=$('workArt')
  let start=null
  // A swipe may continue back and forth across the dough without releasing.
  // Consume each segment once and never carry it into the next stage.
  const rubbing=()=>s.kitchenStage===1||s.kitchenStage===2&&s.kitchenRecipe===8
  function rub(a,e){
   const dx=e.clientX-a.x,dy=e.clientY-a.y
   const pie=a.stage===2
   if(pie&&s.kitchenHits>=shapeGoal())return
   // A curved stroke around the bowl counts once per half-turn. A straight
   // sweep still works with a thumb. Lock to one method until release.
   if(a.whisk&&!a.direction){
    const turn=rotate(a,e)
    if(!a.circular&&turn>=.55)a.circular=true
    if(a.circular){
     if(turn>=Math.PI-.18){
      a.turn=0;a.direction=0;a.x=e.clientX;a.y=e.clientY
      act(kitchenAction)
     }
     return
    }
   }
   const both=pie||s.kitchenRecipe===8
   const axis=both&&Math.abs(dy)>Math.abs(dx)?'y':'x'
   const delta=axis==='x'?dx:dy
   const dir=Math.sign(delta)
   if(axis===a.axis&&dir===a.direction){a.x=e.clientX;a.y=e.clientY;return}
   if(Math.abs(delta)<a.threshold||(!both&&Math.abs(dx)<=Math.abs(dy)))return
   a.axis=axis;a.direction=dir;a.x=e.clientX;a.y=e.clientY
   act(()=>{
    if(pie)s.fest.batch.hand=(s.fest.batch.hand||0)+1
    kitchenAction()
   })
  }
  function rotate(a,e){
   const x=e.clientX-a.cx,y=e.clientY-a.cy
   if(Math.hypot(x,y)<18){a.angle=undefined;a.turn=0;return 0}
   const angle=Math.atan2(y,x)
   if(a.angle!==undefined){
    const diff=angle-a.angle
    a.turn=(a.turn||0)+Math.atan2(Math.sin(diff),Math.cos(diff))
   }
   a.angle=angle
   return Math.abs(a.turn||0)
  }
  art.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||![1,2].includes(s.kitchenStage)||s.job||s.kitchenStage===2&&s.kitchenHits>=shapeGoal())return
   const box=art.getBoundingClientRect(),cx=box.left+box.width/2,cy=box.top+box.height/2
   // Short, deliberate thumb strokes on a phone. Keep the direction-change
   // guard so one long drag still counts once, including when it leaves the board.
   const thumb=rubbing()&&matchMedia('(max-width:600px) and (orientation:portrait)').matches
   if(rubbing()&&Math.hypot(e.clientX-cx,e.clientY-cy)>box.width*(thumb ? .47 : .43))return
   const threshold=Math.max(28,Math.min(box.width*.16,thumb?36:Infinity))
   start={id:e.pointerId,x:e.clientX,y:e.clientY,threshold,direction:0,batch:s.fest.batch,stage:s.kitchenStage,time:performance.now(),arc:0,cx,cy}
   start.whisk=start.stage===1&&preparation(s.kitchenRecipe)==='whisk'
   if(start.whisk)rotate(start,e)
   art.setPointerCapture(e.pointerId)
  })
  art.addEventListener('pointermove',e=>{
   const a=start
   if(!a||a.id!==e.pointerId||a.batch!==s.fest.batch||s.kitchenStage!==a.stage||s.job)return
   if(rubbing())return rub(a,e)
   if(a.stage!==2||techniques[s.kitchenRecipe]!=='circle')return
   a.arc=rotate(a,e)
  })
  for(const type of ['pointercancel','lostpointercapture'])art.addEventListener(type,e=>{
   if(start?.id===e.pointerId)start=null
  })
  art.addEventListener('touchstart',e=>{if(e.touches.length>1)start=null},{passive:true})
  art.addEventListener('pointerup',e=>{
   if(!start||start.id!==e.pointerId)return
   const a=start;start=null
   if(s.kitchenStage!==a.stage||a.batch!==s.fest.batch||s.job||a.stage===2&&s.kitchenHits>=shapeGoal())return

   if(rubbing()){
    if(!a.direction){
     rub(a,e)
     if(!a.direction&&a.stage!==1)workbench.hint('grid')
    }
    return
   }
   const dx=e.clientX-a.x,dy=e.clientY-a.y
   const technique=a.stage===2?techniques[s.kitchenRecipe]:''
   const custom=studio.action(e,a,art)
   // In the first lesson a short horizontal roll on the dough is also valid.
   const box=art.getBoundingClientRect()
   const assist=s.kitchenRecipe===0&&trainingBatch()&&Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>25&&
    Math.abs(a.x-box.left-box.width/2)<box.width*.32&&Math.abs(a.y-box.top-box.height/2)<box.height*.33
   if(custom||assist){
    act(()=>{
     workbench.stamp(e)
     // Each cut, deposit and chip leaves exactly one visible mark.
     const extra=s.kitchenRecipe===0&&!trainingBatch()&&s.kitchenHits+1<shapeGoal()
     if(custom)s.fest.batch.hand=(s.fest.batch.hand||0)+(extra?2:1)
     if(extra)s.kitchenHits++
     kitchenAction()
    })
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)art.animate([{scale:'.98'},{scale:'1'}],{duration:210})
   }else workbench.hint(technique)
  })
 }
 const milestones=[0,1,5,10,20]
 const shops=[['동네 빵집','Corner bakery','Пекарня'],['유럽 골목 빵집','Village bakery','Европейская пекарня'],['파리 디저트숍','Paris pâtisserie','Парижская кондитерская'],['호텔 베이커리','Grand hotel','Гранд-отель'],['왕실 베이커리','Royal bakery','Королевская пекарня']]
 const tier=()=>milestones.filter(n=>s.empire.renovations>=n).length-1
 const background=n=>n?'assets/v50/backgrounds/atelier-'+n+'.webp':window.v50Files['backgrounds/REAL_BACKGROUND']
 const backdrop=()=>background(s.path.theme>=0&&s.path.theme<=tier()?s.path.theme:tier())
 function remodel(){
  const n=s.empire.renovations,j=tier(),next=milestones[j+1],cost=renovationCost(),btn=$('renovationButton')
  btn.toggleAttribute('disabled',n>=20||s.gold<cost)
  set('renovationButton',n>=20?tr('완료','Max','Готово'):formatGold(cost))
  set('renovationCount',tr('직원 제빵 능력','Staff baking skill','Мастерство помощников')+' +'+Math.min(n,20)+'%')
  set('renovationEffect',next?tr(...shops[j+1])+' · '+n+'/'+next+(s.gold<cost?' · '+short(cost):''):tr('모든 배경 해금','All interiors unlocked','Все интерьеры открыты'))
  const list=$('shopStyles'),key=[lang,j,s.path.theme].join('/')
  if(list.dataset.key===key)return
  list.dataset.key=key
  list.replaceChildren(...shops.map((title,k)=>{
   const b=node('button','styleChoice'),img=new Image()
   img.loading='lazy';img.src=background(k);img.alt=''
   b.disabled=k>j;b.setAttribute('aria-pressed',String(img.getAttribute('src')===backdrop()))
   b.append(img,node('span','',tr(...title)+(b.disabled?' · '+milestones[k]:'')))
   b.onclick=()=>act(()=>{if(k<=tier()){s.path.theme=k;home.navigate('bakery')}})
   return b
  }))
 }
 function upgrade(){
  if(s.empire.renovations>=20||!spend(renovationCost()))return false
  s.empire.renovations++
  if(milestones.includes(s.empire.renovations)){
   s.path.theme=tier()
   home.navigate('bakery')
   showCelebrate('✨',tr(...shops[tier()]),specialLabel())
  }else msg('decorDone')
  return true
 }
 const special=o=>!(o.card>=0)&&tier()>0&&o.id%10===8
 // The first three indices also identify pre-P2 guests in saved orders.
 const customers=[
  {title:['일반 손님','Visitor','Гость'],line:['따뜻할 때 먹고 싶어요.','I love it warm.','Люблю тёплую выпечку.'],bread:[0,3],qty:3,seconds:90,pay:1},
  {title:['바쁜 직장인','Commuter','Клерк'],line:['기차를 타야 해요!','My train leaves soon!','Я спешу на поезд!'],bread:[6,1],qty:2,seconds:55,pay:1.2},
  {title:['VIP 손님','VIP','VIP'],line:['45초 안에 수제 납품하면 팁을 드릴게요.','Handmade in 45s earns a tip.','За ручную выпечку за 45 с дам чаевые.'],bread:[9,0],qty:5,seconds:105,pay:1.5},
  {title:['단골손님','Regular','Завсегдатай'],line:['늘 먹던 걸로 부탁해요.','My usual, please!','Мне как обычно!'],bread:[3,7],qty:4,seconds:115,pay:1.12},
  {title:['미식가','Food critic','Гурман'],line:['겉은 바삭하고 속은 촉촉하게!','Crisp outside, soft inside!','Хрустящую корочку и нежный мякиш!'],bread:[8,2],qty:2,seconds:80,pay:1.4},
  {title:['대량 주문','Caterer','Кейтеринг'],line:['우리 팀 간식이에요. 여러 번 구워도 돼요.','For the whole team. Several batches are fine.','Для всей команды. Можно печь в несколько партий.'],bread:[1,6],qty:9,seconds:180,pay:1.16},
  {title:['축제 손님','Festival guest','Гость фестиваля'],line:['축제 퍼레이드가 곧 시작해요!','The parade starts soon!','Скоро начнётся парад!'],bread:[4,5],qty:6,seconds:75,pay:1.65}
 ]
 function customer(kind){return customers[kind]}
 const ties={
  0:['꽃집 토끼 봄이의 동생','Bomi’s little sister','Младшая сестра Боми'],
  1:['도토와 함께 걷는 출근길','Walks to work with Doto','По пути на работу с Дото'],
  2:['몽글이와 책을 바꿔 읽어요','Trades books with Mongle','Меняются книгами с Монгли'],
  3:['몽글이와 물가에서 소풍','Picnics by the pond with Mongle','Пикники у пруда с Монгли'],
  4:['나비가 그려 준 수첩 표지','Nabi painted the journal cover','Обложка блокнота от Наби'],
  5:['곰돌이와 간식 모임','Snack club with Bruno','Клуб перекусов с Бруно'],
  6:['도토와 행진 연습','Parade practice with Doto','Репетиция парада с Дото'],
  27:['토리에게 꽃을 가르쳐 주는 언니','Teaches her little sister Tori about flowers','Учит младшую сестру Тори различать цветы'],
  28:['도토의 우표와 몽글이의 돛을 그려요','Paints Doto’s stamps and Mongle’s sail','Рисует марки Дото и парус Монгли'],
  29:['나비와 우표를 만들어요','Makes stamps with Nabi','Делает марки с Наби'],
  30:['곰돌이와 연못에서 놀아요','Plays at the pond with Bruno','Играет у пруда с Бруно']
 }
 function guestBond(id){
  return node('p','guestBond','♥ '+s.memories.counter.people[id].heart+' · '+tr(...ties[id]))
 }
 function guestBook(){
  const book=$('guestAlbum')
  const marker=JSON.stringify([s.memories.visits,s.memories.tori.rows,bakeryDays.week().day,s.memories.tori.breakfastSeen,day(),s.memories.counter.people.map(p=>p.heart)]);if(book.lang===lang&&book.dataset.marker===marker)return;book.dataset.marker=marker
  book.lang=lang
  let tales=$('tales')
  if(!tales){tales=node('div','');tales.id='tales';book.before(tales)}
  tales.replaceChildren();memories.history(tales)
  tales.append(node('p','',tr('빵을 건네면 대답 한 번에 ♥ 1씩, 최대 3을 더 받아요. 친해진 손님은 더 자주 찾아와요.','Earn 1 extra heart per reply, up to 3 on delivery. Close friends visit more often.','При выдаче заказа каждый ответ даёт ещё 1 сердце, до 3. Близкие друзья заходят чаще.')))
  book.replaceChildren(...customers.map((c,id)=>{
   const card=node('article','guestCard')
   const copy=node('div','')
   copy.append(node('strong','',id===0||id===3?counter.displayName(id):tr(...c.title)),guestBond(id),node('p','',tr(...c.line)),
    node('small','',tr('선호','Likes','Любит')+' · '+c.bread.map(i=>name(RECIPES[i])).join(' / ')))
   const src=window.v50Files['customers/'+id]
   if(src)card.append(artImage(src))
   else copy.style.gridColumn='1 / -1'
   card.append(copy)
   return card
  }),...Array.from({length:counter.total-counter.neighborStart},(_,i)=>{
   const id=counter.neighborStart+i,n=counter.neighbor(id)
   const card=node('article','guestCard'),copy=node('div','')
   copy.append(node('strong','',n.name+' · '+n.trait),guestBond(id),node('p','',n.story),
    node('small','',tr('선호','Likes','Любит')+' · '+n.food))
   const image=artImage('assets/guests/'+id+'-hello.webp')
   image.loading='lazy'
   card.append(image,copy)
   return card
  }))
 }
 function guestKind(id){
  // Keep the original commuter and VIP slots. Each lane advances by three.
  return [0,0,1,3,2,4,5,1,0,2,3,6,1,0,2,4,3,1,0,2][id%20]
 }
 function request(id,slot,kind){
  const c=customer(kind),level=Math.min(s.ovenLevel,RECIPES.length)
  // One VIP cake slot per 25 ticket IDs. Never replace an existing order.
  if(level===10&&kind===2&&id%25===19&&!s.orderRecipe.some((i,k)=>k!==slot&&i===9))return {i:9,qty:3}
  const menu=c.bread.filter(i=>i<level&&i!==9)
  const i=id<3||!menu.length?(id+slot)%level:menu[Math.floor(id/20)%menu.length]
  const qty=(id<3?3+id:c.qty+id%3)+Math.min(30,Math.floor(s.workers/3))
  return {i,qty}
 }
 const flavor=()=>[-1,2,4,5,6][tier()]
 const specialLabel=()=>tr(...[['단골','Regular','Гость'],['여행 작가','Travel writer','Путешественник'],['파리 미식가','Paris critic','Критик'],['호텔 셰프','Hotel chef','Шеф отеля'],['왕실 사절','Royal envoy','Посол']][tier()])+' · '+iname(flavor())+' '+tr('수제','Craft','Вручную')+' +'+tier()*25+'%'
 const mastery=i=>s.path.mastery[i]||0
 // Each variant uses an existing bread as its stock ID. The first perfect
 // bake unlocks it, including perfect bakes recorded before this update.
 const variants=[
  [6,'애플 크루아상','Apple croissant','Круассан с яблоком'],
  [2,'버터 바게트','Butter baguette','Багет с маслом'],
  [5,'쇼콜라 프레첼','Cocoa pretzel','Шоколадный крендель'],
  [4,'딸기 우유식빵','Strawberry milk loaf','Клубничный хлеб'],
  [5,'초코 베리 도넛','Chocolate berry donut','Пончик с шоколадом и ягодами'],
  [6,'사과 컵케이크','Apple cupcake','Яблочный капкейк'],
  [4,'베리 베이글','Berry bagel','Ягодный бейгл'],
  [5,'초코칩 쿠키','Chocolate chip cookie','Печенье с шоколадом'],
  [4,'베리 애플파이','Berry apple pie','Пирог с яблоками и ягодами'],
  [5,'딸기 쇼콜라 케이크','Chocolate strawberry cake','Шоколадно-клубничный торт']
 ]
 function variant(i){
  return mastery(i)>0?variants[i]:null
 }
 function secretName(i){return tr(...variants[i].slice(1))}
 function chooseSecret(i){
  if(!variant(i)||i>=s.ovenLevel||s.job||s.kitchenStage===4)return false
  if(s.kitchenRecipe>=0&&s.kitchenStage<5&&(s.activeOrder>=0||activeSignature()||s.kitchenStage>0||s.mix.some(Boolean))){
   if(!confirm(tr('진행 중인 반죽 대신 비밀 레시피를 시작할까요? 주문 시간은 계속 흘러요.','Replace this dough? The order timer keeps running.','Заменить тесто? Время заказа не остановится.')))return false
  }
  if(!initKitchen(i))return false
  s.fest.batch.secret=true
  home.navigate('orders',1)
  return true
 }
 function album(el,i){
  const known=!!variant(i)
  const detail=s.discovered[i]||known?badge(i):t('undiscovered')
  tile(el,name(RECIPES[i]),detail+(known?' · '+secretName(i)+' ›':''),RECIPES[i][0],
   known?()=>chooseSecret(i):null,!known||i>=s.ovenLevel||!!s.job||s.kitchenStage===4,false,known&&i===7?bakebook.chipThumb:s.discovered[i]||known?BREAD_ART[i]:null)
 }
 function badge(i){
  const n=mastery(i)
  return n>=10?tr('마스터','Master','Мастер'):tr('완벽 ','Perfect ','Идеально ')+n+'/10'
 }
 function premium(o){
  const baker=s.activeOrder>=0&&o.id===s.kitchenOrderId?growth.worker():s.skin
  return mastery(o.i)*2+Math.floor((s.path.bond[baker]||0)/10)*5+(special(o)?tier()*25:0)
 }
 const directions=['↑','↓','↙↘','↑→↓←','←→','↑','→↓←↑','↓↑','→↓','↗↖']
 function cue(){const seq=directions[s.kitchenRecipe]||'→';return seq[Math.floor(s.kitchenHits/2)%seq.length]}
 function stroke(dx,dy){
  if(Math.hypot(dx,dy)<25)return false
  if(s.kitchenStage===2&&s.kitchenRecipe===0&&-dy>Math.abs(dx))return true
  if(s.kitchenStage===1||trainingBatch())return Math.abs(dx)>Math.abs(dy)
  const angle=Math.atan2(dy,dx),target='→↘↓↙←↖↑↗'.indexOf(cue())*Math.PI/4
  return Math.cos(angle-target)>.85
 }
 function tastingPay(o){
  // Tori can also choose the same recipe in her later letter chapters.
  if(o.card!==2||o.i!==9)return 0
  const source=s.tasting.source
  if(source&&source.id===o.id&&source.card!==2)return 0
  if(s.activeOrder>=0&&s.kitchenOrderId===o.id&&s.fest.batch.tastingRate===false)return 0
  return 36
 }
 // Taper by successful delivery, not attempts. No skill/fever multiplication.
 // The first attic discount takes over at seven.
 const starterGrants=[0,80,60,40,20,15,15]
 function starterPay(o){
  if(!starterGrants[s.orders]||s.home.level!==1||s.room!==1)return 0
  if(o.i===9||o.card>=7||![0,1,3].includes(o.type)||special(o))return 0
  if(s.fest.batch.quick&&s.activeOrder>=0&&s.kitchenOrderId===o.id)return 0
  return starterGrants[s.orders]
 }
 function activeStarter(){
  const k=s.activeOrder
  if(k<0||!starterGrants[s.orders]||s.orderIds[k]!==s.kitchenOrderId)return 0
  return starterPay({id:s.kitchenOrderId,i:s.kitchenRecipe,type:s.orderKind[k],card:s.tasting.batch})
 }
 function quote(o,hand=false,perfect=false,hot=false,tip=0,skilled=perfect,payout){
  const extra=Math.round(o.reward*(Math.min(10,s.combo)*.025+(o.remain>=20000?.1:0)))
  // Round combo and speed together as before, then attribute only the actual increase.
  if(payout){
   const combo=Math.round(o.reward*(Math.min(10,s.combo)*.025))
   Object.assign(payout,{base:o.reward,combo,speed:extra-combo})
  }
  const craft=hand?craftPay(o,perfect,skilled,hot,payout):0
  const starter=hand&&perfect?starterPay(o):0
  if(payout)payout.starter=starter
  return o.reward+extra+craft+tip+starter
 }
 function estimate(row,k,now){
  const o=order(k,now),el=row.querySelector('.estimate')
  if(!el)return
  const waiting=o.state==='WAITING'
  if(waiting)o.remain=0
  const amount=quote(o,true,true,!!s.fest.fever||s.fest.chain===2,(waiting?o.type===2:tip(k,now))?tipGold(o):0)
  const line=tr('재고 납품 ','Stock now ','Сейчас ')+fmt(quote(o))+' G · '+tr('완벽 예상 ','Perfect ~','Идеально ~')+fmt(amount)+' G'
  if(el.textContent!==line)el.textContent=line
 }
 function taste(o){return o.card>=0?tastingMenu.taste(o.card):special(o)?flavor():o.i===0&&o.id===1?5:o.i===0&&o.id===2?4:-1}
 function dishArt(o){
  const flavor=taste(o)
  if(bakebook.chocolateChip(o.i,o.card,flavor))return artImage(bakebook.chipThumb)
  if(o.i===0&&flavor===5)return artImage('assets/renewal/choco.webp')
  const bread=artImage(o.i===9?bakebook.finishSrc(9,1):BREAD_ART[o.i])
  if(flavor<0)return bread
  const group=node('span','flavored')
  group.append(bread,itemArt('ingredients',flavor))
  return group
 }
 function dish(o){const k=taste(o);return bakebook.chocolateChip(o.i,o.card,k)?secretName(7):tastingMenu.label(o.card)||(k>=0?iname(k)+' ':'')+name(RECIPES[o.i])}
 return {customer,guestBook,guestKind,request,dishArt,variant,secretName,album,track,taste,dish,estimate,quote,starterPay,activeStarter,tastingPay,flavor,specialLabel,remodel,upgrade,backdrop,special,premium,badge,stroke,cue,fresh,restore,draw,graduation,baked,room,claim,tip,tipGold,vip,guideCup,cupTarget,orders,wire,motion,preparation,short}
})()
