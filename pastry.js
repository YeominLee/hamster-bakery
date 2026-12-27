// A tasting card borrows a recipe for one customer. It never changes the oven unlocks.
const tastingMenu=(()=>{
 const tr=(...labels)=>labels[li()]
 const specials=[
  [0,-1], [7,-1,'초코칩 쿠키','Chocolate chip cookie','Печенье с шоколадом'],
  [9,-1], [3,-1], [4,-1], [8,-1],
  [5,5,'축하 컵케이크','Celebration cupcake','Праздничный капкейк'],
  [3,5,'눈꽃 초코 식빵','Snowflake cocoa loaf','Снежный хлеб с какао'],
  [5,4,'봄꽃 딸기 컵케이크','Blossom cupcake','Весенний капкейк'],
  [6,4,'여름 베리 베이글','Summer berry bagel','Летний бейгл с ягодами'],
  [8,2,'단풍 버터 파이','Autumn butter pie','Осенний пирог с маслом']
 ]
 const visitors=[
  [6,'눈꽃 우체부','Snow postie','Зимний почтальон','눈길을 걸어온 친구랑 나눌게요.','For a friend who walked through the snow.','Угощу друга с мороза.'],
  [2,'꽃집 주인','Florist','Цветочница','첫 꽃다발에 곁들일래요.','For the first bouquet.','К первому букету.'],
  [4,'바다 여행자','Beachcomber','Морской гость','바닷가에서 먹을 거예요.','A treat for the beach!','Возьму на пляж!'],
  [5,'숲속 화가','Forest artist','Художник','단풍을 그리며 먹을래요.','For painting the leaves.','Перекушу на пленэре.']
 ]
 const fresh=()=>({menu:[null,null,null],served:[],serviceDay:0,next:0,cards:[-1,-1,-1],seasonDay:'',regulars:[-1,-1,-1],batch:-1})
 function restore(a){
  const data=fresh(),v=a.tasting
  if(!v){data.next=-1;return data}
  data.serviceDay=int(v.serviceDay,0,10000000)
  if(Array.isArray(v.served))data.served=v.served.filter(i=>Number.isInteger(i)&&i>=0&&i<10).slice(-7)
  data.menu=data.menu.map((_,k)=>{
   const m=v.menu?.[k]
   if(!m||m.id!==a.orderIds?.[k]||!Number.isInteger(m.id))return null
   if(m.pending===true)return {id:m.id,pending:true}
   if(!Array.isArray(m.pair)||m.pair.length!==2||!m.pair.every(i=>Number.isInteger(i)&&i>=0&&i<9)||!m.pair.includes(a.orderRecipe?.[k]))return null
   return {id:m.id,pair:m.pair.slice()}
  })
  const valid=(n,i)=>Number.isInteger(n)&&specials[n]&&specials[n][0]===i?n:-1
  data.cards=data.cards.map((_,k)=>valid(v.cards?.[k],a.orderRecipe?.[k]))
  data.batch=valid(v.batch,a.kitchenRecipe)
  // Keep Tori's two choices and the ticket's original pricing across reloads.
  const src=v.source
  if(src&&Number.isInteger(src.id)&&a.orderIds?.includes(src.id)&&Number.isInteger(src.i)&&src.i>=0&&src.i<RECIPES.length)
   data.source={id:src.id,i:src.i,card:valid(src.card,src.i)}
  data.next=int(v.next,-1,7)
  data.seasonDay=/^\d{4}-\d\d-\d\d$/.test(v.seasonDay)?v.seasonDay:''
  data.regulars=data.regulars.map((_,k)=>[0,1,3].includes(v.regulars?.[k])?v.regulars[k]:-1)
  return data
 }
 function assign(k,n){
  s.tasting.cards[k]=n
  s.orderRecipe[k]=specials[n][0]
  s.orderQty[k]=3
 }
 function welcome(){
  // Never replace an existing queue, even a partially completed tutorial.
  if(s.tasting.next||s.baked||s.orders||s.job||s.kitchenRecipe>=0||s.ovenLevel!==1||
     !s.orderIds.every((id,k)=>id===k&&s.orderState[k]==='WAITING'&&s.orderRecipe[k]===0))return
  assign(0,0);assign(1,1);s.tasting.next=2
  seasonal(2,new Date())
 }
 function seasonal(k,date){
  assign(k,7+memories.season(date))
  s.tasting.seasonDay=day(date)
 }
 function refill(k,now,completed){
  const v=s.tasting,prior=v.cards[k],date=new Date(now)
  if(v.source&&!s.orderIds.includes(v.source.id))delete v.source
  v.menu[k]=null
  v.cards[k]=v.regulars[k]=-1
  if(prior>=0&&prior<7&&v.next<7){
   assign(k,completed?v.next++:prior)
   if(!completed&&prior===0&&!counter.unavailable(0))v.regulars[k]=0
  }
  else if(completed&&!shopRep.mission()&&![2,6].includes(s.orderKind[k])&&v.seasonDay!==day(date)&&!v.cards.some(n=>n>=7))seasonal(k,date)
 }
 // Only new ordinary tickets enter the rotating menu. Freeze the selection
 // once that ticket reaches the front, including across a reload or refusal.
 function queue(k){
  const v=s.tasting
  if((v.next===7||v.next===-1||v.next===0&&s.orders>0&&!v.cards.some(n=>n>=0&&n<7))&&v.cards[k]<0&&s.orderRecipe[k]!==9&&!shopRep.mission())
   v.menu[k]={id:s.orderIds[k],pending:true}
 }
 function sold(i){
  const v=s.tasting,d=bakeryDays.week().day
  if(v.serviceDay!==d){v.served=[];v.serviceDay=d}
  v.served.push(i)
 }
 function prepare(){
  const k=front()[0],v=s.tasting,m=v.menu[k]
  if(!m?.pending||m.id!==s.orderIds[k]||s.orderState[k]!=='WAITING'||shopRep.mission())return
  const o=order(k)
  if(o.closed||o.card>=0||o.i===9||o.regular>=0||tori.invitation(o))return
  const id=counter.key(o),past=v.serviceDay===bakeryDays.week().day?v.served:[]
  const avoid=counter.bond(o).chat?.pages?.at(-1)?.i
  const prefer=guestStories.pair(id)
  const options=Array.from({length:9},(_,j)=>(m.id+j)%9)
   .filter(i=>past.filter(x=>x===i).length<2)
  function score(i){
   return (past.includes(i)?8:0)+(i===avoid?4:0)+(i>=s.ovenLevel?2:0)+(i===o.i?-1:0)
  }
  options.sort((a,b)=>score(a)-score(b))
  // A guest's named pastry is a one-order tasting, never a permanent unlock.
  const first=!counter.bond(o).count&&id>=11&&id<27
  const match=first&&options.includes(prefer[0])?prefer[0]:options[0]
  const alt=prefer.find(i=>i!==match&&options.includes(i))??options.find(i=>i!==match)
  m.pair=[match,alt];delete m.pending
  s.orderRecipe[k]=match
  if(first&&id===19&&match===8)s.orderQty[k]=2
  else if(match>=s.ovenLevel)s.orderQty[k]=Math.min(3,s.orderQty[k])
 }
 function label(n){const item=specials[n];return item?.length>2?item[2+li()]:''}
 const taste=n=>specials[n]?.[1]??-1
 function thanks(o){
  if(o.card<7||!visitors[o.card-7]||o.familiar!=null&&o.familiar!==o.card)return ''
  return visitor(o).name+' · '+tr(...[
   ['장갑을 벗었는데도 손이 따뜻해요.','Even without mittens, my paws are warm!','Как тепло лапкам даже без варежек!'],
   ['꽃다발보다 더 향긋한데요!','It smells sweeter than my bouquet!','Ароматнее моего букета!'],
   ['파도 소리 들으며 나눠 먹을게요.','We’ll share it by the waves.','Разделим под шум прибоя.'],
   ['이 노릇한 빛을 그림에 담고 싶어요.','I want to paint that golden crust.','Хочу нарисовать эту золотистую корочку.']
  ][o.card-7])
 }
 function visitor(o){
  const row=visitors[o.card-7]
  if(row)return {id:row[0],name:row[1+li()],line:row[4+li()]}
 }
 // Schedule return visits on ordinary tickets, never change a ticket's quantity,
 // timing, reward, recipe or accepted customer when the date changes.
 function invite(){
  if(shopRep.mission())return
  const v=s.tasting, today=day()
  if(!counter.unavailable(0)&&(s.memories.tori.rows.length||home.active&&s.orders>0&&!v.cards.includes(0))&&tori.due()&&!v.regulars.includes(0)){
   // A VIP can be Tori too. Keep its quantity, premium, tip window and ID.
   const free=[0,1,2].filter(k=>!counter.arrival(k,s.orderIds[k])&&v.cards[k]<7&&v.regulars[k]===-1&&s.orderState[k]==='WAITING')
   const slot=free.find(k=>![2,6].includes(s.orderKind[k]))??free[0]
   if(slot!==undefined)v.regulars[slot]=0
  }
  const waiting=[3,1].filter(id=>{
   const log=s.memories.visits[id]
   return !counter.unavailable(id)&&log.length&&log.length<3&&log.at(-1).date<today&&!v.regulars.includes(id)
  }).sort((a,b)=>s.memories.visits[a].at(-1).date.localeCompare(s.memories.visits[b].at(-1).date))
  for(const k of [0,1,2]){
   if(!waiting.length)break
   if(!counter.arrival(k,s.orderIds[k])&&v.cards[k]<7&&v.regulars[k]===-1&&s.orderState[k]==='WAITING'&&![2,6].includes(s.orderKind[k]))
    v.regulars[k]=waiting.shift()
  }
 }
 function front(){
  function rank(k){
   if(s.activeOrder===k)return -4
   if(s.orderState[k]==='ACCEPTED')return s.calm[k]?-2:-3
   if(s.memories.counter.skip===k)return 101
   if(s.tasting.regulars[k]===0)return -1.5
   if(s.tasting.regulars[k]>=0)return -1
   if(s.tasting.cards[k]>=0)return s.tasting.cards[k]
   if(s.orderRecipe[k]===9)return -.5
   return counter.arrival(k,s.orderIds[k])?11:99
  }
  return [0,1,2].sort((a,b)=>rank(a)-rank(b)||s.orderDue[a]-s.orderDue[b]||s.orderIds[a]-s.orderIds[b])
 }
 return {fresh,restore,queue,sold,prepare,welcome,refill,thanks,visitor,invite,front,label,taste}
})()
