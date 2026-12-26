// Account-local snapshots only. Store IDs, never HTML or translated text.
const memories=(()=>{
 const tr=(...a)=>a[li()]
 const asset=id=>'assets/renewal/'+id+'.webp'
 const topping=i=>i>=0?t(['toppingSugar','toppingBerry','toppingChoc'][i]):''
 const validDay=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)?d:''
 const pastry=r=>({
  card:Number.isInteger(r?.card)&&r.card>=0&&r.card<=10?r.card:-1,
  i:Number.isInteger(r?.i)&&RECIPES[r.i]?r.i:-1,
  top:Number.isInteger(r?.top)&&r.top>=0&&r.top<3?r.top:-1,
  flavor:Number.isInteger(r?.flavor)&&INGREDIENTS[r.flavor]?r.flavor:-1,
  date:validDay(r?.date)
 })
 // Milestones derive from settled orders. No currency or duplicate inventory grants.
 const rewards=[[1,15],[3,35],[5,25],[10,45]]
 const gifts=count=>rewards.filter(([n])=>count>=n).map(([,i])=>i)
 function goal(){
  const n=[1,3,5,7,10].find(x=>s.orders<x&&(x!==7||s.home.level===1))
  if(n){
   const gift=rewards.find(([k])=>k===n)?.[1]
   const title=n===7?tr('집 확장 −50%','Room −50%','Комната −50%'):name(DECORS[gift])
   return {title,remaining:n-s.orders,icon:n===7?'icons/coin':'furniture/'+gift,progress:s.orders+'/'+n}
  }
  const lv=growth.level(s.skin),max=growth.thresholds[lv]
  if(max){
   const xp=s.crew[s.skin]?.xp||0
   // The receipt describes a future goal. The home badge shows today's level.
   return {title:growth.nickname(s.skin)+' Lv.'+(lv+1),current:growth.levelName(),nextLevel:lv+1,remainingXP:max-xp,
    icon:'hamsters/'+s.skin+'/idle',progress:xp+'/'+max+' XP'}
  }
  return {title:tr('햄찌 도감','Bakers','Пекари'),icon:'icons/crown',progress:s.unlockedSkins.length+'/'+FRIENDS.length}
 }
 const roomCost=()=>s.home.level===1&&s.orders>=7?400:s.home.level*800
 function milestone(n){
  const gift=rewards.find(([k])=>k===n)
  if(gift)return tr('내 방 선물 · ','Room gift · ','Подарок · ')+name(DECORS[gift[1]])+(n===5?tr(' · 로스티의 주문 목표 달성!',' · Rusty’s order goal met!',' · Цель заказов выполнена!'):'')
  if(n===7&&s.home.level===1)return tr('첫 집 확장 50% 할인','First room upgrade half price','Скидка 50% на первое расширение')
  return ''
 }
 function plate(stage,i,sig){
  let label=$('plateLabel')
  if(!label){label=node('div','');label.id='plateLabel';$('workArt').append(label)}
  label.hidden=stage<4
  if(label.hidden)return
  const f=s.path.flavor,top=s.fest.batch.topping
  const dish=sig?name(sig):s.fest.batch.secret?bakerPath.secretName(i):tastingMenu.label(s.tasting.batch)||bread({i,flavor:f})
  const key=JSON.stringify([dish,top,lang,stage])
  if(label.dataset.key===key)return
  label.dataset.key=key;label.replaceChildren(node('span','',dish))
  if(!sig&&f>=0&&!(i===0&&f===5))label.prepend(itemArt('ingredients',f))
  if(stage===5&&top>=0)label.append(node('span','',bakebook.finishName(i,top)))
 }
 function recall(id){
  const m=s.memories,r=m.crew[id]
  if(!r||r.i<0)return growth.message(id)
  const dish=bread(r)
  const finish=r.top<0?tr('갓 구운 빵 냄새, 참 좋았지?','I loved that fresh-baked smell.','Как пахла свежая выпечка!'):
   tr(...[
    ['설탕이 눈처럼 내려앉았지.','The sugar settled like snow.','Сахар лёг как снег.'],
    ['제일 빨간 딸기를 골랐잖아.','We picked the reddest berry.','Мы выбрали самую яркую ягодку.'],
    ['초콜릿이 내 코에도 묻었어!','I got chocolate on my nose!','У меня даже нос был в шоколаде!']
   ][r.top])
  const g=id===0&&m.guest>=0&&m.visits[m.guest].at(-1)
  if(g&&g.date===r.date&&r.date===m.last.date&&g.i===r.i&&g.top===r.top){
   const who=guest(m.guest)
   return tr(who+'에게 건넨 '+dish+', 기억나? ','Remember the '+dish+' we gave '+who+'? ',who+' до сих пор вспоминает наш заказ «'+dish+'». ')+finish
  }
  return tr('우리 같이 만든 '+dish+', 기억나? ','Remember our '+dish+'? ','Помнишь, как мы пекли «'+dish+'»? ')+finish
 }
 function clean(m={}){
  const visits={}
  for(const id of [0,3,1]){
   const rows=m?.visits?.[id]
   visits[id]=Array.isArray(rows)?rows.slice(0,3).map(pastry).filter(r=>r.date&&r.i>=0):[]
  }
  const scenes=Object.fromEntries(['bed','sofa','tea'].map(id=>[id,validDay(m?.scenes?.[id])]))
  const photos=(Array.isArray(m?.photos)?m.photos:[]).slice(0,24).filter(p=>Number.isInteger(p?.id)&&p.id>=0&&p.id<16&&validDay(p.date)).map(p=>({
   flower:[0,1].includes(p.flower)?p.flower:-1,positions:atticStudio.layout(p.positions),visitor:Number.isInteger(p.visitor)&&p.visitor>=0&&p.visitor<16?p.visitor:-1,layout:Array.isArray(p.layout)?p.layout.slice(0,4).map(i=>Number.isInteger(i)&&DECORS[i]?i:-1):null,
   gifts:[0,3,1].filter(i=>Array.isArray(p.gifts)&&p.gifts.includes(i)),crown:p.crown===true,
   tint:['#33347152','#ffc16b36'].includes(p.tint)?p.tint:'transparent',
   date:p.date,id:p.id,scene:p.id===0&&['bed','sofa','tea'].includes(p.scene)?p.scene:'',
   look:['idle','pin','mantle','honor','master'].includes(p.look)?p.look:'idle'
  }))
  const book=bakebook.restore(m?.book)
  return {counter:counter.clean(m),tori:tori.clean(m),studio:keepsake.clean(m?.studio),book,display:Number.isInteger(m?.display)&&book[m.display]?m.display:-1,photos,scenes,visits,guest:[0,3,1].includes(m?.guest)?m.guest:-1,crew:Array.from({length:16},(_,i)=>pastry(m?.crew?.[i])),last:pastry(m?.last),choice:pastry(m?.choice),perfect:pastry(m?.perfect),
   letters:[0,1,2].map(i=>validDay(m?.letters?.[i])),pet:validDay(m?.pet)}
 }
 function note(i,top,baker,perfect=false,flavor=-1){
  const m=s.memories
  const bake=pastry({i,top,flavor,card:s.kitchenStage===5&&s.kitchenRecipe===i?s.tasting.batch:-1,date:day()})
  m.crew[baker]=bake
  if(baker!==0)return
  m.last=bake
  if(top>=0)m.choice=bake
  if(perfect)m.perfect=bake
  if(!m.letters[0])m.letters[0]=day()
  if(i===growth.favorite(0)&&!m.letters[1])m.letters[1]=day()
 }
 function pet(){
  if(s.skin!==0)return
  s.memories.pet=day()
  if(!s.memories.letters[2])s.memories.letters[2]=day()
 }
 const letters=[
  ['첫 빵을 꺼내던 순간, 네 손도 내 발도 밀가루투성이였지. 그날의 냄새를 기억할게.','Our first loaf left flour on your fingers and my paws. I’ll remember that smell.','После первой выпечки твои пальцы и мои лапки были в муке. Запомню этот аромат.'],
  ['크루아상 끝이 제일 바삭하잖아. 한쪽은 너 주려고 남겨 뒀어.','The tips of a croissant are the crispiest. I saved one for you.','Кончики круассана такие хрустящие. Один я оставил тебе.'],
  ['네가 쓰다듬어 주면 오븐 소리도 멀어져. 오늘은 우리 조금 천천히 가자.','When you pet me, even the oven goes quiet. Let’s take our time today.','Когда ты меня гладишь, даже печка затихает. Давай сегодня не спешить.']
 ]
 const bread=r=>tastingMenu.label(r.card)||(r.flavor>=0?inameSafe(r.flavor)+' ':'')+name(RECIPES[r.i])
 const inameSafe=i=>name(INGREDIENTS[i])
 function line(fallback,now=new Date()){
  if(s.skin!==0){
   const last=s.memories.crew[s.skin]
   if(last?.i===growth.favorite(s.skin)&&Math.floor(+now/8500)%2)return growth.message(s.skin)
   return fallback
  }
  const m=s.memories,r=m.last,hour=now.getHours()
  if((hour>=22||hour<6)&&Math.floor(+now/8500)%2)return tr('졸려… 같이 쉴까?','Sleepy… a little rest?','Хочется спать… Отдохнём?')
  const lines=[hour<11?tr('아침 빵 냄새야!','Fresh morning bread!','Пахнет свежим хлебом!'):fallback]
  lines.push(tr(...seasons[season(now)]))
  if(m.studio.first>=0&&m.studio.days>1)lines.push(tr('우리 첫 빵, ','Our first bake: ','Первая выпечка — ')+name(RECIPES[m.studio.first])+'!')
  if(m.studio.lastDay&&m.studio.lastDay<day(now)&&(+now-Date.parse(m.studio.lastDay))>172800000)lines.unshift(tr('다시 와 줬네! 보고 싶었어.','I missed you!','Я скучал по тебе!'))
  if(r.i>=0){
   const yesterday=new Date(now);yesterday.setDate(now.getDate()-1)
   const when=r.date===day(yesterday)?tr('어제 만든 ','Yesterday’s ','Вчерашний '):''
   lines.push(when+bread(r)+tr(' 기억나?','… remember?','… помнишь?'))
   if(r.i===growth.favorite(0))lines.unshift(tr('내 최애, 크루아상!','My favourite croissant!','Любимый круассан!'))
  }
  if(m.choice.top>=0)lines.push(tr(...[
   ['오늘도 설탕 눈 내리게 해 줄래?','More sugar snow today?','Ещё сахарного снега?'],
   ['딸기 꼭지, 내가 따 줄게!','I’ll hull the berries!','Я почищу клубнику!'],
   ['초콜릿 향이 아직도 나!','I still smell chocolate!','Всё ещё пахнет шоколадом!']
  ][m.choice.top]))
  if(m.guest>=0&&m.visits[m.guest].length)lines.push(tr(...({
   0:['토리 언니는 빵 잘 먹었을까?','Did Tori’s sister like it?','Понравилось сестре Тори?'],
   3:['곰돌이 소풍 얘기 듣고 싶어!','How was Bruno’s picnic?','Как прошёл пикник Бруно?'],
   1:['첫차 손님, 오늘도 만날까?','Will our commuter be back?','Пассажир ещё зайдёт?']
  })[m.guest]))
  return lines[Math.floor(+now/8500)%lines.length]
 }
 function bind(root){
  const button=root.querySelector('.character'),hero=root.querySelector('.hero')
  const still=()=>!s.job&&s.restUntil<=Date.now()&&$('bake').dataset.phase==='idle'
  let held=false,spot=0
  button.addEventListener('pointerdown',()=>{held=false})
  button.addEventListener('click',e=>{
   if(held&&e.detail){e.stopImmediatePropagation();held=false}
  },true)
  button.addEventListener('click',react)
  function react(){
   menuTour.touched('pet')
   if(s.restUntil<=Date.now()){
    const id=counter.visitor({friend:s.skin}).id
    if(held)bakeryAudio.petBaker(id)
    else bakeryAudio.tapBaker(id)
   }
   if(!still())return
   root.querySelector('.smile').src=window.v50Files['hamsters/'+s.skin+'/celebrate']
   button.classList.remove('blinking');button.classList.add('nuzzle')
   act(pet);button.dataset.petSpot=spot
   setTimeout(()=>button.classList.remove('nuzzle'),1500)
  }
  let turn=0
  function idle(){
   if(document.hidden||!button.offsetWidth||!still()||button.classList.contains('nuzzle')||quiet())return
   const night=new Date().getHours()
   const pose=['wave','sniff',night>=22||night<6?'doze':'peek','peek'][turn++%4]
   button.dataset.mood=pose
   if(pose==='doze'&&s.skin===0&&!growth.wearing(0)){
    const blink=root.querySelector('.blink')
    blink.src=asset('blink')
    if(blink.naturalWidth)button.classList.add('blinking')
   }
   setTimeout(()=>{delete button.dataset.mood;button.classList.remove('blinking')},1900)
  }
  const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
  setInterval(idle,11300)
  button.addEventListener('pointerdown',()=>{delete button.dataset.mood;button.classList.remove('blinking')})
  const petButton=root.querySelector('.name')
  let timer
  button.addEventListener('pointerdown',e=>{const r=hero.getBoundingClientRect();spot=(e.clientY-r.top)/r.height<.34?1:(e.clientY-r.top)/r.height>.73?2:0;clearTimeout(timer);timer=setTimeout(()=>{held=true;react()},450)})
  for(const event of ['pointermove','pointercancel','pointerup','pointerleave'])button.addEventListener(event,()=>clearTimeout(timer))
  petButton.title=tr('햄찌 정보','Baker profile','Профиль')
  setInterval(()=>{
   if(document.hidden||!button.offsetWidth||!still()||button.classList.contains('nuzzle')||button.dataset.mood||s.skin!==0||growth.wearing(0)||matchMedia('(prefers-reduced-motion:reduce)').matches)return
   const img=root.querySelector('.blink')
   if(!img.hasAttribute('src'))img.src=asset('blink')
   if(!img.naturalWidth||!hero.src.endsWith('/0/idle.webp'))return
   button.classList.add('blinking')
   setTimeout(()=>button.classList.remove('blinking'),150)
  },4500)
 }
 const tales=[
  {id:0,desired:1,gift:1,chapters:[
   ['언니가 첫 야간 근무를 시작했어요. 반쪽은 내일 아침까지 남겨 둘래요.','My sister started working nights. I’ll save half for her breakfast.','Сестра впервые работает ночью. Половинку оставлю ей на завтрак.'],
   ['언니가 빈 봉투에 해를 그려 줬어요. 다음엔 제가 딸기로 해를 그릴래요!','She drew a sunrise on the empty bag. Next time I’ll make one with berries!','На пустом пакете она нарисовала солнце. В следующий раз выложу его из ягод!'],
   ['오늘은 같이 아침을 먹었어요. 언니랑 고른 튤립을 보낼게요. 우리 아침을 지켜 줘서 고마워요.','We finally had breakfast together. We picked these tulips for you. Thank you for saving our mornings.','Сегодня мы завтракали вместе. Дарим тебе тюльпаны. Спасибо за наше утро!']
  ]},
  {id:3,desired:2,gift:2,chapters:[
   ['소풍 바구니가 크죠? 전학 온 아이 옆에 앉아 보려고요.','Big picnic basket, isn’t it? I want to sit with the new kid.','Большая корзинка, да? Хочу сесть рядом с новеньким.'],
   ['빵을 나눴더니 돗자리 한쪽을 내줬어요. 초콜릿을 좋아한대요.','I shared a bun and he shared his picnic blanket. He loves chocolate.','Я поделился булочкой, а он пледом. Оказывается, он любит шоколад.'],
   ['둘만의 소풍 모임이 생겼어요. 이 작은 곰은 명예 회원이에요. 용기를 나눠 줘서 고마워요!','We started a picnic club! This teddy is an honorary member. Thanks for giving me courage.','Мы открыли клуб пикников! Этот мишка — почётный член. Спасибо за смелость!']
  ]},
  {id:1,desired:0,gift:4,chapters:[
   ['매일 첫차를 타요. 오늘은 역에서 늘 마주치는 분 몫도 샀어요.','I catch the first train. Today I bought extra for someone I see at the station.','Езжу первой электричкой. Сегодня взял ещё и для знакомой со станции.'],
   ['그분이 따뜻한 차를 건넸어요. 내일은 설탕이 눈처럼 내린 빵을 나눌래요.','She brought tea! Next time I’ll share a bun dusted with sugar like snow.','Она принесла чай! В другой раз угощу её булочкой с сахарным снегом.'],
   ['이젠 첫차를 같이 기다려요. 어두운 새벽을 밝혀 준 빵집에 별을 선물할게요.','Now we wait together. A star for the bakery that lit up my mornings.','Теперь ждём поезд вместе. Дарю звезду пекарне, что освещала мои рассветы.']
  ]}
 ]
 const guest=id=>id===1?tr('첫차 손님','Commuter','Пассажир'):id===0?tr('토리','Tori','Тори'):tr('곰돌이','Bruno','Бруно')
 const taleFor=o=>tales.find(v=>v.id===counter.key(o))
 function story(o,now=Date.now()){
  const tale=taleFor(o)
  if(!tale)return ''
  const log=s.memories.visits[tale.id],today=day(new Date(now))
  if(log.length===3)return tr('소중한 단골','Dear regular','Любимый гость')
  if(log.length&&log.at(-1).date>=today)return tr('다음 날에 만나요','See you another day','До завтра')
  return guest(tale.id)+' · '+(log.length+1)+'/3 · '+(log.length===2?tr('특별 부탁 ','Wish: ','Просьба: ')+topping(tale.desired):tr('수제 이야기','Bake by hand','Испеките сами'))
 }
 function visit(o,pick,now){
  const tale=taleFor(o)
  if(!tale)return ''
  const log=s.memories.visits[tale.id],date=day(new Date(now)),prev=log.at(-1)
  if(prev&&prev.date>=date||log.length===3)return ''
  const entry=pastry({date,card:o.card,i:o.i,top:pick,flavor:bakerPath.taste(o)})
  log.push(entry)
  s.memories.guest=tale.id
  let reply=pick===tale.desired?tr('딱 좋아요!','Just right!','Как я люблю!'):tr('고마워요!','Thank you!','Спасибо!')
  if(prev&&prev.i===o.i)reply+=tr(' 지난번 그 빵이네요!',' The same bread as last time!',' Как в прошлый раз!')
  return [guest(tale.id)+' · '+reply,tr(...tale.chapters[log.length-1]),log.length<3&&nextVisit(tale.id)].filter(Boolean).join('\n')
 }
 function nextVisit(id){
  const log=s.memories.visits[id]
  if(!log?.length)return ''
  if(log.length>=3)return tr('늘 먹던 빵이요!','The usual, please!','Мне как обычно!')
  const hint=log.length===2?topping(tales.find(t=>t.id===id).desired):id===0?tr('언니의 답장','Her sister’s reply','Ответ сестры'):id===3?tr('소풍 친구','Picnic friends','Друзья на пикнике'):tr('첫차의 인사','Station greetings','Встреча на станции')
  return (log.at(-1).date===day()?tr('실제 내일 · ','Tomorrow (local) · ','Завтра по календарю · '):tr('다음 방문 · ','Next visit · ','Следующий визит · '))+hint
 }
 function history(host){
  if(host.id==='tales')tori.archive(host)
  for(const tale of tales){
   if(tale.id===0){
    const archive=host.querySelector('.toriLog')
    const past=s.memories.visits[0]
    if(archive&&past.length){
     const notes=node('details','letter')
     notes.append(node('summary','',tr('토리의 지난 방문 기록','Tori’s past visits','Прошлые визиты Тори')))
     past.forEach((r,i)=>notes.append(node('p','',r.date+' · '+(guestStories.caption(tale.id,r.date)||tr(...tale.chapters[i])))))
     if(past.length===3){
      const gift=itemArt('furniture',tale.gift)
      gift.className='gift';notes.append(gift)
     }
     host.append(notes)
    }
    continue
   }
   const log=s.memories.visits[tale.id],d=node('details','letter')
   d.append(node('summary','',guest(tale.id)+' · '+log.length+'/3'))
   if(!log.length)d.append(node('p','',tr('수제 빵을 건네면 이야기가 시작돼요.','Deliver a handmade order to begin.','Приготовьте заказ вручную.')))
   log.forEach((r,i)=>d.append(node('small','',r.date+' · '+bread(r)+' '+(r.top>=0?bakebook.finishName(r.i,r.top):topping(-1))),node('p','',guestStories.caption(tale.id,r.date)||tr(...tale.chapters[i]))))
   if(log.length&&log.length<3)d.append(node('p','nextVisit',nextVisit(tale.id)))
   if(log.length===3){
    const gift=itemArt('furniture',tale.gift)
    gift.className='gift'
    d.append(gift,node('b','',tr('감사 편지와 선물','Letter & keepsake','Письмо и подарок')))
   }
   host.append(d)
  }
 }
 function mail(host){
  s.memories.letters.forEach((date,i)=>{
   if(!date)return
   const d=node('details','letter')
   d.append(node('summary','',growth.nickname(0)+' · '+date+'  #'+(i+1)),node('p','',tr(...letters[i])))
   host.append(d)
  })
 }
 const routines=[
  {id:'bed',x:72,y:32,w:48,level:1,title:['낮잠','Nap','Сон']},
  {id:'sofa',x:48,y:60,w:49,level:2,title:['소파','Sofa','Диван']},
  {id:'tea',x:49,y:61,w:48,level:3,title:['티타임','Tea','Чай']}
 ]
 function room(area){
  for(const tale of tales){
   const log=s.memories.visits[tale.id]
   if(log.length!==3||s.home.items.includes(tale.gift))continue
   const token=itemArt('furniture',tale.gift)
   token.className='keepsakeToken'
   token.style.left=tale.id===0?'11%':tale.id===1?'50%':'89%'
   token.title=guest(tale.id)
   if(log[2].top===tale.desired)token.classList.add('cherished')
   area.append(token)
  }
  let bar=$('routineBar')
  if(!bar){bar=node('div','');bar.id='routineBar';area.after(bar)}
  bar.replaceChildren()
  if(s.skin!==0){
   bar.append(node('small','',tr('보리를 선택해 일상을 열어 보세요.','Select Barley for daily scenes.','Выберите Колоска для сценок.')))
   return
  }
  function stop(){
   area.querySelector('.routine')?.remove()
   delete area.dataset.activity
   for(const b of bar.children)b.setAttribute('aria-pressed','false')
  }
  for(const r of routines){
   const open=s.home.level>=r.level
   const b=node('button','quiet',tr(...r.title)+(open?'':' · Lv.'+r.level))
   b.dataset.action=r.id;b.disabled=!open
   b.setAttribute('aria-pressed','false')
   b.onclick=()=>{
    const off=area.dataset.activity===r.id
    stop()
    if(off||s.home.level<r.level||s.skin!==0)return
    const pic=artImage(asset(r.id),'routine')
    pic.loading='eager';pic.alt=tr(...r.title);pic.removeAttribute('aria-hidden')
    Object.assign(pic.style,{left:r.x+'%',top:r.y+'%',width:r.w+'%'})
    area.append(pic);area.dataset.activity=r.id
    b.setAttribute('aria-pressed','true')
    act(()=>{s.memories.scenes[r.id]=day()})
   }
   bar.append(b)
  }
  stop()
 }
 const season=d=>Math.floor(((d.getMonth()+1)%12)/3)
 const seasons=[
  ['따뜻한 우유 한 잔?','Warm milk?','Тёплого молока?'],
  ['우리 창가에 꽃이 폈어!','The flowers are here!','Цветы распустились!'],
  ['차갑게 식힌 차 어때?','Iced tea?','Чай со льдом?'],
  ['바삭한 낙엽 소리야!','Crunchy leaves!','Шуршат листья!']
 ]
 const seasonProp=m=>['furniture/4','furniture/1','ingredients/4','ingredients/6'][m]
 function light(host,now=new Date()){
  const hour=now.getHours(),m=season(now)
  const night=hour>=19||hour<6
  const tint=night?'#33347152':hour<9||hour>=17?'#ffc16b36':'transparent'
  if(host.dataset.tint!==tint){
   host.dataset.tint=tint
   host.toggleAttribute('data-night',night)
   host.style.setProperty('--sky',tint)
  }
  const prop=host.querySelector('.seasonal')
  if(prop&&prop.dataset.month!==String(m)){
   previewArt.compact(prop,seasonProp(m),'32vw')
   prop.dataset.month=m
  }
 }
 function init(){
  const panel=node('section','shop section')
  panel.id='keepsakes'
  const title=node('h2','');title.id='keepsakeTitle'
  const pages=node('div','');pages.id='pages'
  panel.append(title,pages);$('collect').append(panel)
  const camera=node('button','quiet');camera.id='photoMode'
  $('roomSpot').after(camera)
  const scene=$('roomScene')
  function close(){
   if(!scene.classList.contains('photoView'))return
   scene.classList.remove('photoView')
   scene.removeAttribute('tabindex')
   camera.focus({preventScroll:true})
  }
  camera.onclick=()=>{
   const m=s.memories
   act(()=>{
    const photo={id:s.skin,scene:scene.dataset.activity||'',date:day(),look:regalia.src(s.skin).split('/').pop().split('.')[0]}
    photo.flower=s.memories.tori.show?s.memories.tori.gift:-1;photo.positions=atticStudio.layout(s.home.layout);photo.visitor=scene.querySelector(".roomVisitor")?s.home.visit:-1;photo.layout=s.home.items.slice(0,s.home.level+1)
    photo.gifts=tales.filter(t=>m.visits[t.id].length===3&&!photo.layout.includes(t.gift)).map(t=>t.id)
    photo.crown=s.path.step>=5
    photo.tint=scene.dataset.tint
    const key=p=>JSON.stringify([p.id,p.scene,p.look,p.layout,p.positions,p.flower,p.visitor,p.tint,p.gifts,p.crown,p.date])
    m.photos=[photo,...m.photos.filter(p=>key(p)!==key(photo))].slice(0,24)
   })
   scene.classList.add('photoView')
   scene.tabIndex=0;scene.focus({preventScroll:true})
  }
  scene.addEventListener('click',e=>{
   if(scene.classList.contains('photoView')){e.stopPropagation();close()}
  },true)
  document.addEventListener('keydown',e=>{
   if(!scene.classList.contains('photoView'))return
   if(e.key==='Tab'){e.preventDefault();scene.focus({preventScroll:true})}
   if(['Escape','Enter',' '].includes(e.key)){e.preventDefault();close()}
  })
  return close
 }
 function snapshot(p){
  const frame=node('div','roomPrint')
  frame.style.setProperty('--sky',p.tint)
  function place(el,x,y,w,center=false){
   Object.assign(el.style,{left:x+'%',top:y+'%',width:w+'%',transform:center?'translate(-50%,-50%)':'translate(-50%,-100%)'})
   frame.append(el)
  }
  if(p.crown)place(itemArt('icons','crown'),73,36,15)
  if(!p.scene)place(artImage(window.v50Files['hamsters/'+p.id+'/'+p.look]),49,78,39)
  if(p.flower>=0)place(itemArt('furniture',p.flower),32,59,17)
  if(p.visitor>=0&&!p.scene)place(artImage(window.v50Files['hamsters/'+p.visitor+'/idle']),77,76,29)
  for(const id of p.gifts)place(itemArt('furniture',tales.find(t=>t.id===id).gift),id===0?11:id===1?50:89,97,15)
  p.layout.forEach((k,i)=>{
   if(k<0)return
   const {x,y,width,model}=home.furnishing(i,k,p.positions)
   const el=node('span',model?'printProp miniature':'printProp')
   el.append(itemArt('furniture',k));place(el,x,y,width)
  })
  const r=routines.find(r=>r.id===p.scene)
  if(r)place(artImage(asset(r.id)),r.x,r.y,r.w,true)
  return frame
 }
 function album(){
  const m=s.memories,pages=$('pages')
  pages.replaceChildren()
  const images=node('div','photoGrid')
  const entry=(src,label)=>{
   const card=node('figure','')
   card.append(artImage(src),node('figcaption','',label))
   images.append(card)
  }
  for(const p of m.photos)if(p.layout){
   const card=node('figure',''),b=node('button','openPrint')
   const caption=growth.nickname(p.id)+' · '+p.date
   b.setAttribute('aria-label',caption)
   b.append(snapshot(p))
   b.onclick=()=>{
    const viewer=node('dialog','printViewer')
    const done=node('button','quiet',tr('닫기','Close','Закрыть'))
    viewer.append(snapshot(p),done)
    done.onclick=()=>viewer.close()
    viewer.onclose=()=>viewer.remove()
    document.body.append(viewer);viewer.showModal()
   }
   card.append(b,node('figcaption','',caption));images.append(card)
  }else entry(p.scene?asset(p.scene):window.v50Files['hamsters/'+p.id+'/'+p.look],growth.nickname(p.id)+' · '+p.date)
  for(const r of routines)if(m.scenes[r.id]&&!m.photos.some(p=>p.scene===r.id))entry(asset(r.id),tr(...r.title)+' · '+m.scenes[r.id])
  const perfect=m.perfect
  if(perfect.i>=0&&!Object.values(m.book).some(r=>r.grade===2&&r.date===perfect.date&&r.i===perfect.i))entry(perfect.i===0&&perfect.flavor===5?asset('choco'):BREAD_ART[perfect.i],tr('완벽한 한 판','Perfect batch','Идеальная выпечка')+' · '+bread(perfect)+' '+topping(perfect.top)+' · '+perfect.date)
  if(!images.children.length&&!Object.keys(m.book).length)pages.append(node('p','sub',tr('내 방에서 사진을 남기거나 보리와 완벽한 빵을 구워 보세요.','Take a room portrait or make a perfect bake with Barley.','Сделайте фото в комнате или испеките идеальный хлеб с Колоском.')))
  tori.archive(pages);bakebook.album(pages)
  keepsake.album(pages)
  if(home.guest)pages.append(pocket.button())
  pages.append(images,node('h3','',tr('손편지','Letters','Письма')))
  if(!m.letters.some(Boolean))pages.append(node('small','',tr('보리를 길게 눌러 쓰다듬어 주세요.','Hold Barley to pet him.','Удерживайте Колоска, чтобы погладить.')))
  mail(pages)
  pages.append(node('h3','',tr('단골의 이야기','Regulars’ stories','Истории гостей')))
  history(pages)
 }
 function chapter(id,j){const part=tales.find(t=>t.id===id)?.chapters[j];return part?tr(...part):''}
 return {season,seasonProp,chapter,goal,gifts,roomCost,milestone,plate,recall,nextVisit,init,album,light,room,clean,note,pet,line,bind,mail,history,story,visit}
})()
