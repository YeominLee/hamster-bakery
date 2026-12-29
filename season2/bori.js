// Bori points to existing actions. Opening advice never spends money or starts a timer.
const bori=(()=>{
 const tr=(...a)=>a[li()]
 const money=n=>fmt(Math.floor(n))+' G'
 const shortfall=cost=>tr('앞으로 ','Save ','Осталось ')+money(Math.max(0,cost-Math.floor(s.gold)))
 const title=()=>tr('보리의 추천','Bori’s tips','Советы Бори')
 const nights=()=>s.sunset.paid.filter(Boolean).length
 const busy=()=>s.kitchenRecipe>=0&&s.kitchenStage<5||s.fest.batch.parcel||s.orderState.includes('ACCEPTED')
 const cups=()=>COMPETITIONS.map((_,i)=>i).sort((a,b)=>COMPETITIONS[a][4]-COMPETITIONS[b][4])
 function cup(){
  if(s.empire.contest)return s.empire.contest.i
  const order=cups()
  return order.find(i=>!s.empire.compWins[i])??order.find(i=>s.empire.compWins[i]<3)??0
 }
 const eligible=i=>contestRequirements(i).every(([,have,need])=>have>=need)
 const plan=(key,caption,why,go)=>({key,caption,why,go})
 function focus(id){
  const el=$(id)
  if(!el||el.hidden)return
  bakerPath.cupTarget(id)
 }
 const show=(page,id)=>{home.navigate('bakery',page);focus(id)}
 function seeCup(i,practice=false){
  home.navigate('contest')
  const card=$('competitionList').querySelector('[data-event="'+i+'"]')
  const button=card?.querySelector(practice?'.cupTry':'button.buy')
  if(!button||s.empire.contest)return
  button.scrollIntoView({block:'center',behavior:'instant'})
  button.focus({preventScroll:true});button.classList.add('cupTarget')
  setTimeout(()=>button.classList.remove('cupTarget'),3300)
 }
 const door=()=>home.navigate('orders')
 const oven=()=>{home.navigate('bakery');storefront.openStation('oven');focusUpgrade()}
 function focusUpgrade(){
  const b=document.querySelector('#shopSheet[open] .stationUpgrade')
  if(!b)return
  b.classList.add('cupTarget');setTimeout(()=>b.classList.remove('cupTarget'),3300)
 }
 function offers(){
  const list=[]
  function offer(key,label,cost,why,go){
   const item=plan(key,label+' · '+money(cost),why,go)
   item.cost=cost;list.push(item)
  }
  if(s.room<15&&signatureReady())offer('expand',tr('빵집 확장','Expand bakery','Расширение'),roomCost(),
   tr('특별한 빵 인증을 모았어. 확장하면 새 시그니처 빵에 도전할 수 있어.','Your seals are ready. Expand for the next signature recipe.','Печати собраны. Расширение откроет новый фирменный рецепт.'),()=>show(3,'expand'))
  if(s.ovenLevel<100){
   const unlock=s.ovenLevel<RECIPES.length?name(RECIPES[s.ovenLevel]):''
   const gain=s.ovenLevel<9?tr('저녁에 빵을 꺼낼 여유도 늘어나.','More time to lift the evening bakes.','Вечером будет больше времени достать выпечку.'):''
   const more=unlock?tr(unlock+'도 구울 수 있어!', 'Unlock '+unlock+'!', 'Откроется рецепт «'+unlock+'»!'):upgradePreview(true)
   offer('oven',tr('오븐','Oven','Печь')+' Lv.'+(s.ovenLevel+1),ovenCost(),[more,gain].filter(Boolean).join(' '),oven)
  }
  if(s.workers<100)offer('hire',tr('직원 고용','Hire help','Помощник'),workerCost(),
   tr('함께 구우면 한 번에 더 많이 만들 수 있어.','A helper increases your batch size.','С помощником за раз испечёшь больше.')+' '+upgradePreview(false),()=>show(1,'hire'))
  return list
 }
 function nextCup(i=cup()){
  const r=COMPETITIONS[i],need=contestRequirements(i).filter(([,v,min])=>v<min).map(x=>x[0])
  if(s.empire.contest)return plan('active',tr('대회 이어가기','Resume contest','Продолжить турнир'),name(r),()=>home.navigate('contest'))
  if(need.includes('seals')||need.includes('room')){
   const roll=signatureRow()
   if(signatureReady()){
    if(s.gold>=roomCost())return offers().find(b=>b.key==='expand')
    return earn(shortfall(roomCost())+' · '+tr('빵집 확장비','expansion','расширение'),true)
   }
   if(roll&&s.ovenLevel>=RECIPES[roll[4]][4]){
    if(busy())return resume()
    if(s.job)return plan('wait',tr('오븐 확인','Check the oven','Проверить печь'),tr('굽고 있는 빵을 먼저 마치자.','Finish the current bake first.','Сначала закончим выпечку.'),oven)
    return plan('seal',tr('특별한 빵 만들기','Bake a signature','Фирменный хлеб'),name(roll)+' · '+s.signatureSeals[s.room-1]+'/'+roll[7]+'\n'+tr('직접 완성해 인증을 받고, ','Bake by hand to earn seals. Expand for ','Испеки вручную, получи печать. Расширение за ')+money(roomCost())+tr('로 빵집을 넓혀 봐.','.','.'),()=>show(3,'signatureStart'))
   }
  }
  if(need.some(k=>k!=='fee')&&s.ovenLevel<100){
   if(s.gold<ovenCost())return earn(shortfall(ovenCost())+' · '+tr('오븐 강화','oven upgrade','улучшение печи'),true)
   return offers().find(b=>b.key==='oven')
  }
  if(need.includes('fee'))return earn(shortfall(r[5])+' · '+t('competitionEntry'),true)
  return plan('ready',tr('대회 참가 준비 완료','Ready to compete','Можно участвовать'),name(r)+' · '+money(r[5])+'\n'+tr('유료 참가 전에 무료 연습으로 손을 풀어 봐.','Try a free practice before paying to enter.','Сначала можно потренироваться бесплатно.'),()=>seeCup(i))
 }
 function resume(){
  return plan('resume',tr('맡은 빵부터 마무리하자','Finish the current order','Завершим заказ'),tr('만들던 빵이 기다리고 있어.','Your bake is waiting.','Твоя выпечка ждёт!'),door)
 }
 function earn(reason,saving=false){
  if(busy())return resume()
  if(sundown.hold())return night(reason)
  return {...plan('serve',tr('손님 맞이하기','Greet a guest','Встретить гостя'),reason,door),saving}
 }
 function night(why=''){
  const clock=sundown.clock(),n=nights(),closing=['21:00','08:00'].includes(clock)
  const line=closing?tr('어젯밤 약속이 어떤 답장으로 왔을까?','What came of our promise?','Что ответили на записку?'):
   n===1?tr('오늘은 식빵 두께와 봉투의 숨구멍을 배워 봐.','Let’s learn about slice thickness and vented bags.','Научимся нарезке и упаковке с отверстием.'):
   n===2?tr('오늘은 크루아상을 말아 봐. 저녁을 마치면 첫 액자가 생겨!','Roll croissants and earn our first keepsake!','Свернём круассаны и получим первую открытку!'):
   tr('둘의 취향을 묻고 봉투에 남길 말을 골라 봐.','Ask about both tastes and choose a note.','Узнай оба вкуса и выбери записку.')
  return plan('night',clock+' · '+(closing?tr('편지 확인','Check mail','Почта'):tr('둘을 위해 굽기','Bake for two','Выпечка на двоих')),why||line,sundown.prepare)
 }
 function today(){
  const w=bakeryDays.week(),n=nights()
  if(s.empire.contest)return nextCup()
  if(busy())return resume()
  if(w.report?.unread)return plan('report',tr('주간 평가 확인','Read weekly review','Итоги недели'),tr('협회에서 소식이 왔어!','The association sent a report!','Пришёл отчёт ассоциации!'),()=>counterHall.documentPage())
  if(firstDay.mail())return plan('album',tr('첫 편지 다시 읽기','Open first letter','Первое письмо'),tr('앨범에 봄이의 편지가 있어.','Bomi’s reply is in the album.','Ответ Боми в альбоме.'),()=>home.navigate('collect',6))
  if(sundown.hold())return night()
  if(n&&n%3===0&&s.sunset.seenGift<n/3)return plan('gift',tr('내 방에 도착한 추억','New keepsake in my room','Сувенир в комнате'),tr('액자를 누르면 그날 편지가 열려. 아래에서 다른 추억도 걸 수 있어.','Tap the frame to read that letter. Pick another keepsake below.','Нажми на рамку, чтобы прочитать письмо. Ниже можно сменить снимок.'),()=>{
   home.navigate('attic')
   const frame=document.querySelector('.storyFrame')
   if(frame){frame.classList.add('cupTarget');frame.scrollIntoView({block:'center'});setTimeout(()=>frame.classList.remove('cupTarget'),3300)}
  })
  if(n>=3&&!w.visits&&!s.empire.compWins[cup()])return nextCup()
  if(n===1&&!w.visits&&s.ovenLevel===1&&s.gold>=ovenCost())return offers().find(b=>b.key==='oven')
  if(n===2&&!w.visits&&s.room===1)return nextCup()
  if(n>=3&&w.visits&&total()>0&&s.gold<COMPETITIONS[cup()][5]){
   return plan('shelf',tr('진열대에 빵이 있어!','Bakes on the shelf!','Выпечка на витрине!'),tr('재고를 전부 팔면 ','Sell all your stock for ','За всю выпечку получишь ')+money(growth.sale())+tr('. 납품할 빵을 남기려면 팔지 않아도 돼.','. You can also keep it for orders.','. Можно оставить её для заказов.'),()=>storefront.openStation('shelf'))
  }
  const lines=[
   tr('손님에게 말을 걸고 빵을 건네 봐. 저녁에 낮 이야기가 이어져.','Talk and serve. Your guest may remember it at six.','Ответь и испеки заказ. Вечером об этом вспомнят.'),
   tr('손님의 말에 토핑 힌트가 있어. 오늘 저녁엔 포장도 배울 거야.','Listen for a topping clue. Tonight we learn to pack.','Прислушайся к подсказке о начинке. Вечером научимся упаковке.'),
   tr('낮 주문을 마치고 저녁에 보리와 나눠 먹자. 첫 추억이 기다려!','Finish lunch, then share a bake with Bori for a keepsake.','После дневных заказов угости Бори. Ждёт сувенир!')]
  const line=lines[n]||tr('다음 액자까지 남은 저녁 ','Evenings to next keepsake · ','До открытки осталось вечеров · ')+(3-n%3)
  return earn(sundown.running()?line:tr('손님과 이야기를 이어 가거나 대회 메달에 도전하자.','Keep meeting guests or try for medals.','Общайся с гостями или поборись за медали.'))
 }
 const affordable=()=>offers().filter(x=>x.cost<=s.gold)
 function pick(){
  const next=today()
  if(next.key==='serve'&&!firstDay.mail()){
   const list=affordable()
   const deal=list.find(x=>x.key==='expand'||x.key==='oven'&&s.ovenLevel===1||x.key==='hire'&&!s.workers)||list[0]
   if(deal&&s.sunset.noted!==deal.key+deal.cost&&!next.saving)return deal
  }
  return next
 }
 let bar,last=''
 function mount(root){
  bar=node('button','boriTip')
  bar.type='button';bar.setAttribute('aria-haspopup','dialog')
  bar.append(artImage('evening/art/baker.webp?v=bori2'),node('b',''),node('span',''),node('i','','›'))
  root.querySelector('.orders').before(bar)
  bar.onclick=()=>open()
 }
 function paint(){
  if(!bar)return
  bar.hidden=menuTour.running()||!$('lesson').hidden
  if(bar.hidden)return
  const next=pick(),purchase=next.cost!=null
  let text=next.caption
  if(next.key==='serve'){
   const n=nights()
   if(next.saving)text=next.why
   else if(!s.orders&&!n)text=tr('첫 주문, 같이 해 볼까?','First order? Let’s bake!','Испечём вместе?')
   else if(n===1)text=tr('토핑 힌트를 찾아볼까?','Listen for a topping clue','Найдём подсказку?')
   else if(n===2)text=tr('첫 액자까지 저녁 한 번!','One evening to our first gift!','До подарка один вечер!')
   else text=tr('다음 손님이 기다려!','A guest is waiting!','У нас гость!')
  }
  if(purchase)text=tr('지금 가능 · ','Available · ','Можно · ')+text
  const k=[lang,text,next.key].join('|')
  if(k===last)return
  last=k
  bar.dataset.kind=next.key
  bar.querySelector('b').textContent=tr('보리','Bori','Бори')
  bar.querySelector('span').textContent=text
  bar.ariaLabel=title()+' · '+text
 }

function open(section='now'){
  if(document.querySelector('dialog[open]'))return
  const sheet=node('dialog',''),owner=s
  sheet.id='boriDesk';sheet.setAttribute('aria-labelledby','boriName')
  const close=()=>sheet.close()
  function button(cls,text,fn){
   const b=node('button',cls,text)
   b.type='button';b.onclick=()=>{if(s===owner&&sheet.contains(b))fn()}
   return b
  }
  const visit=action=>()=>{close();action()}
  const head=node('header','')
  const heading=node('h2','',title());heading.id='boriName'
  const exit=button('boriClose','×',close)
  exit.ariaLabel=tr('닫기','Close','Закрыть')
  head.append(artImage('evening/art/baker.webp?v=bori2'),heading,exit)
  const top=node('div','boriTop'),tabs=node('div','boriTabs'),content=node('div','boriPage')
  top.append(head,tabs)
  const wallet=node('strong','boriWallet')
  sheet.append(top,wallet,content)
  document.body.append(sheet)
  const count=affordable().length
  const choices=[['now',tr('다음 할 일','Next','Дальше')],['buy',tr('구매 추천','Upgrades','Покупки')+(count?' · '+count:'')],['cup',tr('대회 준비','Contests','Турниры')]]
  const link=(label,action,cls='boriGo')=>button(cls,label+'  ›',visit(action))
  const say=text=>node('p','boriWords',text)
  const action=p=>{
   const b=link(p.caption,p.go)
   b.dataset.action=p.key
   return b
  }
  for(const [key,label] of choices){
   const b=button('',label,()=>draw(key));b.dataset.page=key;tabs.append(b)
  }
  function draw(key){
   section=key
   sheet.scrollTop=0
   wallet.textContent=bakeryDays.label()+'  ·  '+money(s.gold)
   for(const b of tabs.children)b.setAttribute('aria-pressed',b.dataset.page===key)
   content.replaceChildren()
   const i=cup(),next=pick(),n=nights()
   if(key==='now'){
    const label=n<3?tr('보리와 함께 · ','With Bori · ','С Бори · ')+(n+1)+'/3':tr('저녁 이야기 · ','Evening tales · ','Вечерние истории · ')+n+'/42'
    const welcome=n===3&&next.key==='gift'?tr('사흘 동안 고생했어! 앞으로도 날 누르면 다음 목표를 같이 찾을 수 있어.','Three days together! Tap me any time for another idea.','Позади три дня! Нажми на меня, и подскажу, что дальше.')+'\n':''
    let goal=''
    if(next.key==='seal'||next.saving||next.key==='expand')goal=name(COMPETITIONS[i])+tr('에 도전해 볼까?',' is our next goal!',' — наша следующая цель!')+'\n'
    content.append(node('strong','boriChapter',label),say(welcome+goal+next.why),action(next))
    if(next.cost!=null){
     s.sunset.noted=next.key+next.cost;save()
    }
    if(!['night','resume','active','report','serve'].includes(next.key)){
     const route=earn('')
     content.append(link(route.caption,route.go,'boriOther'))
    }
    if(n<3){
     const steps=[tr('대화와 첫 편지','A reply in the morning','Первое письмо'),tr('두께와 포장','Slices & wrapping','Нарезка и упаковка'),tr('함께 먹는 빵과 첫 액자','Share a bake & frame a memory','Угощение и первая рамка')]
     const path=node('ol','boriSteps')
     steps.forEach((line,j)=>{
      const li=node('li','',(j<n?'✓ ':j===n?'● ':'○ ')+line)
      if(j===n)li.setAttribute('aria-current','step')
      path.append(li)
     })
     content.append(path)
    }
    const tour=button('boriOther',tr('대회에 나가려면?','How do I compete?','Что нужно для турнира?'),()=>draw('cup'))
    content.append(tour,link(firstDay.label(),firstDay.describe,'boriOther'))
   }else if(key==='buy'){
    const items=offers().sort((a,b)=>Number(b.cost<=s.gold)-Number(a.cost<=s.gold))
    const ready=items.filter(x=>x.cost<=s.gold)
    const note=!items.length?tr('세 가지 모두 최고 단계야!','All three upgrades are maxed out!','Всё улучшено до максимума!'):
     ready.length?tr('지금 살 수 있어! 버튼을 누르면 가격을 다시 보고 결정할 수 있어.','Within budget! Tap to review before you spend.','Золота хватает! Нажми и проверь цену перед покупкой.'):tr('아직 골드가 조금 모자라. 손님에게 빵을 건네 보자.','Let’s serve a guest and save up.','Накопим золото, обслуживая гостей.')
    content.append(say(note))
    if(!ready.length&&items.length)content.append(action(earn('')))
    for(const item of items){
     const can=item.cost<=s.gold
     const row=button('boriOffer','',visit(item.go));row.dataset.action=item.key
     row.append(node('strong','',item.caption+'  ›'),node('span','',item.why),node('small','',can?tr('구매 후 ','Left after purchase · ','Останется ')+money(s.gold-item.cost):shortfall(item.cost)))
     content.append(row)
    }
    if(!signatureReady()&&s.room<15){
     const line=button('boriOther',tr('확장 준비 · ','Expand · ','Расширение · ')+name(signatureRow())+' ›',visit(()=>show(3,'signatureStart')))
     content.append(line)
    }
   }else{
    const r=COMPETITIONS[i],p=nextCup(i),intro=node('div','boriContest')
    const box=node('div','')
    box.append(node('strong','',name(r)),node('small','',name(RECIPES[r[12]])+' · '+contestDuration(i)/1000+'s'))
    intro.append(artImage(window.v50Files['competitions/'+i]),box)
    content.append(intro)
    const labels={room:tr('빵집 확장 단계','Shop level','Уровень пекарни'),seals:t('sigCount'),oven:tr('오븐 레벨','Oven level','Уровень печи'),fee:t('competitionEntry')}
    for(const [type,have,need] of contestRequirements(i)){
     const row=node('div','boriNeed')
     row.dataset.met=have>=need;row.dataset.need=type
     const value=type==='fee'?money(have)+' / '+money(need):tr('현재 ','Now ','Сейчас ')+fmt(have)+tr(' · 필요 ',' · need ',' · нужно ')+fmt(need)
     row.append(node('span','',(have>=need?'✓ ':'○ ')+labels[type]),node('b','',value))
     content.append(row)
    }
    content.append(say(p.why),action(p))
    if(!s.empire.contest){
     content.append(link(tr('무료 연습 보러 가기','Find free practice','К бесплатной тренировке'),()=>seeCup(i,true),'boriOther'))
     if(!eligible(i))content.append(link(tr('대회 목록과 조건','All contests & rules','Все турниры и условия'),()=>seeCup(i),'boriOther'))
    }
   }
  }
  sheet.onclose=()=>sheet.remove()
  sheet.onclick=e=>{
   if(e.target!==sheet)return
   const r=sheet.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
  }
  draw(section);sheet.showModal()
 }
 return {open,mount,paint,title}
})()
