// Shop reputation belongs to the current save. Never use the active account
// while normalizing a different save or calculating its worker income.
const shopRep=(()=>{
 const tr=(...words)=>words[li()]
 const state=()=>s.memories.counter
 const tiers=[
  [0,'영업 위기','In crisis','Кризис'],
  [1,'위기의 빵집','Struggling bakery','Трудные дни'],
  [10,'걱정되는 빵집','Quiet bakery','Тихая пекарня'],
  [20,'평범한 빵집','Local bakery','Своя пекарня'],
  [40,'소문난 빵집','Well-known bakery','Известная пекарня'],
  [60,'인기 빵집','Town favorite','Любимая пекарня'],
  [80,'명품 빵집','Prestige bakery','Лучшая пекарня']
 ]
 const quota=rep=>rep<10?2:Math.min(7,3+Math.floor(Math.max(0,rep-20)/20))
 const bonus=rep=>rep>=80?30:rep>=60?15:0
 const recoveries=new WeakSet()
 function restore(rep,v){
  if(rep>=10||rep>0&&!v)return null
  const step=v?.step===2&&rep>=6?2:v?.step>=1&&rep>=3?1:0
  return {step,first:step&&Number.isInteger(v?.first)&&v.first>=0&&v.first<counter.total?v.first:-1}
 }
 function mission(a=state()){
  if(a.rep>=10)return null
  if(a.rep===0&&!a.revival)a.revival=restore(0)
  return a.revival
 }
 const loss=()=>Math.min(2,Math.max(0,state().rep-3*(mission()?.step||0)))
 function change(n){
  const a=state(),old=a.rep,run=mission(a)
  a.rep=Math.max(0,Math.min(100,old+n))
  if(a.rep===0){recoveries.delete(a);mission(a)}
  if(run&&a.rep>=10){
   a.revival=null
   recoveries.add(a)
  }
  return a.rep-old
 }
 const tasks=[
  ['단골에게 직접 구워 주기','Hand-bake for a regular','Испеките для завсегдатая'],
  ['새 손님에게 빵 건네기','Serve a new guest','Угостите нового гостя'],
  ['완벽 제빵으로 납품하기','Deliver a perfect bake','Идеально испеките заказ']
 ]
 const points=[3,3,4]
 function task(n,b){
  let label=tr(...tasks[n])
  if(n===0&&(!b||!counter.loyal(b)))label=tr('이웃에게 직접 구워 주기','Hand-bake for a neighbor','Испеките для соседа')
  if(n===1&&(!b||b.count))label=tr('손님에게 빵 건네기','Serve a guest','Угостите гостя')
  return label+' · +'+points[n]
 }
 const success=()=>tr('빵집에 온기가 돌아왔어요!','The bakery feels warm again!','В пекарне снова уютно!')
 const recovered=()=>recoveries.has(state())
 // Called only by the committed delivery, never by a quote or a wrapping step.
 function serve(id,hand,perfect,skilled){
  const run=mission()
  if(!run)return change(hand?skilled?3:perfect?2:1:0)
  const n=run.step
  if(n===0&&!hand||n===2&&(!hand||!skilled))return 0
  if(n===0)run.first=id
  run.step++
  return change(points[n])
 }
 const autoRate=a=>!a||a.rep>=10?1:(a.rep===0 ? .5 : .8)
 const sales=()=>state().rep<10 ? .8 : 1
 // Old saves can have every eligible visitor permanently turned away.
 // Association practice does not undo a refusal or pay out a fake ticket.
 function practice(){
  return state().rep<20&&!s.orderState.includes('ACCEPTED')&&state().people.every((_,id)=>counter.unavailable(id)||restricted(id))
 }
 function practiceLabel(){
  const run=mission()
  return tr('협회 연습 제빵','Practice bake','Выпечка для ассоциации')+
   (run?.step===2?tr(' · 완벽 제빵',' · Perfect',' · Идеал'):'')+' +'+(run?points[run.step]:3)
 }
 function startPractice(){
  if(!practice())return
  if(s.kitchenRecipe<0||s.kitchenStage===5)act(()=>initKitchen(0))
  home.navigate('orders',1)
 }
 const bonusSlot=id=>id>=3&&[8,18].includes(id%20)
 function kind(id,base){
  const a=state()
  if(a.rep<20&&base===2||mission(a)&&base===6)return 0
  return a.rep>=80&&bonusSlot(id)&&base===0?2:base
 }
 const restricted=id=>id===2&&state().rep<20||id>=6&&id<=10&&!!mission()
 // Prefer the closest eligible friend, then someone not served before. If
 // everyone knows the shop, invite the least frequent visitor instead.
 function guest(ids,preferred){
  const run=mission()
  if(!run||run.step===2)return preferred
  const people=state().people
  if(run.step===1&&ids.some(i=>i!==run.first))ids=ids.filter(i=>i!==run.first)
  // Once the roster is filtered, prefer a real regular over an unserved
  // visitor with chat hearts. Never force a blocked guest back into the queue.
  if(run.step===0&&ids.some(i=>counter.loyal(people[i])))ids=ids.filter(i=>counter.loyal(people[i]))
  else if(run.step===0&&ids.some(i=>people[i].count))ids=ids.filter(i=>people[i].count)
  else if(ids.some(i=>!people[i].count&&!people[i].declines))ids=ids.filter(i=>!people[i].count&&!people[i].declines)
  const score=i=>run.step===0?people[i].heart*1000001+people[i].count:-people[i].count
  return ids.reduce((pick,i)=>score(i)>score(pick)?i:pick,ids.includes(preferred)?preferred:ids[0])
 }
 function title(){
  const a=state()
  let i=0
  if(!mission())while(i<tiers.length-1&&a.rep>=tiers[i+1][0])i++
  return tr(...tiers[i].slice(1))
 }
 function effects(){
  const a=state(),rep=a.rep
  const list=[tr('다음 영업일 손님 ','Next day · guests ','Гостей завтра ')+quota(rep)]
  if(rep<20)list.push(tr('VIP 방문 중단','No VIP visits','Нет VIP'))
  if(rep<10)list.push(tr('판매 −20%','Sales −20%','Продажи −20%'))
  if(!rep)list.push(tr('자동 수익 −50%','Auto earnings −50%','Автодоход −50%'))
  if(mission())list.push(tr('특별 손님 휴식','Special visits paused','Без особых гостей'))
  if(rep>=60)list.push(tr('VIP 팁 +','VIP tips +','Чаевые VIP +')+bonus(rep)+'%')
  if(rep>=80)list.push(tr('VIP 방문 증가','More VIPs','Больше VIP'))
  return list.join(' · ')
 }
 function letter(){
  const panel=node('section','reputationCard'),run=mission()
  panel.append(node('strong','',title()+' · '+state().rep+'/100'),node('small','',effects()))
  if(run){
   panel.append(node('h3','',tr('다시 찾은 빵 냄새','The scent of bread returns','Снова пахнет хлебом')),
    node('p','',tr('평판이 10이 될 때까지 함께 도울게요. 한 주문에 한 단계씩, 실패해도 다시 도전할 수 있어요.',
     'We’ll help until you reach 10 reputation. One step per order. You can always retry.',
     'Мы с вами до 10 очков репутации. Один заказ — один шаг. Можно пробовать снова.')))
   if(practice())panel.append(node('p','',tr('손님이 없는 동안 연습 제빵으로 미션을 이어 가요.','Practice bakes count when no one can visit.','Пока нет гостей, задания можно пройти на тренировке.')))
   const slot=tastingMenu.front()[0]
   const ticket=s.orderQty[slot]?order(slot):null
   const guest=ticket&&!ticket.closed?counter.bond(ticket):null
   for(let i=0;i<tasks.length;i++){
    const row=node('div','recoveryStep',(i<run.step?'✓ ':i+1+'. ')+task(i,i===run.step?guest:null))
    if(i===run.step)row.setAttribute('aria-current','step')
    panel.append(row)
   }
  }else{
   const next=tiers.find(t=>t[0]>state().rep)
   if(next)panel.append(node('small','',tr('다음 단계 ','Next ','Далее ')+next[0]+' · '+tr(...next.slice(1))))
  }
  return panel
 }
 function conversation(step,answered,b){
  const newcomer=step===0&&!b?.count
  const returning=step===1&&b?.count
  const prompt=newcomer?[
   tr('길을 지나다 빵 냄새에 이끌려 왔어요. 갓 구운 빵을 맛볼 수 있을까요?','I followed that lovely smell. Could I try something fresh?','Я иду на запах хлеба. Можно попробовать что-нибудь из печи?'),
   tr('어서 오세요. 지금 구워 드릴게요.','Welcome! I’ll bake one now.','Добро пожаловать! Уже пеку.'),
   tr('그럼 여기서 빵이 부푸는 걸 보고 있을게요!','I’ll stay here and watch it rise!','Тогда я посмотрю, как поднимается тесто!')
  ]:returning?[
   tr('또 왔어요. 오늘은 친구랑 나눠 먹으려고요.','I’m back, this time to share with a friend.','Я снова здесь. Сегодня угощу и друга.'),
   tr('둘이 나눠 먹기 좋게 담을게요.','I’ll pack it for two.','Упакую для двоих.'),
   tr('고마워요. 다음엔 같이 올게요!','Thanks! Next time we’ll come together.','Спасибо! В следующий раз придём вместе!')
  ]:[
   [tr('요즘 무슨 일 있어요? 전 아직도 여기 빵이 제일 좋아요. 한 번 더 구워 줄래요?',
     'Is everything okay? This is still my favorite bakery. Will you bake for me again?',
     'Всё хорошо? Здесь всё ещё самая вкусная выпечка. Испечёте для меня?'),
    tr('기다려 줘서 고마워요.','Thank you for waiting.','Спасибо, что подождали.'),
    tr('천천히 해요. 갓 구운 빵 냄새가 그리웠거든요.','Take your time. I missed that fresh bread smell.','Не спешите. Мне так не хватало запаха свежего хлеба.')],
   [tr('친구가 여기 빵을 꼭 먹어 보래요. 오늘도 살 수 있나요?','A friend sent me here. Is there any bread left?','Мне вас посоветовали. Ещё есть выпечка?'),
    tr('그럼요! 하나 챙겨 드릴게요.','Of course! I’ll get one for you.','Конечно! Сейчас принесу.'),
    tr('다행이다! 친구한테 자랑할래요.','Lucky me! I’ll tell my friend.','Как здорово! Расскажу друзьям.')],
   [tr('다시 가게에 불이 켜졌네요. 가장 자신 있는 솜씨를 보여 줄래요?','Your lights are on again! Can I try your very best bake?','В окнах опять светло! Угостите вашей лучшей выпечкой?'),
    tr('정성껏 구워 볼게요.','I’ll give it my best.','Постараюсь от души.'),
    tr('초록 구간에서 불을 맞추고, 제때 토핑을 올려 주세요!','Tap the green heat zone and add the right topping in time!','Поймайте зелёную зону нагрева и вовремя добавьте нужный декор!')]
  ][step]
  return {step:0,history:[{role:'guest',text:prompt[answered?2:0]}],options:answered?[]:[prompt[1]]}
 }
 // Shapes follow the openings in the 15 painted backdrops. The two points
 // locate pendant lights or pools of light, in the same 250 x 310 art space.
 const interiors=[
  ['M101 55H156L162 126H99Z',42,51,190,71],
  ['M64 31H83V142H64Z M88 35H162V138H88Z M170 34L189 27V143L170 137Z',125,34,214,66],
  ['M69 128V51Q87 10 105 51V128Z M112 138V51Q129 8 148 51V138Z M154 130V51Q172 8 189 51V130Z',84,43,173,45],
  ['M61 148V85Q78 56 103 56Q124 47 143 58Q165 49 185 84V148Z M72 51Q89 0 125 0Q175 0 189 60Q136 31 72 51Z',52,75,215,61],
  ['M98 63V30Q129 -25 163 30V63Z M99 97H163V147H99Z M189 151V113Q203 87 217 113V151Z',84,47,214,46],
  ['M96 58Q125 5 157 58Z M89 146V96Q98 75 108 96V146Z M110 146V83Q125 43 141 83V146Z M143 146V96Q153 75 162 96V146Z M26 0L58 34V42L26 20Z M192 34L224 0V20L192 42Z',83,70,167,70],
  ['M82 129V67Q84 28 132 23Q182 27 185 67V129Z',63,34,208,34],
  ['M73 144V78Q85 49 101 72V144Z M104 143V69Q125 48 146 69V143Z M149 143V72Q166 48 177 78V144Z',57,54,195,54],
  ['M96 41Q125 -14 154 41Z M72 141V96Q79 58 126 54Q170 57 177 96V141Z',76,55,175,55],
  ['M90 1H166L154 33H98Z M79 151V103Q83 70 124 66Q163 69 169 103V151Z',59,60,194,60],
  ['M49 40Q82 -10 126 0Q169 0 203 40L190 57Q127 26 60 57Z M80 161V108Q84 76 125 70Q166 76 170 108V161Z',60,55,189,55],
  ['M83 88V52Q92 27 105 52V88Z M111 88V58H137V88Z M143 88V52Q153 27 165 52V88Z M118 119Q125 104 132 119V142H118Z',109,39,142,39],
  ['M64 134V70Q87 8 118 67V134Z M132 134V67Q164 9 188 70V134Z',37,58,213,45],
  ['M61 35Q120 65 198 35L187 133Q128 151 71 133Z M80 0H179Q137 28 80 0Z',111,47,138,47],
  ['M68 145V90Q69 38 125 30Q181 38 183 90V145Z',54,54,199,52]
 ]
 // Impact points in the same coordinates as the window openings. Keep cracks
 // on the glass, including the skylights and the two arched shop fronts.
 const impacts=[[113,70],[97,56],[83,70],[74,87],[151,32],
  [115,49],[95,64],[86,88],[91,79],[94,89],
  [90,32],[93,62],[79,86],[78,64],[83,73]]
 function interior(shop,tier){
  const [opening,x,y,u,v]=interiors[tier-1]||interiors[0]
  shop.querySelector('.windowLight path').setAttribute('d',opening)
  const [ix,iy]=impacts[tier-1]||impacts[0]
  shop.querySelector('.fracture').setAttribute('transform','translate('+ix+' '+iy+')')
  shop.style.setProperty('--lamp-a',x/2.5+'% '+(y/3.1).toFixed(1)+'%')
  shop.style.setProperty('--lamp-b',u/2.5+'% '+(v/3.1).toFixed(1)+'%')
 }
 function illuminate(shop){
  const rep=state().rep
  // Return to neutral at 10. Protect highlights by adding localized gold
  // light instead of continuing to raise exposure on pale marble and bread.
  const exposure=rep<10 ? .82+.018*rep : 1+Math.min(rep-10,70)*.0017
  const warmth=(rep<10 ? .03 : rep<40 ? .15 : rep<60 ? .28 : rep<80 ? .42 : .56)+rep*.003
  shop.style.setProperty('--exposure',exposure.toFixed(3))
  shop.style.setProperty('--warmth',warmth.toFixed(3))
  shop.toggleAttribute('data-chandelier',rep>=80)
  // The +3, +3 and +4 recovery tasks repair the awning, wall and window.
  // Derive the artwork from reputation so it survives reloads without a new save field.
  if(rep<20)shop.dataset.wear=rep===0?'ruin':rep<6?'broken':rep<10?'repair':'dust'
  else delete shop.dataset.wear
 }
 function light(shop){
  const a=state(),run=mission(),mood=run?'sad':recovered()?'joy':''
  const key=[a.rep,mood,s.skin].join('/')
  if(shop.dataset.light===key)return
  shop.dataset.light=key
  illuminate(shop)
  const reaction=shop.querySelector('.reputationPose')
  delete shop.dataset.reaction
  if(mood){
   reaction.onload=()=>{if(shop.dataset.light===key)shop.dataset.reaction=mood}
   const src='assets/guests/'+s.skin+'-'+mood+'.webp'+(s.skin===0?'?v=bori2':'')
   if(reaction.getAttribute('src')!==src)reaction.src=src
   if(reaction.complete&&reaction.naturalWidth)reaction.onload()
   if(mood==='joy')setTimeout(()=>{
    if(!recoveries.delete(a)||a!==state())return
    shop.dataset.light=''
    delete shop.dataset.reaction
   },5000)
  }
 }
 return {quota,restore,mission,change,loss,serve,practice,practiceLabel,startPractice,autoRate,sales,bonus,kind,bonusSlot,restricted,guest,title,effects,letter,conversation,task,success,recovered,light,illuminate,interior}
})()
