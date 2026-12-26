// One guided visit per real menu destination. Utilities which change an
// account, language or audio preference are never activated on the player's behalf.
const menuTour=(()=>{
 const tr=(...a)=>a[li()]
 const perPage=10,completion=100
 const tips={
  'bakery:0':['햄찌를 쓰다듬고 오늘의 손님을 만나 보세요.','Pet your baker and greet today’s guest.','Погладьте хомячка и встретьте гостя.'],
  // Retain the three retired menu claim IDs for existing saves and account migration.
  manage:['햄찌를 톡 누르면 인사하고, 길게 누르면 쓰다듬어요.','Tap your baker to say hello or hold to pet.','Коснитесь хомячка или удерживайте, чтобы погладить.'],
  'orders:0':['진열대에서 재고와 판매 금액을 확인해요.','See stock and prices in the bread case.','Проверьте запасы и выручку на витрине.'],
  'orders:1':['오븐에서 쉬거나 간편하게 굽고, 오븐을 키워요.','Rest, bake a quick batch or upgrade the oven.','Здесь можно отдохнуть, испечь хлеб и улучшить печь.'],
  'bakery:1':['친구는 일을 돕고 오븐은 새 빵을 열어 줘요.','Helpers work for you. Oven upgrades unlock recipes.','Помощники работают, а печь открывает рецепты.'],
  'bakery:2':['메뉴에서 오늘 구울 빵과 가격을 확인해요.','Check the price and pick a bread to bake.','Посмотрите цены и выберите хлеб.'],
  'bakery:3':['빵집을 넓히면 한 번에 더 많이 구워요.','A bigger shop makes larger batches.','В большой пекарне за раз пекут больше.'],
  'bakery:4':['믹서와 반죽대의 효과를 비교해 보세요.','Compare the mixer and the workbench.','Сравните миксер и стол для теста.'],
  'contest:0':['첫 대회에 필요한 레벨과 보상을 확인해요.','Check the first cup’s requirements and rewards.','Узнайте условия и награды первого турнира.'],
  'contest:1':['내 점수와 앞선 빵집의 기록을 비교해요.','Compare your score with the bakeries ahead.','Сравните свой результат с лидерами.'],
  'collect:0':['햄찌와 교감하고 새 친구의 해금 조건을 살펴봐요.','Meet your baker and see how to unlock friends.','Пообщайтесь с хомячком и узнайте, как найти друзей.'],
  'collect:5':['옷을 미리 보고 좋아하는 칭호를 골라요.','Preview outfits and choose a title.','Примерьте наряд и выберите титул.'],
  'social:0':['내 닉네임과 빵집 공개 설정을 확인해요.','Check your nickname and bakery visibility.','Проверьте имя и видимость пекарни.'],
  'social:1':['친구의 빵집과 온라인 순위를 살펴봐요.','Visit friends and view online ranks.','Загляните к друзьям и посмотрите рейтинг.'],
  'attic:0':['가구를 골라 배치하고 사진을 남겨 보세요.','Place a decoration and take a photo.','Расставьте мебель и сделайте фото.'],
  'interior:0':['원하는 가구를 구경해요. 구입할 필요는 없어요.','Browse furniture. No purchase is needed.','Осмотрите мебель. Покупать ничего не нужно.'],
  'empire:4':['모으고 싶은 소품을 하나 찾아보세요.','Find a keepsake you would like to collect.','Присмотрите вещь для коллекции.'],
  'gallery:0':['모은 물건 중 하나를 대표로 전시할 수 있어요.','Put a favourite item on display.','Выставьте любимую вещь.'],
  'collect:6':['첫 손님 이야기와 햄찌의 사진을 찾아봐요.','Find your first guest’s story and your photos.','Найдите историю гостя и фотографии.'],
  'collect:4':['다시 보고 싶은 손님의 이야기를 확인해요.','Check the story of a guest you want to see again.','Посмотрите историю любимого гостя.'],
  'collect:3':['다음 업적과 받을 수 있는 칭호를 확인해요.','Find your next achievement and title.','Найдите следующее достижение и титул.'],
  'collect:1':['완벽하게 구운 빵은 숙련도가 올라요.','Perfect bakes increase recipe mastery.','Идеальная выпечка повышает мастерство.'],
  'collect:2':['특별한 빵을 만드는 조건을 확인해요.','Check how to unlock a signature recipe.','Узнайте, как открыть особый рецепт.'],
  'daily:0':['오늘의 선물과 미션 보상을 살펴보세요.','See today’s gift and mission rewards.','Посмотрите подарки и задачи дня.'],
  'daily:1':['이번 주에 도전할 목표를 골라 봐요.','Pick a goal for this week.','Выберите цель на неделю.'],
  'daily:2':['추가 보상과 조건을 확인해요. 참여는 선택이에요.','Review optional rewards and their conditions.','Посмотрите условия дополнительных наград.'],
  'gallery:1':['대회에서 받은 트로피가 이곳에 모여요.','Your competition trophies are displayed here.','Здесь хранятся кубки турниров.'],
  'daily:3':['소리를 조절해요. 전체 메뉴에서 언어와 가이드도 찾을 수 있어요.','Adjust sound. Find language and help in All menus.','Настройте звук. Язык и справка есть в общем меню.']
 }
 const keys=Object.keys(tips)
 const claim=id=>'tour-'+id
 const claims=()=>[...keys,'complete'].map(claim)
 function clean(raw){
  const ids=new Set(Array.isArray(raw?.seen)?raw.seen:[])
  return {seen:keys.filter(k=>ids.has(k)),complete:raw?.complete===true}
 }
 const state=()=>s.menuTour??=clean()
 const running=()=>owner===s&&home.active
 const name=()=>tr('메뉴 탐방','Menu tour','Экскурсия')
 let owner,note,showing
 const objects={manage:'pet','orders:1':'oven','orders:0':'shelf','contest:0':'trophy','daily:0':'calendar'}
 let aiming
 function pages(groups=home.categories()){
  const physical=Object.entries(objects).map(([id,key])=>({id,title:storefront.stationTitle(key)}))
  return physical.concat(groups.flatMap(g=>g.items.map(row=>({id:row.id+':'+row.n,title:row.label}))).filter(row=>!objects[row.id]))
 }
 function unmark(){
  if(aiming)storefront.spot(objects[aiming]).part.remove('tourMark')
  aiming=null
 }
 function nextTarget(){
  const list=pages(),row=list.find(x=>!s.menuTour?.seen.includes(x.id))
  if(!row||!objects[row.id])return cozyNav.open()
  $('menuDrawer').close()
  unmark()
  aiming=row.id
  home.navigate('bakery')
  const el=storefront.spot(objects[aiming])
  el.part.add('tourMark')
  const box=panel(),copy=node('div','tourText')
  box.hidden=false
  document.body.classList.add('touring')
  copy.append(node('strong','',row.title+' · '+progress(list)),node('span','',tr('빨간 테두리를 눌러 보세요.','Tap the red outline.','Коснитесь красной рамки.')))
  box.replaceChildren(copy,button('tourPause',tr('쉬어가기','Pause','Пауза'),pause))
 }
 function touched(key){
  if(aiming&&objects[aiming]===key)navigated(aiming)
 }
 function button(cls,text,fn){
  const b=node('button',cls,text)
  b.type='button';b.onclick=fn
  return b
 }
 function progress(list){
  const visited=list.filter(row=>s.menuTour?.seen.includes(row.id)).length
  return visited+' / '+list.length
 }
 function pause(){
  unmark()
  owner=null;showing=null
  if(note)note.hidden=true
  document.documentElement.style.removeProperty('--tour-height')
  document.body.classList.remove('touring')
 }
 // If the first prompt is dismissed without picking a menu, keep normal play unassisted.
 function dismiss(){
  if(owner&&(!note||note.hidden))pause()
 }
 function start(){
  if(!home.active)return
  coach.stop()
  owner=s
  nextTarget()
 }
 function offer(receipt){
  if(s.empire.handmadeOrders!==1||s.orders!==1||s.tutorialSeen||s.memories.counter.coachDone||
   s.menuTour?.seen.length||!$('lesson').hidden)return
  const host=node('section','tourOffer')
  const player=s
  const later=button('tourLater',tr('나중에','Later','Позже'),()=>host.remove())
  const yes=button('tourAccept tourMark',tr('메뉴 둘러보기','Start tour','Начать тур'),()=>{
   if(player!==s||$('celebrate').hidden||!host.isConnected||$('serviceFloor'))return
   $('celebrate').hidden=true
   home.navigate('bakery')
   start()
  })
  host.append(node('strong','',tr('첫 빵 완성! 다른 메뉴도 배워 볼까요?','First bake done! Explore the menus?','Первая выпечка готова! Изучим меню?')),
   node('small','',tr('메뉴마다','Per menu','За меню')+' +'+perPage+' G · '+tr('모두 방문','All visited','За все')+' +'+completion+' G'),later,yes)
  // Give the guest the last word. Append below the actions so the invite
  // never shifts a delivery or close button under a player's finger.
  const card=receipt.closest('.celebrate-card')
  setTimeout(()=>{
   if(player!==s||!receipt.isConnected||$('celebrate').hidden||s.orders!==1||running())return
   card.querySelector('.receiptHome')?.after(host)
  },1800)
 }
 function reveal(el){
  requestAnimationFrame(()=>{
   if(!el.isConnected||!el.getClientRects().length)return
   const r=el.getBoundingClientRect()
   const top=$('menuDrawer').querySelector('.tourHeader')?.getBoundingClientRect().bottom||0
   if(r.bottom>innerHeight-48||r.top<top)el.scrollIntoView({block:'center',behavior:'instant'})
  })
 }
 function prepare(drawer,groups){
  const list=pages(groups)
  const active=running()
  const seen=s.menuTour?.seen||[]
  const target=list.find(x=>!seen.includes(x.id))
  const link=drawer.querySelector('.tourLink')
  link.hidden=active||!target
  drawer.querySelector('.rankLink').hidden=active||!!s.rankTourDone
  link.textContent=name()+' · '+progress(list)
  drawer.querySelector('.tourHeader')?.remove()
  for(const item of drawer.querySelectorAll('.menuItem')){
   const id=item.dataset.route
   item.classList.toggle('tourVisited',active&&seen.includes(id))
   item.classList.remove('tourMark')
  }
  if(!active||!target)return
  if(objects[target.id])return nextTarget()
  const head=node('div','tourHeader')
  head.append(node('strong','',name()+' '+progress(list)),
   button('tourPause',tr('쉬어가기','Pause','Пауза'),()=>{pause();drawer.close()}))
  drawer.querySelector('.menuHead').after(head)
  const el=drawer.querySelector('[data-route="'+target.id+'"]')
  const group=el.closest('details')
  for(const other of drawer.querySelectorAll('.menuGroup'))other.open=other===group
  el.classList.add('tourMark')
  reveal(el)
 }
 function link(){
  return button('tourLink','',()=>{owner=s;coach.stop();prepare($('menuDrawer'),home.categories())})
 }
 function panel(){
  if(note)return note
  note=node('aside','tourNote')
  note.setAttribute('aria-live','polite')
  document.querySelector('main').before(note)
  new ResizeObserver(()=>{
   if(note.hidden||!note.isConnected)return
   document.documentElement.style.setProperty('--tour-height',note.offsetHeight+'px')
  }).observe(note)
  return note
 }
 function pay(id,n){
  const k=claim(id)
  if(markOnce(k,'1'))return gold(n)
  return scopeLedger(k)==='1'?0:null
 }
 // Credit only a rendered page reached while touring. No awards on menu
 // expansion, re-renders, automatic restores or opening the same page twice.
 function navigated(touch){
  if(owner&&owner!==s)pause()
  if(!running())return
  const player=s,aim=aiming
  queueMicrotask(()=>{
   if(s!==player||!running()||$('menuDrawer').open||!$('lesson').hidden||$('serviceFloor'))return
   const id=touch||$('pagePick').value
   if(aim!==aiming||aim&&aim!==id)return
   const list=pages(),row=list.find(x=>x.id===id)
   if(!row||!tips[id]||!document.querySelector('main').getClientRects().length)return
   unmark()
   const data=state()
   if(showing===id&&note&&!note.hidden)return
   showing=id
   let paid=0,bonus=0
   if(!data.seen.includes(id)){
    paid=pay(id,perPage)
    if(paid!==null)data.seen.push(id)
   }
   const all=list.every(x=>data.seen.includes(x.id))
   if(all&&!data.complete){
    bonus=pay('complete',completion)
    if(bonus!==null)data.complete=true
   }
   const failed=paid===null||bonus===null
   const done=all&&data.complete
   const box=panel()
   box.hidden=false
   document.body.classList.add('touring')
   const line=node('div','tourText')
   const award=paid||bonus?' · +'+fmt(paid+bonus)+' G':''
   line.append(node('strong','',(done?tr('메뉴 탐방 완료!','Tour complete!','Тур завершён!'):row.title)+' · '+progress(list)+award),
    node('span','',failed?tr('저장이 중단됐어요. 다시 눌러 주세요.','Could not save. Please retry.','Сохранение недоступно. Повторите.'):
     done?tr('모든 메뉴를 둘러봤어요!','You visited every menu!','Вы открыли все разделы!')+' '+tr(...tips[id]):tr(...tips[id])))
   const more=button('tourMore tourMark',failed?tr('재시도','Retry','Повторить'):done?tr('마치기','Done','Готово'):tr('다음 메뉴','Next menu','Дальше'),()=>{
    if(failed){showing=null;nextTarget()}
    else if(done)pause()
    else nextTarget()
   })
   box.replaceChildren(line,more)
   if(done&&!s.rankTourDone)box.append(rankTour.link())
   if(!done)box.append(button('tourPause',tr('쉬어가기','Pause','Пауза'),pause))
   if(paid||bonus)sound('reward')
   save()
   render()
  })
 }
 return {clean,claims,touched,offer,prepare,link,navigated,pause,dismiss,running}
})()
