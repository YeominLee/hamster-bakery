// The counter presents the existing order queue. It never owns the inventory or gold.
const counter=(()=>{
 const tr=(...a)=>a[li()]
 const state=()=>s.memories.counter
 const label=()=>tr('손님 맞이하기','Welcome guests','Встреча гостей')
 const fame=()=>tr('평판','Reputation','Репутация')
 const regular=()=>tr('단골','Regular','Завсегдатай')
 const castStart=11
 // IDs 0–10 belong to the original guests; IDs 11–26 belong to bakers.
 const neighborStart=27
 const neighbors=[
  {name:['봄이','Bomi','Боми'],food:5,
   trait:['토리의 언니 · 꽃집 토끼','Tori’s sister · Florist','Сестра Тори · Флористка'],
   story:['오늘은 노란 튤립으로 꽃다발을 묶었어요. 누구한테 줄까요?','I tied a bouquet of yellow tulips today. Who should I give it to?','Сегодня я собрала букет жёлтых тюльпанов. Кому его подарить?'],
   thanks:['이 빵엔 노란 튤립이 어울려요!','Yellow tulips would suit this bread!','К этой выпечке подойдут жёлтые тюльпаны!']},
  {name:['나비','Nabi','Наби'],food:4,
   trait:['호기심 많은 고양이 화가','Curious kitten artist','Любопытная кошечка-художница'],
   story:['오늘은 빵 냄새를 그리고 싶어요. 어떤 색으로 시작할까요?','I want to paint the smell of bread. What color should I start with?','Хочу нарисовать запах хлеба. С какого цвета начать?'],
   thanks:['다음 그림의 주인공은 이 빵이에요!','This will be the star of my next painting!','Вот герой моей новой картины!']},
  {name:['도토','Doto','Дото'],food:7,
   trait:['씩씩한 다람쥐 우체부','Eager squirrel postman','Белка-почтальон'],
   story:['이 편지에 주소 대신 ‘빵 냄새가 제일 좋은 집’이라고 적혀 있어요.','This letter is addressed to “the house that smells like fresh bread.”','Вместо адреса на конверте — «Дом, где вкуснее всего пахнет хлебом».'],
   thanks:['배달 가방에서 온종일 좋은 냄새가 나겠어요!','My satchel will smell amazing all day!','Теперь сумка весь день будет пахнуть выпечкой!']},
  {name:['몽글이','Mongle','Монгли'],food:6,
   trait:['꿈꾸는 수달 선장','Dreamy otter captain','Мечтательный выдрёнок'],
   story:['새 종이배를 접었어요. 이름을 지어 주실래요?','I folded a new paper boat. Will you help me name it?','Я сложил новый кораблик. Поможете придумать ему имя?'],
   thanks:['선장님 간식은 이걸로 결정!','The captain’s favorite snack!','Лучшее угощение для капитана!']}
 ]
 const total=neighborStart+neighbors.length
 function neighbor(i){
  const n=neighbors[i-neighborStart]
  return n&&{id:i,name:tr(...n.name),trait:tr(...n.trait),food:name(RECIPES[n.food]),line:tr(...n.story),story:tr(...n.story),thanks:tr(...n.thanks)}
 }
 let receipt=null
 function clean(m){
  const v=m?.counter
  const valid=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
  const guest=(a,solo=false)=>valid(a?.friend,15)&&(valid(a.by,total-1)||solo&&a.by===null)?{friend:a.friend,by:a.by}:null
  const week=bakeryDays.clean(v?.week,valid(v?.rep,100)?v.rep:30)
  // Older builds saved only the last successful guest, not a full day's roster.
  const history=Array.isArray(v?.week?.guests)?v.week.guests:v?.skip===-1?[v.lastGuest]:[]
  week.guests=[...new Set(history.filter(id=>valid(id,total-1)))].slice(0,week.visits)
  return {
   week,
   rep:valid(v?.rep,100)?v.rep:30,
   revival:shopRep.restore(valid(v?.rep,100)?v.rep:30,v?.revival),
   coachDone:v?.coachDone===true,
   lastGuest:valid(v?.lastGuest,total-1)?v.lastGuest:-1,
   nextNeighbor:valid(v?.nextNeighbor,neighbors.length-1)?v.nextNeighbor:0,
   neighborBreak:valid(v?.neighborBreak,2)?v.neighborBreak:0,
   people:Array.from({length:total},(_,i)=>{
    const row=v?.people?.[i],days=m?.studio?.guestDays?.[i]
    const past=Array.isArray(days)?Math.min(7,days.length):0
    return {declines:valid(row?.declines,3)?row.declines:0,chat:guestStories.clean(row?.chat,i),count:valid(row?.count,1000000)?row.count:past,heart:valid(row?.heart,100)?row.heart:past*5}
   }),
   pending:guest(v?.pending),waiting:Array.from({length:3},(_,k)=>{
    const a=v?.waiting?.[k]
    if(valid(a?.id,99999999)&&valid(a.neighbor,total-1)&&a.neighbor>=neighborStart)return {id:a.id,neighbor:a.neighbor}
    if(valid(a?.id,99999999)&&valid(a.regular,castStart-1))return {id:a.id,regular:a.regular}
    return guest(a,true)&&valid(a.id,99999999)?{...guest(a,true),id:a.id}:null
   }),skip:valid(v?.skip,2)?v.skip:-1
  }
 }
 function arrival(k,id){
  const a=state().waiting[k]
  return a?.id===id?a:null
 }
 function visitor(a){
  const f=cozyCast.read(a.friend,li())
  return {id:castStart+a.friend,name:f.name,line:f.greeting}
 }
 // Identity belongs to the visitor, not the ticket number or its price tier.
 const key=o=>o.familiar??o.neighbor??(o.arrival?castStart+o.arrival.friend:o.card>=7?o.card:
  o.regular>=0?o.regular:o.type===0&&o.id===1?3:o.type)
 const blocked=i=>state().people[i]?.declines>=3
 // Seasonal roles share four portraits with regulars. A different role must
 // not let the same face walk back in before the next shop day.
 const face=id=>id>=7&&id<castStart?tastingMenu.visitor({card:id}).id:id
 const unavailable=id=>blocked(id)||state().week.guests.some(i=>face(i)===face(id))
 function finishVisit(o,score=null){
  const id=key(o),a=state()
  a.week.guests.push(id)
  // Very small rosters after permanent refusals must not strand a partial day.
  const exhausted=a.people.every((_,i)=>unavailable(i)||shopRep.restricted(i))
  bakeryDays.visit(score===null?null:o,score??0,exhausted)
 }
 // Only earlier tickets reserve a face. Never call order() from this pass.
 function admit(o,slot){
  const taken=new Set()
  for(const k of tastingMenu.front()){
   if(k===slot)break
   if(!s.orderQty[k]||s.orderRecipe[k]<0)continue // queue still being filled
   const earlier=seat(rawOrder(k),taken)
   if(!earlier.closed)taken.add(face(key(earlier)))
  }
  return seat(o,taken)
 }
 function seat(o,taken){
  if(o.arrival?.regular!=null)o={...o,familiar:o.arrival.regular,arrival:null}
  if(o.arrival?.neighbor!=null)o={...o,neighbor:o.arrival.neighbor,arrival:null}
  const id=key(o)
  const run=shopRep.mission()
  const leading=run&&!taken.size&&o.state==='WAITING'
  const eligible=!unavailable(id)&&(!shopRep.restricted(id)||o.state==='ACCEPTED')
  if(!leading&&eligible&&!taken.has(face(id)))return o
  // Derive a stable replacement for queued duplicates and old saves. Never reroll
  // the order, its amount, clock, price tier, or the player's current dough.
  const available=state().people.map((_,i)=>i).filter(i=>!unavailable(i)&&!shopRep.restricted(i))
  const distinct=available.filter(i=>!taken.has(face(i)))
  // With fewer faces than slots, queue a repeat rather than closing a ticket.
  if(!distinct.length&&eligible)return o
  const options=distinct.length?distinct:available
  const regulars=options.filter(i=>i<7)
  const neighborsHere=options.filter(i=>i>=neighborStart)
  const pool=regulars.length?regulars:neighborsHere.length?neighborsHere:options
  const next=leading?shopRep.guest(options,options.includes(id)?id:pool[o.id%pool.length]):pool[o.id%pool.length]
  if(next===undefined)return {...o,closed:true}
  // The tasting card describes the bread even when a different guest takes it.
  return {...o,familiar:next,regular:next<7?next:-1,
   neighbor:next>=neighborStart?next:null,
   arrival:next>=castStart&&next<neighborStart?{friend:next-castStart,by:null}:null}
 }
 // Store a substituted recovery visitor in the existing per-ticket slot.
 // Later medals and save restoration must not swap a guest during a bake.
 function reserve(k,o){
  if(!shopRep.mission()||o.familiar==null)return
  const id=o.id,i=key(o)
  state().waiting[k]=i<castStart?{id,regular:i}:i<neighborStart?{id,friend:i-castStart,by:null}:{id,neighbor:i}
 }
 const bond=o=>state().people[key(o)]
 const loyal=b=>b.count>=2&&b.heart>=10
 function displayName(i){
  if(i>=neighborStart)return neighbor(i).name
  if(i>=castStart)return cozyCast.read(i-castStart,li()).name
  return storefront.visitor({card:i>=7?i:-1,id:0,type:i,regular:-1}).name
 }
 function smiling(o){
  const b=bond(o)
  return loyal(b)&&(o.id*31+b.count*17)%100<Math.min(100,30+b.heart)
 }
 // Guest art stays independent of baking props and the selected baker skin.
 function guestPortrait(o,mood){
  const id=o.arrival.friend
  if(mood!=='enter'||id===11)return 'assets/guests/'+id+'-'+mood+'.webp'+(id===0?'?v=bori2':'')
  return window.v50Files['hamsters/'+id+'/idle']
 }
 function disappointed(o){
  if(o.arrival)return guestPortrait(o,'sad')
  if(o.neighbor!=null)return 'assets/guests/'+o.neighbor+'-sad.webp'
  return 'assets/shop/sad-'+storefront.visitor(o).id+'.webp'
 }
 function portrait(o,happy=smiling(o)){
  if(o.neighbor!=null)return 'assets/guests/'+o.neighbor+(happy?'-joy':'-hello')+'.webp'
  const id=storefront.visitor(o).id
  if(o.arrival)return guestPortrait(o,happy?'joy':'enter')
  return happy?'assets/guests/'+id+'.webp':window.v50Files['customers/'+id]
 }
 const change=shopRep.change
 function medal(stars){
  const delta=change([0,1,3,5][stars])
  return stars?' · '+fame()+' +'+delta:''
 }
 // Keep scheduled visits first. Only the open half of the neighborhood rotation
 // can draw a walk-in or a returning guest. Assign once per new ticket.
 function walkIn(k,a){
  const busy=new Set([0,1,2].filter(j=>j!==k&&s.orderQty[j]).map(j=>key(order(j))))
  const available=i=>!unavailable(i)&&!shopRep.restricted(i)&&!busy.has(i)&&i!==a.lastGuest&&i!==castStart+s.skin
  const locked=[]
  for(let f=0;f<neighborStart-castStart;f++){
   if(!s.unlockedSkins.includes(f)&&available(castStart+f))locked.push(f)
  }
  const ticket=s.orderIds[k],roll=Math.random()
  if(locked.length&&roll<.25){
   a.waiting[k]={id:ticket,friend:locked[Math.floor(Math.random()*locked.length)],by:null}
   return
  }
  const draw=locked.length?roll-.25:roll
  // One friend with just a few conversations has a small chance. As the circle
  // grows, reserve at least a quarter of these slots for ordinary passers-by.
  const pool=[]
  let weight=0
  for(let id=0;id<a.people.length;id++){
   const b=a.people[id],talk=b.chat?.talk||0
   if(!talk||!available(id)||id===0&&tori.due())continue
   if(id>=7&&id<castStart&&id!==7+memories.season(new Date()))continue
   weight+=2+talk+Math.floor(b.heart/4)
   pool.push({id,limit:weight})
  }
  if(!weight||draw>=Math.min(.50,weight/100))return
  const pick=Math.random()*weight,id=pool.find(p=>pick<p.limit).id
  a.waiting[k]=id>=neighborStart?{id:ticket,neighbor:id}:
   id>=castStart?{id:ticket,friend:id-castStart,by:null}:{id:ticket,regular:id}
 }
 // Keep invitations until a normal ticket is free, never change the introductory tasting menu.
 function arrive(k,completed){
  const a=state()
  a.waiting[k]=null
  if(a.pending&&blocked(castStart+a.pending.friend))a.pending=null
  if(!completed||shopRep.mission()||s.tasting.cards[k]>=0||s.tasting.regulars[k]>=0||[2,6].includes(s.orderKind[k])||s.orderRecipe[k]===9)return
  if(a.pending&&unavailable(castStart+a.pending.friend))return
  if(!a.pending){
   // Alternate with established customers. Never change price, quantity or recipe.
   if(s.orders<2)return
   if(a.neighborBreak){a.neighborBreak--;walkIn(k,a);return}
   for(let n=0;n<neighbors.length;n++){
    const index=(a.nextNeighbor+n)%neighbors.length,id=neighborStart+index
    if(unavailable(id)||a.waiting.some(g=>g?.neighbor===id))continue
    a.waiting[k]={id:s.orderIds[k],neighbor:id}
    a.nextNeighbor=(index+1)%neighbors.length
    a.neighborBreak=1
    return
   }
   walkIn(k,a)
   return
  }
  const favorite=growth.favorite(a.pending.friend)
  if(favorite<s.ovenLevel&&favorite!==9)s.orderRecipe[k]=favorite
  a.waiting[k]={...a.pending,id:s.orderIds[k]}
  a.pending=null
 }
 function invite(o){
  const a=state(),b=bond(o)
  if(a.pending||!loyal(b)||s.orders<2)return null
  if(Math.random()>=.2+b.heart/500+a.rep/1000)return null
  const possible=a.people.slice(castStart,neighborStart).map((_,i)=>i)
   .filter(i=>!unavailable(castStart+i)&&i!==s.skin&&i!==o.arrival?.friend&&!a.waiting.some(g=>g?.friend===i))
  const locked=possible.filter(i=>!s.unlockedSkins.includes(i))
  const pool=locked.length?locked:possible
  if(!pool.length)return null
  return a.pending={friend:pool[Math.floor(Math.random()*pool.length)],by:key(o)}
 }
 function served(o,handmade,perfect,skilled,now=Date.now()){
  const b=bond(o),prior=b.heart,was=loyal(b)
  guestStories.remember(b,o,handmade,now)
  const talk=guestStories.delivered(b,o)
  state().lastGuest=key(o)
  state().skip=-1
  b.count=Math.min(1000000,b.count+1)
  b.heart=Math.min(100,prior+talk+(handmade?skilled?12:perfect?9:6:3))
  const oldStep=shopRep.mission()?.step
  const delta=shopRep.serve(key(o),handmade,perfect,skilled)
  finishVisit(o,handmade?skilled?3:perfect||s.fest.batch.grade===1?2:1:0)
  const guest=invite(o)
  const parts=[fame()+' '+state().rep+(delta?' (+'+delta+')':''),b.heart===prior?'♥ 100':'♥ +'+(b.heart-prior)]
  if(talk&&prior<100)parts[1]+=' ('+tr('대화 포함','incl. chat','вкл. беседу')+' +'+Math.min(talk,100-prior)+')'
  if(!was&&loyal(b))parts.push(tr('오늘부터 단골!','New regular!','Теперь завсегдатай!'))
  if(guest)parts.push(tr('다음엔 친구도 데려올게요!','I’ll bring a friend!','Приведу друга!')+' · '+displayName(castStart+guest.friend))
  else if(was&&b.heart>=20)parts.push(thanks(o))
  const mission=oldStep==null?'':!shopRep.mission()?shopRep.success():delta?
   tr('회복 미션 완료','Step complete','Шаг выполнен')+' · +'+delta:
   tr('다시 도전해요','Try again','Попробуйте снова')+' · '+shopRep.task(oldStep)
  receipt={owner:s,id:o.id,text:parts.join(' · '),mission}
 }
 function note(o,mission=false){return receipt?.owner===s&&receipt.id===o.id?(mission?receipt.mission:receipt.text):''}
 // A spoiled bake consumes a visit, never a refusal, delivery, or tip.
 function spoil(k,now){
  const o=order(k,now)
  const delta=change(-shopRep.loss())
  finishVisit(o)
  state().skip=k
  closeOrder(k,'FAILED',now)
  return {o,delta}
 }
 function decline(k,id){
  if(s.orderIds[k]!==id||s.orderState[k]!=='WAITING'||k!==tastingMenu.front()[0])return false
  const o=order(k)
  if(o.closed)return false
  const b=bond(o)
  b.declines=Math.min(3,(b.declines||0)+1)
  if(b.declines===3&&o.arrival&&state().pending?.friend===o.arrival.friend)state().pending=null
  change(-shopRep.loss())
  finishVisit(o)
  state().skip=k
  closeOrder(k,'DECLINED',Date.now())
  return true
 }
 const lines=[
  ['봄이의 동생','Bomi’s little sister','Младшая сестра Боми','봄이 언니가 제 몫까지 챙겨 줘요. 오늘은 제가 먼저 사 가려고요.','My big sister Bomi always saves me a piece. Today it’s my turn.','Старшая сестра Боми всегда оставляет мне кусочек. Сегодня моя очередь.','언니랑 나눠 먹을게요. 늘 고마워요!','We’ll share it. Thank you as always!','Разделю с сестрой. Спасибо вам!'],
  ['부지런한 아침형','Early bird','Жаворонок','오늘은 한 정거장 먼저 내려서 우체부 도토랑 걸어왔어요.','I got off one stop early and walked with Doto the postman.','Вышел на остановку раньше и прошёлся с почтальоном Дото.','덕분에 출근길이 기다려져요!','You make my commute a treat!','Ради вас хочется вставать пораньше!'],
  ['섬세한 수집가','Elegant collector','Ценительница','몽글이가 빌려준 책에 여기 포장 리본을 책갈피로 꽂았답니다.','I marked my place in Mongle’s book with your ribbon.','В книге, которую дал мне Монгли, закладкой служит ваша лента.','오늘도 마음에 쏙 들어요. 고마워요.','Just delightful, as always. Thank you.','Как всегда, восхитительно. Спасибо!'],
  ['느긋한 소풍꾼','Picnic lover','Любитель пикников','몽글이랑 소풍 가는 날이에요. 강가에 오리들이 먼저 와 있네요.','Mongle and I are picnicking today. The ducks got there first!','У нас с Монгли пикник. А утки уже заняли места!','소풍 가기 전에 꼭 들르게 돼요!','Every picnic starts here now!','Все мои пикники начинаются здесь!'],
  ['호기심 많은 평론가','Curious critic','Любознательный критик','나비가 표지를 그려 준 수첩에 첫입의 향을 적어 보려고요.','I’m noting the first aroma in my journal. Nabi painted its cover!','Хочу записать первый аромат в блокнот. Обложку рисовала Наби!','별 다섯 개 옆에 하트도 그렸어요.','Five stars and a little heart!','Пять звёзд и сердечко!'],
  ['통 큰 나눔쟁이','Generous host','Щедрый хозяин','곰돌이랑 간식 모임을 열었어요. 마지막 한 조각은 가위바위보로 정했죠!','Bruno and I started a snack club. We played rock-paper-scissors for the last bite!','У нас с Бруно клуб любителей перекусить! Последний кусочек разыграли в камень, ножницы, бумагу.','다들 고맙다고 꼭 전해 달래요!','Everyone sends their thanks!','Все передают спасибо!'],
  ['들뜬 축제지기','Parade leader','Душа праздника','도토가 이끄는 행진 연습 때 버터 향이 나면 다들 박자를 놓쳐요.','Doto leads our parade. One whiff of butter and we all miss a beat!','Дото ведёт парад. От запаха масла все сбиваются с ритма!','덕분에 오늘도 축제 같아요!','You make every day a festival!','С вами каждый день праздник!']
 ]
 // Replies are individual to the book's 16 bakers, in stable FRIENDS order.
 const chat=[
  ['첫 손님이 웃는 걸 보니까 나도 모르게 콧노래가 났어!','My first guest smiled and I started humming!','Первый гость улыбнулся, и я напеваю весь день!'],
  ['창가에서 잠깐 눈을 감았는데 점심이 저녁이 됐어.','I closed my eyes by the window at noon. Is it evening already?','У окна на миг закрылись глаза. Уже вечер?'],
  ['크기가 똑같은 딸기를 여섯 알이나 골랐어. 나란히 놓으니 예쁘더라.','I found six berries exactly the same size. They look lovely in a row.','Нашлось шесть одинаковых ягод. Как красиво они лежат в ряд!'],
  ['오늘은 눈을 감고도 페이스트리 결을 셀 수 있을 것 같아!','I bet I could count pastry layers with my eyes shut!','Даже с закрытыми глазами сосчитаю все слои теста!'],
  ['남은 도넛 구멍 반죽도 동글동글 구웠어. 한입씩 먹기 딱이야.','I baked the doughnut holes too. Perfect little bites.','Из обрезков от пончиков получились шарики на один укус.'],
  ['화덕이 식기도 전에 다음 판이 궁금해졌어. 같이 구울래?','The oven is still hot. Shall we try another batch?','Печь ещё горячая. Испечём ещё порцию?'],
  ['소금이 어느 쪽에 더 많이 붙는지 세어 봤어. 매듭 쪽이 이겼어!','I counted salt crystals. The knot of the pretzel won!','Считаю крупинки соли. На узелке кренделя их больше всего!'],
  ['컵케이크에 눈을 그렸더니 다들 날 따라 보는 거 있지!','I gave the cupcakes eyes. Now they’re all watching me!','У кексов теперь глазки. Все на меня смотрят!'],
  ['옆집 할머니가 사과 한 알을 주셨어. 파이를 구워서 같이 먹으려고.','My neighbor gave me an apple. We’ll share a pie.','Соседка угостила яблоком. Разделим с ней пирог.'],
  ['언덕 너머 지름길을 찾았어. 내일은 베이글을 챙겨서 더 멀리 가 볼래.','I found a shortcut over the hill. Tomorrow I’ll pack a bagel and go farther.','За холмом есть короткая тропа. Завтра возьму бейгл и пойду дальше.'],
  ['작은 딸기꽃이 피었어. 다음에 올 때 한 송이 보여 줄게.','A tiny strawberry blossom opened. I’ll show you next time.','Расцвела земляника. В следующий раз покажу цветок.'],
  ['세 번이나 납작해졌지만 네 번째 식빵은 구름처럼 부풀었어!','Three flat loaves, then the fourth rose like a cloud!','Три буханки осели, а четвёртая поднялась облачком!'],
  ['어젯밤 별 하나가 쿠키에 빠졌어. 어느 조각인지 맞혀 볼래?','A star fell into a cookie last night. Can you guess which one?','Вчера звезда упала в печенье. Угадаешь, в какое?'],
  ['한 상자 더 챙겼더니 돌아오는 길에 만난 친구들 몫까지 딱 맞았어.','That extra box had just enough for every friend I met.','Лишней коробки хватило на всех друзей по пути.'],
  ['오늘은 왕실 회의를 일찍 끝냈소. 갓 구운 쿠키를 놓칠 순 없지.','I dismissed the royal council early. Fresh cookies must not wait.','Сегодня совет завершился пораньше. Свежее печенье не ждёт.'],
  ['베이글과 어울리는 찻잔을 골랐어요. 오늘은 금테가 있는 잔이죠.','I chose a teacup for my bagel. Gold rimmed, today.','К бейглу сегодня подойдёт чашка с золотой каймой.']
 ]
 const seasonal=[
  ['성실한 배달부','Dedicated courier','Старательный курьер','눈길에 발자국이 두 줄이 됐어요. 도토가 마중 나왔거든요.','Two sets of tracks in the snow today. Doto walked me home.','Сегодня на снегу два следа. Дото проводил меня домой.'],
  ['낭만파','Romantic','Романтик','봄이네 꽃집에서 저를 위한 꽃을 골랐어요. 딱 한 송이요.','At Bomi’s flower shop I chose a flower just for me. Just one.','В лавке Боми я выбрала цветок для себя. Всего один.'],
  ['자유로운 탐험가','Free spirit','Искатель приключений','몽글이가 준 조개껍데기에서 파도 소리가 나요. 들어 볼래요?','Mongle gave me a shell that sounds like the sea. Want to listen?','Монгли подарил мне ракушку. В ней шумит море. Послушаете?'],
  ['색을 모으는 화가','Color collector','Знаток красок','나비와 단풍 색을 섞다가 구운 파이랑 똑같은 색을 찾았어요.','Mixing autumn colors with Nabi, I found the exact shade of pie crust.','Мы с Наби смешивали краски осени и получили точный цвет корочки пирога.']
 ]
 function profile(o){
  if(o.neighbor!=null)return neighbor(o.neighbor)
  if(o.arrival){
   const f=cozyCast.read(o.arrival.friend,li())
   return {trait:f.personality,story:tr(...chat[o.arrival.friend]),food:f.food}
  }
  if(key(o)>=7&&key(o)<castStart){
   const f=seasonal[key(o)-7]
   return {trait:f[li()],story:f[3+li()],food:bakerPath.dish(o)}
  }
  const i=key(o),row=lines[i]
  let story=row[3+li()]
  if(i===3){
   const boat=state().people[30].chat.token
   if(boat!=null)story=tr(
    '몽글이랑 '+['버터호','구름호'][boat]+'를 띄웠더니 오리들이 제 돗자리까지 따라왔어요!',
    'Mongle and I launched '+['Butter','Cloud'][boat]+'. The ducks followed us to my picnic blanket!',
    'Мы с Монгли спустили на воду «'+['Булочку','Облачко'][boat]+'». Утки пошли за нами до самого пледа!')
  }
  return {trait:row[li()],story,food:name(RECIPES[bakerPath.customer(i).bread[0]])}
 }
 function thanks(o){
  if(o.neighbor!=null)return neighbor(o.neighbor).thanks
  if(o.arrival)return tr('내 취향을 기억해 줬구나. 고마워!','You remembered my tastes. Thanks!','Ты помнишь мои вкусы. Спасибо!')
  if(key(o)>=7&&key(o)<castStart){
   const seasonalGuest={card:key(o)}
   return tastingMenu.thanks(seasonalGuest).slice(tastingMenu.visitor(seasonalGuest).name.length+3)
  }
  return lines[key(o)][6+li()]
 }
 function greeting(o){
  if(bond(o).chat?.last&&!tori.invitation(o)&&!smiling(o))return tr('지난번 얘기, 기억나요?','Remember our last chat?','Помните наш разговор?')
  if(o.arrival&&smiling(o))return thanks(o)
  if(o.arrival&&o.arrival.by==null)return visitor(o.arrival).line
  if(o.arrival)return tr('소개해 준 친구','Sent by','По совету')+' · '+displayName(o.arrival.by)
  return tori.invitation(o)||(smiling(o)?thanks(o):storefront.visitor(o).line)
 }
 function button(cls,text,fn){
  const b=node('button',cls,text)
  b.type='button';b.onclick=fn
  return b
 }
 const closeText=()=>tr('닫기','Close','Закрыть')
 function modal(){
  const d=node('dialog','parlor')
  d.setAttribute('aria-label',label())
  document.body.append(d)
  d.onclose=()=>d.remove()
  return d
 }
 function goal(){
  const g=memories.goal(),d=modal(),room=g.icon.startsWith('furniture/')||g.icon==='icons/coin'
  const tip=room?tr('앞으로 '+g.remaining+'건을 더 납품하면 내 방에서 받을 수 있어요.','Serve '+g.remaining+' more to unlock this in your room.','До награды в комнате осталось заказов: '+g.remaining+'.'):
    g.icon==='icons/crown'?tr('해금 조건을 도감에서 확인해요.','See unlock goals in your collection.','Условия открытия есть в коллекции.'):tr(
   'Lv.'+g.nextLevel+'까지 '+g.remainingXP+' XP 남았어요.',
   g.remainingXP+' XP to reach Lv.'+g.nextLevel+'.',
   'До Lv.'+g.nextLevel+' осталось '+g.remainingXP+' XP.'
  )
  d.append(artImage(window.v50Files[g.icon]),node('h2','',(g.current||g.title)+' · '+g.progress),node('p','',tip),
   button('buy',room?tr('내 방 보기','Visit room','В комнату'):tr('햄찌 보기','Meet bakers','К хомячкам'),()=>{d.close();home.navigate(room?'attic':'collect')}),
   button('quiet',closeText(),()=>d.close()))
  d.showModal()
 }
 function talk(k,o){if(o.id===s.orderIds[k])counterHall.enter(k)}
 function refusal(k,o){
  return button('turnAway',tr('오늘은 거절하기','Decline request','Отказать')+' · '+fame()+' −'+shopRep.loss(),()=>{
   if(o.id===s.orderIds[k])counterHall.enter(k,'refuse')
  })
 }
 function bake(k,o,timed=false){
  let ready=false
  act(()=>{
   if(s.orderIds[k]!==o.id)return
   if(o.state==='WAITING'&&!acceptOrder(k,o.id,Date.now(),timed))return
   if(s.orderState[k]!=='ACCEPTED')return
   if(s.kitchenRecipe>=0&&s.kitchenStage<5){
    ready=s.activeOrder===k&&s.kitchenOrderId===o.id
    if(ready)s.fest.batch.front=true
    return
   }
   ready=initKitchen(o.i,k)
   if(ready){s.fest.batch.front=true;s.fest.batch.preference=sundown.preference(o)}
  })
  if(ready){sound('tap');home.navigate('orders',1)}
  else home.navigate('orders')
 }
 function draw(host,compact=false){
  const k=tastingMenu.front()[0]
  if(!s.orderQty[k]||!RECIPES[s.orderRecipe[k]])return
  const o=order(k)
  if(o.closed){
   if(shopRep.practice()){
    const text=shopRep.practiceLabel()
    if(host.textContent!==text)host.replaceChildren(button('buy welcomeStrip',text,shopRep.startPractice))
    return
   }
   const message=tr('더 찾아올 손님이 없어요.','No more guests will visit.','Гости больше не придут.')
   if(host.textContent!==message)host.replaceChildren(node('p','',message))
   return
  }
  const waiting=o.state==='WAITING',b=bond(o),v=storefront.visitor(o)
  const sig=JSON.stringify([lang,day(),s.tools[2],growth.power(9),k,o.id,o.type,o.i,o.state,o.card,o.regular,o.arrival,o.neighbor,o.familiar,o.qty,o.reward,
   b,state().rep,state().revival?.step,greeting(o),bakerPath.dish(o),s.activeOrder,!!s.job,s.kitchenStage,!!s.fest.batch.parcel,s.stock[o.i]>=o.qty,compact?0:s.stock[o.i]])
  if(host.firstElementChild?.dataset.key===sig)return
  if(compact)return counterHall.strip(host,k,o,sig)
  const card=node('div','welcomeCard fullCounter')
  card.dataset.key=sig;card.dataset.slot=k
  const stage=node('div','guestStage'),face=artImage(portrait(o),'greeter')
  face.onerror=()=>{face.onerror=null;face.src=portrait(o,false)}
  face.loading='eager'
  const request=node('div','guestRequest'),who=node('div','guestName')
  who.append(node('b','',v.name),node('span','',(loyal(b)?regular()+' ':'')+'♥ '+b.heart))
  const bread=node('div','counterBread')
  bread.append(bakerPath.dishArt(o))
  const details=node('div','counterBill')
  details.append(node('strong','',bakerPath.dish(o)+' × '+o.qty),node('span','',fmt(o.reward)+' G'))
  bread.append(details)
  for(const img of bread.querySelectorAll('img'))img.loading='eager'
  request.append(who,node('div','remark',greeting(o)),bread)
  stage.append(face,request)
  const buttons=node('div','counterActions')
  const progress=b.chat?.active?.ticket===o.id?b.chat.active.picks.length:0
  const chat=button('talkGuest',progress===3?tr('대화 보기','Read chat','Диалог'):progress?tr('대화 계속','Continue chat','Продолжить'):tr('대화하기','Chat','Диалог'),()=>talk(k,o))
  card.append(stage)
  {
   const info=node('div','counterInfo')
   const timer=node('small','ordertimer')
   timer.id='orderTimer'+k
   info.append(node('b','',fame()+' '+state().rep+'/100'),timer,node('span','',t('inStock')+' '+fmt(s.stock[o.i])+'/'+o.qty))
   card.prepend(info)
   const extras=node('div','extraNotes')
   extras.append(node('small','estimate'),node('small','vipTime'))
   if(o.i===9)extras.append(node('b','cakePremium',cakeStudio.rare()))
   else if(bakerPath.special(o))extras.append(node('small','',bakerPath.specialLabel()))
   card.append(extras)
   if(waiting){
    const pick=button('quiet acceptOrder',tr('여유롭게 받기','No timer','Без таймера'),()=>act(()=>acceptOrder(k,o.id)))
    const timed=button('quiet timed',tr('도전','Timed','Вызов')+' · '+Math.ceil(orderLimit(k,o.id)/1000)+tr('초','s',' с'),()=>act(()=>acceptOrder(k,o.id,Date.now(),true)))
    buttons.append(chat,pick,timed)
   }else{
    const busy=s.kitchenRecipe>=0&&s.kitchenStage<5
    const pick=button('quiet bakeNow',busy?tr('이어서 하기','Resume','Продолжить'):tr('직접 굽기','Bake','Испечь'),()=>s.fest.batch.parcel?counterHall.enter():busy?home.navigate('orders',1):bake(k,o))
    pick.disabled=!!s.job&&!busy
    const stock=button('buy',tr('재고 납품','From stock','Из запаса'),()=>{
     let result
     act(()=>{if(s.orderIds[k]===o.id&&deliverOrder(k))result=note(o)})
     if(result){
      const d=modal()
      d.append(artImage(portrait(o,true)),node('h2','',v.name),node('p','',result),button('buy',closeText(),()=>d.close()))
      d.showModal()
     }
    })
    stock.disabled=s.stock[o.i]<o.qty||!!s.fest.batch.parcel
    buttons.append(chat,pick)
    if(!shopRep.mission()||shopRep.mission().step===1)buttons.append(stock)
   }
  }
  card.append(buttons)
  if(waiting&&!shopRep.mission())card.append(refusal(k,o))
  host.replaceChildren(card)
 }
 return {key,displayName,thanks,loyal,neighbor,neighborStart,total,blocked,unavailable,expired:o=>finishVisit(o),admit,reserve,bond,profile,bake,clean,arrival,arrive,served,visitor,portrait,disappointed,spoil,note,medal,decline,goal,draw,label}
})()
