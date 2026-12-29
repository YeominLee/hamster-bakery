// Only the private integrated bakery owns these hints. Progress comes from
// the current order, tray, receipt and album, never from a second quest ledger.
const firstDay=(()=>{
 const tr=(...a)=>a[li()]
 const restore=v=>['on','off','done'].includes(v)?v:null
 const status=()=>s.sunset?.guide
 const free=()=>!!home.active&&home.guest&&$('lesson').hidden&&!menuTour.running()
 const enabled=()=>['on','done'].includes(status())&&free()
 const day=()=>enabled()&&!s.sunset.paid[0]
 const mail=()=>status()==='on'&&enabled()&&!!s.sunset.paid[0]&&!s.sunset.paid[1]&&s.sunset.story?.day===1
 const label=()=>tr('보리와 사흘','3 days with Bori','3 дня с Бори')
 function change(v){
  if(!s.sunset)return
  s.sunset.guide=v
  save()
 }
 function cover(entrance,resume){
  if(resume)return ()=>{}
  const toggle=node('button','learnSwitch')
  toggle.type='button';toggle.setAttribute('role','switch')
  toggle.setAttribute('aria-checked','true')
  toggle.onclick=()=>toggle.setAttribute('aria-checked',toggle.getAttribute('aria-checked')!=='true')
  entrance.querySelector('.headline').append(toggle)
  return ()=>{toggle.textContent=label()}
 }
 function start(entrance){
  const toggle=entrance.querySelector('.learnSwitch')
  if(!toggle)return
  change(toggle.getAttribute('aria-checked')==='true'?'on':'off')
  render.prev='';render()
 }
 function speech(){
  if(mail())return tr('첫 편지, 앨범에 넣어 뒀어!','Find our letter in Album!','Письмо уже в альбоме!')
  if(enabled()&&s.sunset.paid[0]&&!s.sunset.paid[2]){
   if(sundown.hold())return tr('저녁에도 같이 구워 보자!','Let’s bake at six!','Испечём вместе!')
   return s.sunset.paid[1]?tr('오늘은 첫 액자를 얻는 날!','Our first keepsake today!','Сегодня первая рамка!'):tr('토핑 힌트에 귀 기울여 봐!','Listen for topping clues!','Слушай подсказки!')
  }
  if(!day())return ''
  if(sundown.hold())return tr('달을 눌러 저녁을 열어 줘!','Tap the moon for our evening!','Нажми на луну!')
  if(bakeryDays.week().visits)return tr('다음 손님 뒤엔 둘을 위한 빵이야!','One more guest, then we bake for two!','Ещё гость, а вечером печём для двоих!')
  return tr('손님을 만나서 말을 걸어 봐!','Greet our guest and say hello!','Встреть гостя и поболтай!')
 }
 function homeCues(root){
  const album=root.querySelector('nav button:last-child'),night=root.querySelector('.sunsetShift')
  album?.part.toggle('lessonStop',mail())
  night?.part.toggle('lessonStop',enabled()&&!s.sunset.paid[2]&&sundown.hold())
 }
 function atCounter(info,answers,go,step){
  if(!enabled()||s.sunset.paid[2]||bakeryDays.week().visits)return
  if(s.sunset.paid[0]){
   if(!step&&answers.querySelector('.response')){
    const msg=s.sunset.paid[1]?tr('대답을 고르면 다음 만남에 이어져요.','Your reply carries over to the next visit.','Гость запомнит ваш ответ.'):
     tr('말 속에 좋아하는 맛이 숨어 있어요.','Listen for a clue to their tastes.','В словах гостя есть подсказка о вкусе.')
    if(!info.querySelector('.serviceBonus'))info.replaceChildren(node('strong','chatCoach',msg))
    answers.querySelectorAll('.response').forEach(b=>b.classList.add('tourMark'))
   }else go.classList.add('tourMark')
   return
  }
  if(s.orders)return
  const reply=!step&&answers.querySelector('.response')
  info.replaceChildren(node('strong','chatCoach',reply?
   tr('한마디 골라 봐요. 손님이 기억해요.','Choose a reply. Guests remember your words.','Выберите ответ. Гости запомнят ваши слова.'):
   tr('이제 직접 구워서 건네 봐요.','Now bake your first order.','Теперь испечём заказ.')))
  if(reply){
   answers.querySelectorAll('.response').forEach(b=>b.classList.add('tourMark'))
   go.classList.remove('tourMark')
  }
 }
 function receipt(card){
  if(!day()||s.orders!==1)return
  const next=card.querySelector('.receiptNext')
  next?.classList.add('tourMark')
  const line=node('p','firstDayResult',tr('다음 손님을 맞고 나면 저녁에 두 사람 몫을 구워요.','One more guest, then bake for two at six.','Ещё один гость, а в шесть испечём угощение для двоих.'))
  if(next)next.before(line)
 }
 function plan(panel,left){
  if(!enabled()||s.sunset.paid[2])return
  if(!left&&s.ovenLevel<9&&s.gold>=ovenCost()){
   const check=panel.querySelector('#checkOven')
   check.textContent=tr('오븐 강화 가능','Oven upgrade available','Можно улучшить печь')+' · '+fmt(ovenCost())+' G ›'
  }
  const b=panel.querySelector(left?'#backToday':'#goEvening')
  b?.classList.add('tourMark')
  if(!left&&s.sunset.paid[0]){
   panel.querySelector('p').textContent=s.sunset.paid[1]?tr('오늘은 크루아상을 말아 보자. 저녁을 마치면 내 방에 액자가 생겨!','Roll croissants tonight to earn a keepsake!','Свернём круассаны и получим первую рамку!'):tr('오늘은 버터 반죽과 포장을 배워. 뜨거운 빵은 봉투에 숨구멍이 필요해.','Try butter dough today. A vent in the bag keeps the crust crisp.','Сегодня тесто на масле. Отверстие в пакете сохранит хруст.')
  }else if(!left)panel.querySelector('p').textContent=tr('저녁엔 한 판에 두 몫을 구워요. 오븐을 키우면 꺼낼 시간이 늘어요. 지금 바로 시작해도 돼요.','At six, bake two portions on one tray. Upgrade for extra time, or start with your oven as it is.','Вечером печём две порции на одном противне. Можно улучшить печь для запаса времени или начать сразу.')
 }
 function describe(){
  const film=document.createElement('dialog')
  film.id='firstDayMap'
  film.setAttribute('aria-labelledby','lessonName')
  const head=node('h2','',label());head.id='lessonName'
  const close=node('button','mapClose','×');close.ariaLabel=tr('닫기','Close','Закрыть')
  close.onclick=()=>film.close()
  const title=node('div','mapTitle')
  title.append(head,close)
  film.append(title)
  const steps=[
   ['10:00','tori',tr('손님에게 한마디','Say hello','Поздоровайтесь'),tr('대답을 고르고 빵을 건네면 다음 만남에 대화가 이어져요.','Choose a reply and deliver the order. The story continues when they return.','Ответьте и вручите заказ. История продолжится при следующей встрече.')],
   ['16:00','baker',tr('달을 눌러 준비해요','Tap the moon','Нажмите на луну'),tr('게임 속 시계는 손님을 보낼 때 움직여요. 낮을 건너뛰면 남은 수입도 건너뛰어요.','Time moves with each visit. Skipping daytime also skips the remaining income.','Время идёт с каждым визитом. Пропустите день — не получите доход от оставшихся гостей.')],
   ['18:00','cookie',tr('한 판에 두 사람 몫','One tray for two','Две порции'),tr('취향을 묻고 약속을 골라요. 둘의 빵을 따로 꺼내고 토핑을 얹어 나눠 주세요. 저녁의 책 아이콘에서 원하는 날을 연습할 수도 있어요.','Ask what they like and choose a note. Lift each bake separately, decorate and serve. The book opens practice for any evening.','Узнайте вкусы, выберите записку. Достаньте порции по очереди, украсьте и раздайте. В книге можно выбрать вечер для тренировки.')],
   ['08:00','parcel',tr('편지로 돌아온 약속','A reply by morning','Утреннее письмо'),tr('다음 날 아침 답장은 앨범에 남아요. 저녁 3회마다 내 방에 추억이 하나씩 쌓이고, 42번째 저녁엔 책의 결말을 골라요.','Revisit replies in Album. Every third evening adds a keepsake to your room. Choose the ending on evening 42.','Письма хранятся в альбоме. Каждый третий вечер — сувенир для комнаты. Вечером 42-го дня выберите финал.')]]
  steps.push(
   [tr('둘째 날','Day 2','День 2'),'loaf',tr('두께와 포장','Slice and pack','Нарезка'),tr('오븐을 살펴봐요. 저녁엔 얇은 식빵과 두꺼운 식빵을 따로 꺼내고, 바삭한 빵의 봉투에는 숨구멍을 내요.','Check the oven. Lift thin and thick slices separately. Vent the bag to keep the crust crisp.','Проверьте печь. Достаньте ломтики по очереди, оставьте пакет приоткрытым.')],
   [tr('셋째 날','Day 3','День 3'),'croissant',tr('나눠 먹고 추억 걸기','Share and remember','Сувенир на память'),tr('보리와 봄이를 위해 빵을 말아요. 다음 아침에 내 방에서 첫 액자를 눌러 보세요.','Roll croissants for Bomi and Bori. The next morning, tap your first frame in your room.','Сверните круассаны для Боми и Бори. Утром нажмите на рамку в комнате.')])
  for(const [hour,id,title,body] of steps){
   const row=node('section','')
   const text=node('div','')
   text.append(node('b','',hour+' · '+title),node('p','',body))
   row.append(artImage('evening/art/'+id+'.webp'+(id==='baker'?'?v=bori2':'')),text)
   film.append(row)
  }
  const advice=node('button','mapMore',bori.title()+' ›')
  advice.onclick=()=>{film.close();bori.open()}
  film.append(advice)
  const canRun=!s.sunset?.paid?.[2]
  if(canRun){
   const on=enabled()
   const toggle=node('button','mapToggle',on?tr('사흘 안내 끄기','Turn off tips','Выключить подсказки'):tr('이어서 안내 받기','Resume tips','Продолжить обучение'))
   toggle.onclick=()=>{
    change(on?'off':s.sunset.paid[0]?'done':'on')
    if(!on&&!s.sunset.paid[0])s.memories.counter.coachDone=false
    film.close();render.prev='';render();save()
   }
   film.append(toggle)
  }
  const more=node('button','mapMore',tr('제빵 학교 열기','Baking school','Школа выпечки'))
  more.onclick=()=>{film.close();$('tutorialOpen').click()}
  film.append(more)
  film.onclose=()=>film.remove()
  document.body.append(film)
  film.showModal()
 }
 return {restore,status,day,mail,cover,start,speech,homeCues,receipt,plan,atCounter,label,describe,change,enabled}
})()
