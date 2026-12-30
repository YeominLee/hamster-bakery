// Stable FRIENDS ids. Nothing in this module writes to public Firebase profiles.
const growth=(()=>{
 const tr=(...values)=>values[li()]
 const thresholds=[0,8,24,52,90,140,210,300,410,550]
 const max=thresholds[thresholds.length-1]
 // name, personality, favourite recipe, personal title, signature outfit
 const bakers=[
  [['보리','Barley','Колосок'],['명랑한','Cheerful','Весельчак'],0,['아침의 미소','Morning Smile','Улыбка утра'],['밀밭 망토','Wheatfield cape','Плащ колосьев']],
  [['모카','Mocha','Мокко'],['느긋한','Easygoing','Соня'],3,['달빛 낮잠','Moonlit Nap','Лунный сон'],['달잠 숄','Moon shawl','Лунная шаль']],
  [['루비','Ruby','Руби'],['꼼꼼한','Meticulous','Аккуратист'],9,['딸기 정원의 별','Berry Garden Star','Звезда ягодного сада'],['딸기꽃 케이프','Berry blossom cape','Ягодная накидка']],
  [['버터','Butter','Лютик'],['자신만만한','Confident','Смельчак'],0,['황금 페이스트리','Golden Layers','Золотые слои'],['남색 제복 망토','Navy mantle','Синяя мантия']],
  [['오디','Mulberry','Тутти'],['알뜰한','Thrifty','Бережливый'],4,['숲속의 단맛','Forest Sweetheart','Сладость леса'],['오디 숄','Mulberry shawl','Шаль шелковицы']],
  [['로스티','Rusty','Рыжик'],['열정적인','Fiery','Энтузиаст'],2,['화덕의 심장','Hearth Keeper','Сердце печи'],['불씨 망토','Ember cape','Огненный плащ']],
  [['세이지','Sage','Шалфей'],['분석적인','Analytical','Аналитик'],1,['한 줌의 지혜','Pinch of Wisdom','Щепотка мудрости'],['세이지 가운','Sage robe','Мантия шалфея']],
  [['루루','Lulu','Лулу'],['장난꾸러기','Playful','Озорник'],5,['춤추는 별빛','Dancing Starlight','Танец звёзд'],['별가루 날개옷','Stardust wings','Звёздные крылья']],
  [['체스넛','Chestnut','Каштан'],['정겨운','Warmhearted','Добряк'],8,['골목의 추억','Old Town Baker','Пекарь старого города'],['밤색 트위드 망토','Chestnut tweed cape','Каштановый плащ']],
  [['마일로','Milo','Майло'],['모험심 강한','Adventurous','Искатель приключений'],6,['바람길 길잡이','Wind Guide','Проводник ветра'],['바람 여행복','Trail cloak','Дорожный плащ']],
  [['릴리','Lily','Лили'],['다정한','Gentle','Ласковый'],9,['꽃길의 축복','Blossom Blessing','Дар весны'],['꽃잎 날개옷','Petal wings','Крылья из лепестков']],
  [['찰떡','Mochi','Моти'],['끈기 있는','Tenacious','Упорный'],3,['반죽의 달인','Dough Virtuoso','Виртуоз теста'],['쪽빛 작업복','Indigo work cape','Плащ индиго']],
  [['녹스','Nox','Нокс'],['신비로운','Mysterious','Загадочный'],7,['별불꽃 마법사','Starfire Mage','Звёздный маг'],['성운 로브','Nebula robe','Звёздная мантия']],
  [['허니','Honey','Мёд'],['넉넉한','Generous','Щедрый'],5,['풍요의 손길','Golden Harvest','Щедрый урожай'],['금실 예복','Gold brocade','Золотая парча']],
  [['레오','Leo','Лео'],['위엄 있는','Regal','Величественный'],7,['왕실의 인장','Royal Seal','Печать короны'],['루비 대관복','Ruby regalia','Рубиновая мантия']],
  [['페퍼','Pepper','Перчик'],['우아한','Elegant','Элегантный'],6,['한밤의 신사','Midnight Gentleman','Ночной джентльмен'],['자정의 연미복','Midnight tails','Полуночный фрак']]
 ]
 const nickname=id=>tr(...bakers[id][0])
 const favorite=id=>bakers[id][2]
 const title=id=>tr(...bakers[id][3])
 const outfit=id=>tr(...bakers[id][4])
 const brooch=()=>tr('보석 브로치','Jewel brooch','Брошь с самоцветом')
 const bestFriends=[
  ['단짝이랑 구우면 매일이 축제야!','Every day is a party with you!','С тобой каждый день праздник!'],
  ['빵이 식을 때까지 같이 낮잠 잘래?','Nap while our bread cools?','Вздремнём, пока хлеб остывает?'],
  ['딸기 중에 제일 예쁜 건 네 거야.','The prettiest berry is yours.','Самая красивая ягодка твоя.'],
  ['우리 둘이면 백 겹도 거뜬해!','A hundred layers? Easy with you!','Вместе нам и сто слоёв нипочём!'],
  ['마지막 한 입은 늘 네 몫이야.','The last bite is always yours.','Последний кусочек всегда твой.'],
  ['불꽃보다 뜨거운 우리 우정!','Our friendship outshines the flames!','Наша дружба жарче огня!'],
  ['우리만의 레시피를 책에 적어 둘게.','Our own recipe goes in my book.','Запишу наш особый рецепт в книгу.'],
  ['크림 묻었다! 여기, 코끝에!','A dab of cream… on your nose!','Ой, у тебя крем на носу!'],
  ['네 자리엔 따끈한 빵을 놔뒀어.','Warm bread is waiting at your seat.','На твоём месте ждёт тёплый хлеб.'],
  ['다음 모험에도 빵은 내가 챙길게!','I’ll pack the bread for our next trip!','В дорогу я возьму нам хлеб!'],
  ['네 빵에 꽃잎 하나 얹어 줄게.','A little flower for your loaf.','Украсим твой хлеб цветком.'],
  ['반죽은 내가, 첫 시식은 네가!','I knead, you get the first taste!','Я замешу, а тебе первая проба!'],
  ['너한테만 별빛 한 스푼 더!','Extra starlight, just for you!','Ложка звёздного света для тебя!'],
  ['네 몫은 꿀을 듬뿍 바른 거야.','Extra honey on yours, of course!','Тебе, конечно, побольше мёда!'],
  ['내 왕관보다 소중한 단짝이여!','My friend, dearer than my crown!','Друг мой, ты дороже короны!'],
  ['오늘도 너와 달콤한 저녁을.','Here’s to another sweet evening!','За наш сладкий вечер!']
 ]
 const level=(id,state=s)=>{
  const xp=state.crew?.[id]?.xp||0
  for(let i=thresholds.length-1;i>0;i--)if(xp>=thresholds[i])return i+1
  return 1
 }
 const levelName=(id=s.skin)=>nickname(id)+' Lv.'+level(id)
 const tier=(id,state=s)=>{const n=level(id,state);return n>=8?3:n>=5?2:n>=2?1:0}
 const active=(id,state=s)=>state.unlockedSkins.includes(id)?id:state.skin
 const worker=()=>s.kitchenRecipe<0?s.skin:active(s.fest.batch.baker)
 const power=(id,baker=s.skin)=>id===baker?tier(id):0
 // Keep the recipe stable across other jobs, level-ups and equipment changes.
 const workPower=id=>s.kitchenRecipe<0?power(id):id===worker()?s.fest.batch.skill:0
 const wearing=id=>level(id)>=2&&s.crew[id].coat
 const named=id=>level(id)>=5&&s.crew[id].title
 function restore(raw,a){
  a.crew={}
  for(const id of a.unlockedSkins){
   const rec=raw.crew?.[id]
   a.crew[id]={xp:Number.isInteger(rec?.xp)?int(rec.xp,0,max):(a.path.bond[id]||0)*6,
    coat:rec?.coat!==false,title:rec?.title===true}
  }
  if(a.job)a.job.baker=active(a.job.baker,a)
  const d=a.fest.batch
  d.baker=active(d.baker,a)
  // In-flight pre-P3 recipes were mixed without any reductions.
  d.skill=int(raw.fest?.batch?.skill,0,tier(d.baker,a))
  return a
 }
 function recruit(id){
  s.crew[id]??={xp:0,coat:true,title:false}
 }
 function award(id,i,manual,perfect=false){
  if(!s.unlockedSkins.includes(id))return 0
  recruit(id)
  const gain=(manual?6:1)+(favorite(id)===i?(manual?2:1):0)+(perfect?3:0)
  const old=level(id),rec=s.crew[id],before=rec.xp
  rec.xp=Math.min(max,before+gain)
  if(level(id)>old&&id===s.skin)notify(id)
  return rec.xp-before
 }
 let noticeTimer
 function notify(id){
  const el=$('bakerLevelUp'),n=level(id)
  clearTimeout(noticeTimer)
  const reward=n===2?brooch():n===3?outfit(id):n===5?title(id):n===8?tr('금장','Gold trim','Золотая кайма'):''
  el.textContent=[nickname(id),'Lv. '+n,reward].filter(Boolean).join(' · ')
  el.hidden=false
  noticeTimer=setTimeout(()=>{el.hidden=true},2600)
 }
 function sale(batch){
  const base=batch?batch.qty*price(batch.i):saleValue()
  const croissants=batch?(batch.i===0?batch.qty:0):s.stock[0]
  const baker=batch?.baker??s.skin
  const amount=power(3,baker)?croissants*price(0)*[0,8,12,16][power(3,baker)]:base*[0,3,5,7][power(8,baker)]
  const rate=batch?shopRep.batchRate(s.memories.counter):shopRep.sales()
  return Math.min(LIMIT,Math.round((base+Math.floor(amount/100))*rate))
 }
 function ingredients(need){
  // Never remove an order's special flavour or the last required ingredient.
  if(workPower(4)&&RECIPE_NEEDS[s.kitchenRecipe][7]>0)need[7]--
  if(workPower(6)&&need[0]>1)need[0]--
 }
 const vipSlot=(id,count=3)=>id>=3&&[10,13,0].slice(0,count).includes(id%20)
 const extraVIP=id=>vipSlot(id,power(14))
 const cost=()=>SPECIAL_ENERGY-workPower(10)
 const taps=id=>Math.ceil(workPower(id)/2)
 const appeal=id=>{
  const p=Math.max(1,tier(id))
  return [
   tr('일반 제빵 시간','Basic bake time','Время выпечки')+' −'+(p*3+1)+'%',
   tr('일반 제빵 체력','Basic energy cost','Энергия выпечки')+' −'+p,
   tr('토핑 시간','Topping time','Время декора')+' +'+150*p+' ms',
   tr('크루아상 일괄 판매','Croissant bulk sale','Продажа круассанов')+' +'+(4+4*p)+'%',
   tr('설탕이 필요한 빵에 설탕 −1','Use 1 less sugar when needed','На 1 меньше сахара в рецепте'),
   tr('수제 오븐 시간','Handmade oven time','Время в печи')+' −'+4*p+'%',
   tr('밀가루 2개 이상이면 −1','Use 1 less flour if 2+','Мука −1 от двух порций'),
   tr('발효 성공 구간','Proofing window','Окно расстойки')+' +'+4*p+'%',
   tr('빵 일괄 판매','Sell all breads','Продажа хлеба')+' +'+(1+2*p)+'%',
   tr('주문 제한시간','Order time','Время заказа')+' +'+5*p+'s',
   tr('수제 제빵 체력','Handmade energy cost','Энергия ручной выпечки')+' −'+p,
   tr('반죽 횟수','Kneading taps','Замесы')+' −'+Math.ceil(p/2),
   tr('불 조절 성공 구간','Heat window','Окно нагрева')+' +'+4*p+'%',
   tr('수제 생산량','Handmade yield','Выход выпечки')+' +'+p,
   tr('신규 주문 20건당 VIP','VIP per 20 new orders','VIP на 20 заказов')+' +'+p,
   tr('성형 횟수','Shaping taps','Формовка')+' −'+Math.ceil(p/2)
  ][id]
 }
 function message(id){
  const n=s.path.bond[id]||0,food=name(RECIPES[favorite(id)])
  if(n>=30)return tr(...bestFriends[id])
  if(n>=20)return tr('반쪽은 네 거야.','I saved half for you.','Половинка тебе!')
  if(n>=10)return tr(food+' 같이 먹자!','Share a '+food+'?','Поделимся? '+food+'!')
  return tr('안녕, 나는 '+nickname(id)+'!','Hi, I’m '+nickname(id)+'!','Привет! Я '+nickname(id)+'!')
 }
 return {bakers,nickname,favorite,title,outfit,brooch,level,levelName,tier,worker,power,workPower,wearing,named,restore,recruit,
  award,sale,ingredients,vipSlot,extraVIP,cost,taps,appeal,message,thresholds}
})()
