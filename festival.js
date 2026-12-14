// Local rewards live in the active save, including when switching accounts.
const festival=(()=>{
 const tr=(...a)=>a[li()]
 const titles=[
  ['불꽃 제빵사','Fire baker','Мастер огня'],['베이커리 단장','Team captain','Капитан пекарни'],
  ['배달의 달인','Delivery ace','Мастер доставки'],['오븐 명장','Oven master','Мастер печи'],
  ['거리의 랜드마크','Local legend','Легенда города'],['레시피 수집가','Recipe collector','Знаток рецептов'],
  ['황금 손길','Golden touch','Золотые руки'],['새벽의 단골','Early bird','Ранняя пташка'],
  ['일곱 빛깔 파티셰','Seven-star pâtissier','Кондитер семи звёзд'],['햄찌의 단짝','Baker’s best friend','Лучший друг']
 ]
 const fresh=()=>({tickets:0,festivalDay:false,title:-1,trim:false,gift:0,heat:0,chain:0,fever:0})
 function restore(a,b){
  const v=a.fest||{}
  b.fest={tickets:int(v.tickets,0,15),festivalDay:v.festivalDay===true,title:Number.isInteger(v.title)?int(v.title,-1,9):-1,trim:v.trim===true,gift:int(v.gift),heat:int(v.heat,0,2),chain:int(v.chain,0,2),fever:int(v.fever,0,2)}
  if(!owns(b,b.fest.title))b.fest.title=-1
  return b
 }
 function owns(a,i){return i===9?a.path.step>=6:i===8?a.fest.festivalDay:a.claimedAchievements.includes(i)}
 const label=i=>titles[i][li()]
 const day7=()=>tr('7일마다 햄찌 해금 50% 할인권과 금빛 테두리·칭호를 받아요. 도전과제 완료 후 사용할 수 있어요.','Every 7 days: 50% off one baker after completing their goal, a gold frame and a title.','Каждые 7 дней — скидка 50% на хомячка после выполнения цели, рамка и титул.')
 const cash=()=>Math.max(10000,ROOM_COST[s.room-1]||0)
 function checkIn(now=new Date(),roll=Math.random()){
  const date=day(now)
  if(s.checkDate>=date)return false
  const y=new Date(now);y.setDate(y.getDate()-1)
  s.streak=s.checkDate===day(y)?s.streak+1:1
  s.checkDate=date
  s.v4.lastCheckGold=gold(20+Math.min(s.streak-1,6)*10)
  const f=s.fest,week=s.streak%7===0
  friendAlbum.earn(s)
  let extra=0,prize=''
  if(week){
   if(!f.festivalDay){f.title=8;f.trim=true}
   f.festivalDay=true
   if(s.unlockedSkins.length+f.tickets<FRIENDS.length){
    f.tickets++
    prize=tr('햄찌 해금 50% 할인권 · 출석 화면에서 사용','50% baker voucher · Redeem at check-in','Скидка 50% · календарь')
   }else extra=cash()
  }
  const surprise=Math.max(10,Math.round(10*s.room*s.room*[1,2,5][Math.min(2,Math.floor(roll*3))]))
  f.gift=gold(extra+surprise)
  xp(10);msg('reward')
  showCelebrate(week?'👑':'🎁',tr('연속 출석 ','Day ','День ')+s.streak,tr('기본 ','Base ','База ')+fmt(s.v4.lastCheckGold)+' G · '+tr('깜짝 보상 ','Surprise ','Сюрприз ')+fmt(f.gift)+' G '+prize)
  return true
 }
 function redeem(id){
  const f=s.fest
  if(!f.tickets)return false
  if(s.unlockedSkins.length===FRIENDS.length){
   if(s.gold>LIMIT-cash())return false
   gold(cash())
  }else{
   if(!Number.isInteger(id)||!FRIENDS[id]||s.unlockedSkins.includes(id))return false
   const offer=friendAlbum.offer(id)
   if(!offer?.eligible||!spend(offer.price))return false
   s.unlockedSkins.push(id);s.skin=id
  }
  f.tickets--;sound('reward');return true
 }
 function calendar(){
  const f=s.fest,root=$('v4Calendar'),today=s.checkDate===day(),y=new Date()
  y.setDate(y.getDate()-1)
  const completed=today?(s.streak-1)%7+1:s.checkDate===day(y)?s.streak%7:0
  root.replaceChildren()
  for(let i=1;i<=7;i++){
   const c=node('span','v4-day'+(i<=completed?' done':''))
   c.append(node('small','',tr(i+'일차','Day '+i,'День '+i)),node('b','',i<=completed?'✓':i===7?'★':'?'))
   root.append(c)
  }
  const box=$('giftChoices')
  box.replaceChildren(node('p','sub',day7()),node('p','sub',tr('매일 기본 골드 + 물음표 보상 · 모두 해금했다면 7일째 추가 골드 ','Daily gold + mystery bonus. All bakers owned? Day 7 extra: ','Золото и сюрприз каждый день. Если все открыты, бонус за 7 дней: ')+fmt(cash())+' G'))
  if(today&&f.gift)box.append(node('strong','',tr('오늘의 깜짝 보상 ','Today’s surprise ','Сюрприз дня ')+fmt(f.gift)+' G'))
  if(!f.tickets)return
  const sel=node('select','wide'),btn=node('button','buy wide')
  sel.setAttribute('aria-label',t('staffAlbum'))
  FRIENDS.forEach((r,i)=>{if(!s.unlockedSkins.includes(i))sel.add(new Option(name(r),String(i)))})
  const all=!sel.options.length
  box.append(node('h3','',tr('해금 할인권 × ','Vouchers × ','Купоны × ')+f.tickets))
  if(!all)box.append(sel)
  const update=()=>{
   if(all){btn.textContent='+'+fmt(cash())+' G';return}
   const deal=friendAlbum.offer(Number(sel.value))
   btn.textContent=(deal.eligible?tr('50% 할인 해금','Unlock −50%','Открыть −50%'):tr('목표 필요 · ','Goal required · ','Нужна цель · ')+deal.goal)+' · '+fmt(deal.price)+' G'
   btn.disabled=!deal.eligible
  }
  sel.onchange=update;update()
  btn.onclick=()=>{
   if(f!==s.fest)return
   const id=Number(sel.value)
   if(!all&&s.gold<friendAlbum.offer(id).price){alert(tr('골드가 부족해요.','Not enough gold.','Не хватает золота.'));return}
   if(all||confirm(name(FRIENDS[id])+' · '+btn.textContent+'?'))act(()=>redeem(id))
  }
  box.append(btn)
 }
 function display(){
  const f=s.fest
  $('scene').classList.toggle('festivalFrame',f.festivalDay&&f.trim)
  const badge=$('wornTitle')
  badge.hidden=f.title<0
  if(!badge.hidden&&badge.textContent!==label(f.title))badge.textContent=label(f.title)
 }
 function wardrobe(){
  const box=$('titleShelf'),f=s.fest
  box.replaceChildren(node('h3','',tr('칭호와 장식','Titles & trim','Титулы и декор')))
  const sel=node('select','wide')
  sel.setAttribute('aria-label',box.firstChild.textContent)
  sel.add(new Option(tr('칭호 숨기기','No title','Без титула'),'-1'))
  titles.forEach((_,i)=>{if(owns(s,i))sel.add(new Option(label(i),String(i)))})
  sel.value=String(f.title)
  sel.onchange=()=>act(()=>{const i=Number(sel.value);if(i===-1||owns(s,i))f.title=i})
  box.append(sel)
  if(f.festivalDay){
   const toggle=node('button','quiet wide',tr('금빛 테두리','Gold frame','Золотая рамка')+(f.trim?' ✓':''))
   toggle.setAttribute('aria-pressed',String(f.trim))
   toggle.onclick=()=>act(()=>{f.trim=!f.trim})
   box.append(toggle)
  }
 }
 const target=()=>((s.kitchenRecipe+Math.floor(s.kitchenReadyAt/1000))%3)
 const toppings=['toppingSugar','toppingBerry','toppingChoc']
 const windowMs=()=>Math.max(1200,2200-s.kitchenRecipe*100)
 function finishPanel(){
  const panel=$('finishChoices'),ready=s.kitchenReadyAt
  panel.hidden=s.kitchenStage!==4
  panel.replaceChildren()
  if(panel.hidden)return
  toppings.forEach((key,i)=>{
   const b=node('button','quiet',t(key))
   b.onclick=()=>act(()=>{if(s.kitchenReadyAt===ready)finishWork(Date.now(),i)})
   panel.append(b)
  })
 }
 function heatZone(j) {
  const portion=Math.min(.48,Math.max(.18,650/(j.end-j.start)))
  return [.75-portion/2,.75+portion/2]
 }
 function controlHeat(now=Date.now()){
  const j=s.job
  if(s.kitchenStage!==3||j?.mode!=='special'||s.fest.heat||now>=j.end)return false
  const [start,end]=heatZone(j),ratio=(now-j.start)/(j.end-j.start)
  s.fest.heat=ratio>=start&&ratio<=end?2:1
  sound(s.fest.heat===2?'reward':'tap')
  return true
 }
 // Count completed batches rather than wall time so reading orders costs no fever.
 function finishChain(skill){
  const f=s.fest
  if(!skill){f.chain=f.fever=0;return false}
  if(f.fever){f.fever--;return true}
  if(++f.chain<3)return false
  f.chain=0;f.fever=2
  return true
 }
 function drawChain(){
  const {chain,fever}=s.fest,box=$('feverMeter')
  box.classList.toggle('hot',!!fever)
  set('feverLabel',fever?tr('피버 ×3 · 남은 횟수 ','FEVER ×3 · Batches left ','ЖАР ×3 · Осталось ')+fever:
   tr('완벽 제빵 ','Perfect bakes ','Идеальная выпечка ')+chain+' / 3')
  Array.from($('feverDots').children).forEach((dot,i)=>dot.classList.toggle('lit',i<(fever||chain)))
  set('feverRule',tr('초록 구간 불 조절 + 제시간에 맞는 토핑! 3연속부터 3회 동안 수제 수당 3배 · 빵 +2. 실수하면 초기화돼요.',
   'Green heat + correct topping on time. From the third straight success, get triple handmade pay and 2 extra pastries for 3 batches. A miss resets it.',
   'Зелёная зона и верный декор вовремя. С третьего успеха подряд на 3 партии доплата ×3 и +2 булочки. Ошибка сбрасывает серию.'))
 }
 function timer(now){
  const stage=s.kitchenStage
  const heat=$('heatControl'),meter=$('workProgress')
  heat.hidden=stage!==3
  meter.classList.toggle('timedBake',stage===3)
  if(stage===3&&s.job?.mode==='special'){
   const [start,end]=heatZone(s.job)
   meter.style.setProperty('--from',start*100+'%')
   meter.style.setProperty('--to',end*100+'%')
   heat.disabled=!!s.fest.heat
   set('heatControl',s.fest.heat===2?tr('불 조절 성공 · 빵 +1','Perfect heat · +1 pastry','Верный жар · +1'):s.fest.heat?tr('구간을 놓쳤어요','Missed the zone','Мимо зоны'):tr('초록 구간에서 불 조절 · 한 번만','Tap once in green','Нажмите один раз в зелёной зоне'))
  }
  const box=$('freshTiming')
  box.hidden=stage!==3&&stage!==4
  if(box.hidden)return
  const ms=stage===3?s.job?.end:s.kitchenReadyAt
  const pick=(s.kitchenRecipe+Math.floor(ms/1000))%3
  const left=Math.max(0,windowMs()-(now-ms))
  set('freshTiming',tr('토핑 선택 · ','Topping · ','Добавка · ')+t(toppings[pick])+' · '+(stage===3?tr('완성 후 ','After baking ','После выпечки '):'')+(left?(Math.min(left,windowMs())/1000).toFixed(1)+'s':t('freshMiss')))
 }
 const effects={
  timeout:[4,'·','#97776b',[392,294]],
  practice:[7,'✧','#a97642',[392,494]],
  bronze:[12,'✦','#bb5829',[392,494,587]],
  silver:[18,'✧✦','#497ca3',[494,587,740,988]],
  gold:[28,'✦✧★','#d88909',[523,659,784,1047,1319]],
  fever:[22,'✦✧','#ee5112',[659,784,988,1319]]
 }
 function chime(kind){
  if(!Object.prototype.hasOwnProperty.call(effects,kind))return false
  effects[kind][3].forEach((hz,i)=>tone(hz,.22,.035,i*.085))
  return true
 }
 function burst(root,kind){
  const [count,marks,color]=effects[kind]
  const card=root.parentElement
  card.style.setProperty('--accent',color)
  card.querySelector('.sparkles').textContent=kind==='timeout'?'· · ·':marks[0]+'  '+marks[marks.length-1]+'  '+marks[0]
  root.replaceChildren()
  for(let i=0;i<count;i++){
   const a=node('b','',marks[i%marks.length])
   const angle=(i/count)*Math.PI*2
   a.style.setProperty('--x',Math.round(Math.cos(angle)*(32+i%3*5))+'%')
   a.style.setProperty('--y',Math.round(Math.sin(angle)*60)+'px')
   a.style.animationDelay=(i%7)*.07+'s'
   a.style.fontSize=(12+i%4*3)+'px'
   root.append(a)
  }
 }
 return {burst,chime,finishChain,drawChain,controlHeat,fresh,restore,checkIn,redeem,calendar,wardrobe,display,label,target,finishPanel,timer,windowMs,tr}
})()
