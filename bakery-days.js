// The shop calendar counts customers. Real-date streaks, quests and stories keep their own clock.
const bakeryDays=(()=>{
 const tr=(...a)=>a[li()]
 const state=()=>s.memories.counter
 const week=()=>state().week
 const weekdays=[
  ['월요일','Monday','Понедельник'],['화요일','Tuesday','Вторник'],['수요일','Wednesday','Среда'],
  ['목요일','Thursday','Четверг'],['금요일','Friday','Пятница'],['토요일','Saturday','Суббота'],['일요일','Sunday','Воскресенье']
 ]
 const quota=shopRep.quota
 const blank=()=>Array.from({length:10},()=>[0,0])
 function clean(v,rep){
  const a=v?.report
  const report=a&&Number.isInteger(a.day)&&a.day>=7&&a.day%7===0?{
   day:a.day,best:int(a.best,-1,9),rep:int(a.rep,0,100),visits:int(a.visits,0,49),
   points:int(a.points,0,147),paid:int(a.paid,0,3000),unread:!!a.unread
  }:null
  const max=Number.isInteger(v?.max)?int(v.max,2,7):quota(rep)
  const rows=blank().map((_,i)=>{
   const n=int(v?.rows?.[i]?.[0],0,49)
   return [n,int(v?.rows?.[i]?.[1],0,3*n)]
  })
  const current=int(v?.day,1,10000000)
  const date=typeof v?.date==='string'&&/^\d{4}-\d\d-\d\d$/.test(v.date)&&day(new Date(v.date+'T12:00:00'))===v.date?v.date:''
  const seen=Number.isInteger(v?.seen)&&v.seen>0&&v.seen<=current?v.seen:current
  return {day:current,seen,date,visits:int(v?.visits,0,max-1),guests:[],max,rows,report}
 }
 function label(day=week().day){
  return tr('Day ','Day ','День ')+day+' · '+tr(...weekdays[(day-1)%7])
 }
 function progress(){
  const w=week()
  const pair=sundown.running()
  return tr('평판 ','Rep ','Реп. ')+state().rep+' · '+(pair?tr('낮 손님 ','Day guests ','Днём '):tr('손님 ','Guests ','Гости '))+w.visits+'/'+(pair?w.max-1:w.max)
 }
 // Only settled tickets advance the shop day. Refusals and timeouts earn no points.
 function visit(o,score=0,exhausted=false,evening=false){
  const w=week()
  if(o){const r=w.rows[o.i];r[0]++;r[1]+=score}
  // The final place at the counter belongs to the evening pair.
  if(!evening&&sundown.running()){
   w.visits=exhausted?w.max-1:Math.min(w.visits+1,w.max-1)
   return
  }
  if(++w.visits<w.max&&!exhausted)return
  if(w.day%7===0){
   let best=-1,visits=0,points=0
   w.rows.forEach(([n,p],i)=>{
    if(!n)return
    points+=p;visits+=n
    const old=w.rows[best]
    if(!old||p*old[0]>old[1]*n||p*old[0]===old[1]*n&&n>old[0])best=i
   })
   const rep=state().rep
   const paid=visits?gold(rep*2+points*12):0
   w.report={day:w.day,best,rep,visits,points,paid,unread:true}
   w.rows=blank()
  }
  w.day++;w.visits=0;w.guests=[];w.max=quota(state().rep)
 }
 const seasons=[
  ['겨울','Winter','Зима'],['봄','Spring','Весна'],['여름','Summer','Лето'],['가을','Autumn','Осень']
 ]
 const seasonNews=[
  ['겨울의 시작','Winter is here','Пришла зима'],['봄의 시작','Spring is here','Пришла весна'],
  ['여름의 시작','Summer is here','Пришло лето'],['가을의 시작','Autumn is here','Пришла осень']
 ]
 let banner,owner,timer
 function hideNotice(){
  clearTimeout(timer)
  banner?.remove()
  banner=owner=null
 }
 // Service days advance by customer count. Props and seasonal orders still
 // follow local months. Coalesce changes while a receipt or lesson is open.
 function calendar(now=new Date()){
  if(banner&&(owner!==s||!home.active))hideNotice()
  if(!home.active||document.hidden)return
  const w=week(),date=day(now)
  if(sundown.clock()==='21:00')return
  // Let navigation (including a direct jump to the next guest) finish first.
  if(!document.querySelector('dialog[open]')&&!sundown.hold()&&w.day>=7&&!s.memories.tori.breakfastSeen&&document.body.classList.contains('shopFront')&&!$('serviceFloor')){
   queueMicrotask(()=>{if(home.active&&w===week())tori.morning()})
  }
  if(!w.date)w.date=date
  if(w.seen===w.day&&date===w.date)return
  const floor=$('serviceFloor')
  if(floor?!['arrive','talk'].includes(floor.dataset.mode):!document.body.classList.contains('shopFront'))return
  if(!$('celebrate').hidden||document.querySelector('dialog[open]')||w.report?.unread)return
  const season=memories.season(now)
  const changed=season!==memories.season(new Date(w.date+'T12:00:00'))
  const short=now.toLocaleDateString(['ko-KR','en-US','ru-RU'][li()],{month:'long',day:'numeric'})
  hideNotice()
  owner=s;banner=node('aside','bakeryCalendar')
  banner.dataset.season=season
  banner.setAttribute('role','status')
  banner.setAttribute('aria-atomic','true')
  // The fictional weekday can differ from the player's local weekday.
  const shopDay=tr('영업 '+w.day+'일째','Shop day '+w.day,'День пекарни '+w.day)
  const title=changed?tr(...seasonNews[season]):date!==w.date?tr('새로운 하루','A new day','Новый день'):label()
  const detail=date!==w.date?short+' · '+shopDay:tr('영업 시작','Open for business','Пекарня открыта')+' · '+tr(...seasons[season])
  const art=node('img','')
  art.alt=''
  previewArt.compact(art,memories.seasonProp(season))
  const copy=node('div','')
  copy.append(node('strong','',title),node('small','',detail))
  banner.append(art,copy)
  document.body.append(banner)
  w.date=date;w.seen=w.day
  timer=setTimeout(hideNotice,changed?3100:2450)
 }
 // The invitation carries the day label, so a second banner must not cover the next guest.
 function storyDay(){hideNotice();week().seen=week().day}
 return {clean,week,visit,label,progress,calendar,storyDay}
})()

// The counter is a page. Only the existing kitchen and delivery functions settle a sale.
const counterHall=(()=>{
 const tr=(...a)=>a[li()]
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const asset=id=>'assets/shop/'+id+'.webp'
 const front=()=>tastingMenu.front()[0]
 let scene,owner,slot,ticket,visitor,face,deck,timers=[],busy=false
 const button=(cls,label,fn)=>{
  const el=node('button',cls,label)
  el.type='button'
  el.onclick=()=>{if(el.isConnected&&!busy&&(!scene||owner===s))fn()}
  return el
 }
 const img=(src,cls)=>{const el=artImage(src,cls);el.className=cls;el.loading='eager';el.alt='';return el}
 const live=()=>owner===s&&scene?.isConnected&&s.orderIds[slot]===ticket.id
 const match=()=>s.fest.batch.parcel&&s.kitchenStage===4&&validKitchenOrder()&&s.activeOrder===front()
 const snd=id=>bakeryAudio.play(id)
 function later(ms,fn){
  const target=scene
  timers.push(setTimeout(()=>{if(scene===target&&owner===s&&target.isConnected)fn()},ms))
 }
 function close(){
  if(scene&&scene.dataset.mode!=='paid')bakeryAudio.hush()
  timers.forEach(clearTimeout);timers=[]
  scene?.remove();scene=null;busy=false;owner=null
  document.body.classList.remove('servingGuest')
  document.querySelector('main')?.removeAttribute('inert')
 }
 let timed=false
 function canReturn(){return !!scene&&!busy&&owner===s}
 function returnFrom(){
  if(!canReturn())return
  close()
  home.navigate('bakery')
 }
 function mount(){
  close()
  timed=false
  owner=s
  scene=node('section','serviceFloor')
  scene.id='serviceFloor';scene.setAttribute('aria-label',counter.label())
  document.body.classList.add('servingGuest')
  document.querySelector('main')?.setAttribute('inert','')
  document.body.append(scene)
  const bar=node('header','serviceTop')
  const back=button('hallBack closeChat',tr('‹ 빵집','‹ Shop','‹ Домой'),()=>{close();home.navigate('bakery')})
  const title=node('div','')
  title.append(node('strong','',bakeryDays.label()),node('small','',bakeryDays.progress()))
  const till=node('b','till',fmt(Math.floor(s.gold))+' G')
  bar.append(back,title,till)
  scene.append(bar)
  cozyNav.service(scene)
  back.focus({preventScroll:true})
 }
 const request=()=>bakerPath.dish(ticket)+' ×\u00a0'+ticket.qty
 function body(text){
  deck.replaceChildren()
  const log=node('div','chatLog')
  log.setAttribute('role','log');log.tabIndex=0
  const line=node('div','utterance guest')
  line.append(node('div','',text))
  log.append(line);deck.append(log)
 }
 function speak(mood='hello'){
  const i=counter.key(ticket)
  bakeryAudio.voice(i,mood)
  if(!reduced.matches)face.animate([{rotate:'0deg'},{rotate:'-3deg',translate:'0 -3%'},{rotate:'2deg'},{rotate:'0deg'}],{duration:470})
 }
 function enter(k=front(),mode='arrive'){
  if(mode==='arrive'&&sundown.hold())return sundown.prepare()
  if(!s.orderQty[k])return
  if(mode==='arrive'&&bakeryDays.week().report?.unread)return documentPage()
  if(match()){k=s.activeOrder;mode='parcel'}
  if(mode==='arrive'&&tori.morning(()=>enter(k)))return
  const o=order(k)
  if(o.closed)return
  showGuest(o,k,mode)
 }
 function failed(result){showGuest(result.o,-1,'failed',result.delta)}
 function showGuest(o,k,mode,delta=0){
  mount()
  slot=k;ticket=o;visitor=storefront.visitor(ticket)
  const stage=node('div','hallView')
  shopRep.illuminate(stage)
  memories.light(stage)
  const door=node('div','shopDoor')
  door.append(img(asset('door'),'doorPanel'))
  const wear=node('div','shopWear')
  wear.setAttribute('aria-hidden','true')
  stage.append(img(asset('entry'),'shopInside'),door,wear)
  face=img(mode==='failed'?counter.disappointed(ticket):counter.portrait(ticket),'walkIn')
  face.alt=visitor.name;face.onerror=()=>{face.onerror=null;face.src=counter.portrait(ticket,false)}
  const profile=node('div','guestBadge')
  profile.append(node('b','',visitor.name),node('span','', '♥ '+counter.bond(ticket).heart))
  const bill=node('div','guestBill'),bread=node('span','counterBread')
  bread.append(bakerPath.dishArt(ticket))
  const price=node('b','',fmt(ticket.reward)+' G')
  price.dataset.label=tr('기본','Base','База')
  bill.append(bread,node('strong','',request()),price)
  const lane=node('div','walkLane')
  lane.append(face)
  stage.append(lane,profile,bill)
  if(!s.sound){
   const enable=button('enableGuestAudio',tr('소리 켜기','Sound on','Вкл. звук'),()=>{
    if(!s.sound)$('sfx').click()
    enable.remove();speak(scene.dataset.mode==='paid'?'joy':['failed','leaving'].includes(scene.dataset.mode)?'sad':'hello')
   })
   enable.title=enable.ariaLabel=enable.textContent
   enable.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M16 9a4.5 4.5 0 0 1 0 6m3-9a9 9 0 0 1 0 12"/></svg>'
   scene.querySelector('.serviceTop').append(enable)
  }
  deck=node('div','serviceDeck')
  scene.append(stage,deck)
  scene.dataset.mode=mode
  if(mode==='failed'){
   bill.lastElementChild.textContent='0 G'
   body(tr('아… 오늘은 못 먹는구나. 다음엔 꼭 부탁해요.','Oh… no pastry today. I was looking forward to it.','Эх… Сегодня без выпечки. А я так ждал этого дня.'))
   const loss=node('div','bakeLoss')
   loss.setAttribute('role','status')
   loss.append(node('strong','',tr('제빵 실패','Batch spoiled','Выпечка не удалась')+' · 0 G · '+tr('평판 ','Rep ','Реп. ')+(delta?'−'+Math.abs(delta):'0')),
    node('small','',tr('불 조절과 토핑을 모두 놓쳤어요. 콤보와 연속 성공이 초기화됐어요.','Both the heat and topping were missed. Combo and streak reset.','Не удалось настроить нагрев и выбрать декор. Комбо и серия сброшены.')))
   deck.append(loss,button('buy nextCustomer',tr('다음 손님 맞이하기','Next guest','Следующий гость'),next))
   speak('sad')
   return
  }
  if(mode==='parcel'){wrap();return}
  if(mode==='refuse'){refuse();return}
  bakeryAudio.prepare(counter.key(ticket),mode)
  if(mode==='arrive'){
   busy=true
   body(tr('딸랑, 손님이 왔어요!','The bell rings. A guest!','Дзинь! Пришёл гость!'))
   snd('bell');later(340,()=>snd('paws'))
   later(reduced.matches?300:1730,()=>{
    busy=false
    if(!live())return enter()
    scene.dataset.mode='talk';chat()
   })
  }else chat()
 }
 function showHearts(o){
  const b=counter.bond(o),a=b.chat?.active,badge=scene.querySelector('.guestBadge span')
  const pending=a?.ticket===o.id?Math.min(100-b.heart,a.picks.length):0
  badge.textContent='♥ '+b.heart+(pending?' +'+pending:'')
  badge.title=tr('빵을 건네면 대화 하트가 더해져요.','Chat hearts are added at delivery.','Сердечки за беседу начисляются при вручении.')
 }
 function chat(answered=false){
  if(!live())return enter()
  const o=order(slot),b=counter.bond(o),id=counter.key(o),f=counter.profile(o)
  b.chat??=guestStories.clean()
  const run=shopRep.mission()
  const view=run?shopRep.conversation(run.step,answered,b):guestStories.script(id,o,b,f)
  showHearts(o)
  scene.dataset.turn=view.step
  scene.dataset.mode='talk'
  if(view.step>=2)face.src=counter.portrait(o,true)
  speak(view.step?'reply':'hello')
  deck.replaceChildren()
  const log=node('div','chatLog')
  log.tabIndex=0;log.setAttribute('role','log')
  const header=node('div','guestDetail')
  const fever=s.fest.fever>0||s.fest.chain>=2
  const info=node('span','',run?shopRep.task(run.step,b):f.trait+' · '+tr('좋아하는 빵 ','Likes ','Любит ')+f.food)
  function updateBonuses(){
   if(run)return
   info.querySelector('.serviceBonus')?.remove()
   const grant=bakerPath.starterPay(o)
   const tasting=bakerPath.tastingPay(o)
   const base=tasting?tr('시식 수제 수당 ','Tasting pay ','За дегустацию ')+tasting+' G':tr('수제 수당','Handmade','За ручную работу')
   const bonuses=[o.i===9&&tr('케이크 ×3','Cake ×3','Торт ×3'),fever&&tr('완벽 시 피버 ×3','Perfect → fever ×3','Идеал → жар ×3')]
   const hints=[]
   if(o.card<0&&o.i>=s.ovenLevel)hints.push(tr('오늘의 시식 · 오븐 Lv.'+(o.i+1)+'부터 자유 제작','Tasting · bake freely at oven Lv.'+(o.i+1),'Проба · своя выпечка с ур. печи '+(o.i+1)))
   if(o.i===9||fever)hints.push(base+' · '+bonuses.filter(Boolean).join(' · '))
   if(grant){
    const sec=festival.beginnerSeconds
    const free=tori.chapter(o)&&tori.due()&&(o.state==='ACCEPTED'?s.calm[slot]:!timed)
    const rule=free?tr('직접 굽고 토핑 선택','Handmade, any topping','Вручную, любой декор'):
     tr('직접 굽고 토핑 '+sec+'초 안에 정답','Bake by hand · right topping in '+sec+'s','Вручную · верный декор за '+sec+' с')
    hints.push(rule)
   }
   if(hints.length){
    const note=node('strong','serviceBonus',hints.join(' · '))
    if(grant)note.append(' ',node('span','','+'+grant+' G'))
    if(tasting){
     const waiting=o.state==='WAITING'
     const ticket=waiting?{...o,remain:timed?orderLimit(slot,o.id):0}:o
     const tip=(waiting?o.type===2:bakerPath.tip(slot,Date.now()))?bakerPath.tipGold(o):0
     const estimate=Math.min(LIMIT-s.gold,bakerPath.quote(ticket,true,true,fever,tip))
     note.append(' · ',tr('완벽 예상 ','Perfect ~','Идеал ~'),node('span','',fmt(estimate)+' G'))
    }
    info.append(note)
   }
  }
  updateBonuses()
  header.append(info)
  if(view.history.length>1){
   const history=button('history earlier',tr('지난 대화','History','Беседа'),()=>{
    log.scrollTop=log.scrollTop>4?0:log.scrollHeight
   })
   header.append(history)
  }
  if(run)header.append(button('readWarning',tr('협회 편지','Letter','Письмо'),documentPage))
  if(!run&&o.arrival&&!s.unlockedSkins.includes(o.arrival.friend))
   header.append(button('showGoals',tr('해금 조건','Unlock','Открыть'),()=>{close();friendAlbum.inspect({id:o.arrival.friend})}))
  const wish=sundown.preference(o)
  if(!run&&!view.step){
   const shared=sundown.yesterday(id)
   const first=view.history.at(-1)
   if(shared)first.text=shared+' '+first.text
   if(wish>=0)first.text+=' '+sundown.clue(wish)
  }
  for(const line of view.history){
   const row=node('div','utterance '+line.role)
   if(line.role==='memory'||line.role==='letter')row.append(node('small','',line.role==='memory'?tr('지난번 이야기','Last visit','В прошлый раз'):tr('언니의 답장','Her sister’s letter','Ответ сестры')))
   if(line.choice)row.append(node('q','',line.choice))
   row.append(node('div','',line.text));log.append(row)
  }
  if(!run&&o.state==='WAITING'&&!bakeCoach.active()&&$('lesson').hidden){
   const seconds=Math.ceil(orderLimit(slot,o.id)/1000)
   const clock=button('timeChoice','',()=>{timed=!timed;sync();updateBonuses()})
   function sync(){
    clock.setAttribute('aria-pressed',String(timed))
    clock.textContent=(timed?'✓ ':'')+tr('도전 ','Timed ','На время ')+seconds+tr('초','s',' с')
   }
   sync();header.append(clock)
  }else if(o.state==='ACCEPTED'&&!s.calm[slot]){
   header.append(node('b','timeLeft',''))
   const clock=header.lastChild
   function tick(){
    if(!live())return enter()
    clock.textContent=Math.ceil(order(slot).remain/1000)+tr('초','s',' с')
    later(500,()=>{if(clock.isConnected)tick()})
   }
   tick()
  }
  const answers=node('div','chatActions')
  view.options.forEach((text,i)=>answers.append(button('response',text,()=>{
   if(!live())return enter()
   if(run)return chat(true)
   act(()=>guestStories.choose(slot,o,b,view,i))
   if(view.menu&&(ticket.i!==s.orderRecipe[slot]||ticket.qty!==s.orderQty[slot])){
    ticket=order(slot)
    const bill=scene.querySelector('.guestBill')
    bill.querySelector('.counterBread').replaceChildren(bakerPath.dishArt(ticket))
    bill.querySelector('strong').textContent=request()
    price.textContent=fmt(ticket.reward)+' G'
   }
   chat()
  })))
  if(!run&&!view.options.length)answers.append(node('small','chatEnd',tr('빵을 건네면 대화 하트와 추억이 남아요.','Deliver the bread to keep your chat hearts and memory.','Вручите хлеб, чтобы сохранить сердечки и воспоминания.')))
  const opts=node('div','hallChoices')
  if(o.state==='WAITING'&&!run)opts.append(button('turnAway',tr('거절하기','Decline','Отказать')+' −'+shopRep.loss(),refuse))
  if((!run||run.step===1)&&s.activeOrder!==slot&&!tori.invitation(o)&&o.card<7&&s.stock[o.i]>=o.qty)
   opts.append(button('serveStock',tr('재고 전달','From stock','Из запаса'),stock))
  const again=s.activeOrder===slot&&s.kitchenOrderId===o.id&&s.kitchenStage<5
  const go=button('buy startGuestBake',again?tr('이어서 굽기','Resume','Продолжить'):tr('빵 만들기','Start baking','Испечь'),bake)
  if(o.i===9)go.append(node('small','',cakeStudio.rare()))
  go.classList.toggle('tourMark',bakeCoach.active())
  if(!run)firstDay.atCounter(info,answers,go,view.step)
  opts.append(go)
  deck.append(header,log,answers,opts)
  requestAnimationFrame(()=>{
   if(log.isConnected)log.scrollTop=view.step?log.scrollHeight:log.lastElementChild.offsetTop-log.firstElementChild.offsetTop
  })
 }
 function lastChance(){
  const warning=node('dialog','lastChance')
  warning.setAttribute('role','alertdialog')
  warning.setAttribute('aria-labelledby','lastChanceTitle')
  warning.setAttribute('aria-describedby','lastChanceText')
  const title=node('h3','',visitor.name+' · '+tr('두 번째 거절','Second decline','Второй отказ'))
  title.id='lastChanceTitle'
  const text=node('p','',tr('한 번 더 거절하면 이 손님은 다시 오지 않아요.','One more refusal and this guest won’t come back.','Ещё один отказ, и этот гость больше не вернётся.'))
  text.id='lastChanceText'
  const ok=node('button','buy',tr('알겠어요','Got it','Понятно'))
  ok.type='button';ok.onclick=()=>warning.close()
  warning.append(img(face.src,'farewellPortrait'),title,text,ok)
  scene.append(warning)
  warning.onclose=()=>{
   const active=scene?.contains(warning)&&owner===s
   warning.remove()
   if(active){busy=false;next()}
  }
  warning.showModal()
 }
 function refuse(){
  bakeryAudio.prepare(counter.key(ticket),'refuse')
  const farewell=counter.disappointed(ticket)
  const preview=new Image();preview.src=farewell
  const rep=s.memories.counter.rep
  body(tr('이번 주문을 거절할까요?','Decline this order?','Отказать гостю?')+' · '+tr('평판 ','Reputation ','Репутация ')+rep+' → '+(rep-shopRep.loss()))
  const person=counter.bond(ticket)
  if(person.declines===2)deck.prepend(node('strong','finalWarning',tr('마지막 기회예요. 거절하면 다시 오지 않아요.','Last chance. This guest won’t return if you decline.','Последний шанс. Если отказать, гость не вернётся.')))
  const row=node('div','hallChoices')
  row.append(button('quiet',tr('다시 생각하기','Go back','Назад'),chat),button('buy confirmDecline',tr('거절하기','Decline','Отказать'),()=>{
   if(!live())return enter()
   let done=false
   act(()=>{done=counter.decline(slot,ticket.id)})
   if(!done)return enter()
   busy=true
   shopRep.illuminate(scene.querySelector('.hallView'))
   face.src=farewell
   body(person.declines===3?tr('그동안 고마웠어요… 안녕히 계세요.','Thank you for everything… Goodbye.','Спасибо за всё… Прощайте.'):tr('힝… 알겠어요… 다음에 올게요…','Aww… okay… I’ll come back later…','Эх… ладно… Загляну в другой раз…'))
   scene.dataset.mode='leaving';speak('sad')
   later(1040,()=>snd('paws'));later(1920,()=>snd('bell'))
   if(person.declines===2)lastChance()
   else later(2450,()=>{busy=false;next()})
  }))
  deck.append(row)
 }
 function bake(){
  if(!live())return enter()
  if(s.job&&s.job.mode!=='special'){
   body(tr('오븐에서 빵이 익고 있어요. 잠시만 기다려 주세요.','The oven is busy. One moment!','Печь занята. Подождите немного!'))
   later(800,chat);return
  }
  if(s.kitchenRecipe>=0&&s.kitchenStage<5&&s.activeOrder!==slot){
   close();home.navigate('orders',1);return
  }
  close()
  counter.bake(slot,ticket,timed)
 }
 function stock(){
  if(!live())return enter()
  if(s.stock[ticket.i]<ticket.qty)return chat()
  act(()=>{if(ticket.state==='WAITING')acceptOrder(slot,ticket.id,Date.now(),timed)})
  if(s.orderState[slot]!=='ACCEPTED')return enter()
  wrap(true)
 }
 // Freeze the topping judgement at selection. Stock and gold only move on handover.
 function restore(q,b,d){
  if(!q.front||b.activeOrder<0||b.orderIds[b.activeOrder]!==b.kitchenOrderId||b.kitchenStage>=5)return
  d.front=true
  const p=q.parcel
  if(b.kitchenStage===4&&p&&[0,1,2,'plain'].includes(p.pick)){
   d.parcel={pick:p.pick,drop:bakebook.point(p.drop),at:int(p.at,b.kitchenReadyAt,Date.now()),packed:p.packed===true}
   d.quick=q.quick===true
  }
 }
 function hold(now,pick,drop){
  const batch=s.fest.batch
  batch.parcel={at:now,pick,drop:bakebook.point(drop),packed:false}
  const saved=s,k=s.activeOrder
  queueMicrotask(()=>{
   if(s===saved&&s.fest.batch===batch&&match())enter(k,'parcel')
  })
 }
 function wrap(stockOnly=false){
  showHearts(ticket)
  const p=stockOnly?{packed:false}:s.fest.batch.parcel
  if(!p)return enter()
  bakeryAudio.prepare(counter.key(ticket),'parcel')
  const hall=scene.querySelector('.hallView')
  const bake=stockOnly?bakerPath.dishArt(ticket):bakebook.print({...bakebook.current(),top:p.pick})
  const pack=button('packing','',()=>p.packed?hand():tie())
  const food=node('span','packingFood')
  food.append(bake)
  pack.append(food,img(asset('parcel'),'ribbonBox'))
  const active=counter.bond(ticket).chat?.active
  const mark=active?.ticket===ticket.id&&guestStories.stamp(counter.key(ticket),active)
  if(mark)pack.append(mark)
  hall.append(pack)
  const tie=()=>{
   if(!live()||p.packed)return
   if(stockOnly)p.packed=true
   else act(()=>{p.packed=true})
   snd('letter')
   show()
  }
  function show(){
   scene.dataset.mode=p.packed?'give':'parcel'
   const label=p.packed?tr('손님에게 건네기','Hand it over','Передать гостю'):tr('상자에 담고 리본 묶기','Box it and tie a bow','Упаковать и завязать бант')
   pack.setAttribute('aria-label',label)
   body(guestStories.parcel(ticket,p.packed))
   const wrapButton=button('buy wrapAction',label,()=>pack.click())
   if(!stockOnly&&bakeCoach.active())wrapButton.classList.add('tourMark')
   deck.append(wrapButton)
  }
  function hand(){
   if(!live()||!p.packed||!stockOnly&&(!match()||s.fest.batch.parcel!==p))return enter()
   busy=true;scene.dataset.mode='handoff'
   later(reduced.matches?20:520,()=>{
    let delivered=false,before
    const {report:old,day:servedDay}=bakeryDays.week()
    act(()=>{
     if(!live())return
     before=s.gold
     if(stockOnly)delivered=deliverOrder(slot)
     else if(match()&&s.fest.batch.parcel===p)
      delivered=finishWork(Date.now(),p.pick,p.drop,p)
    })
    if(!delivered||s.lastOrder[slot]?.state!=='COMPLETED'||s.lastOrder[slot].id!==ticket.id){
     busy=false;close();home.navigate('orders',stockOnly?0:1);return
    }
    const paid=s.gold-before-(bakeryDays.week().report!==old?bakeryDays.week().report.paid:0)
    face.src=counter.portrait(ticket,true)
    shopRep.illuminate(scene.querySelector('.hallView'))
    scene.dataset.mode='paid';speak('joy')
    scene.querySelector('.guestBadge span').textContent='♥ '+counter.bond(ticket).heart
    scene.querySelector('.serviceTop strong').textContent=bakeryDays.label()
    scene.querySelector('.serviceTop small').textContent=bakeryDays.progress()
    scene.querySelector('.till').textContent=fmt(Math.floor(s.gold))+' G'
    body((counter.note(ticket,true)||counter.displayName(counter.key(ticket)))+'  +'+fmt(paid)+' G')
    for(let i=0;i<6;i++){
     const coin=img(window.v50Files['icons/coin'],'tenderCoin')
     coin.style.setProperty('--j',i);hall.append(coin)
    }
    later(reduced.matches?450:1140,()=>snd('sell'))
    later(reduced.matches?500:1430,()=>{
     busy=false
     if(!stockOnly&&!$('celebrate').hidden){
      home.navigate('orders',1)
      const btn=document.querySelector('.receiptNext')
      if(btn){
       previewNext(btn,servedDay)
       btn.onclick=()=>{$('celebrate').hidden=true;next()}
      }
      if(bakeryDays.week().report?.unread){
       $('celebrateClose').addEventListener('click',()=>{if(bakeryDays.week().report?.unread)documentPage()},{once:true})
      }
      close()
     }else{
      const btn=button('buy nextCustomer',tr('다음 손님','Next guest','Следующий гость'),next)
      previewNext(btn,servedDay)
      deck.append(node('small','',counter.note(ticket)),btn)
     }
    })
   })
  }
  show()
 }
 // Read the settled queue only. Never advance it while drawing the preview.
 function previewNext(btn,servedDay){
  if(sundown.hold()){
   btn.textContent=tr('16:00 · 저녁 준비하기','16:00 · Prepare for six','16:00 · К вечерней смене')
   return
  }
  const w=bakeryDays.week()
  if(w.report?.unread){
   btn.textContent=tr('주간 평가서 열기','Open weekly review','Открыть итоги недели')
   return
  }
  if(w.day>=7&&!s.memories.tori.breakfastSeen){
   btn.textContent=tr('보리의 아침 이야기','Breakfast with Barley','Завтрак с Колоском')
   return
  }
  const k=front(),o=s.orderQty[k]&&order(k)
  if(!o||o.closed)return
  const card=node('span','nextTicket')
  const title=w.day>servedDay?tr('영업 '+w.day+'일째 시작','Start shop day '+w.day,'Начать день '+w.day):btn.textContent
  const line=storefront.visitor(o).name+' · '+bakerPath.dish(o)
  card.append(node('b','',title),node('small','',line))
  const face=img(counter.portrait(o),'upcomingGuest')
  face.alt=''
  btn.classList.add('withTicket')
  btn.replaceChildren(face,card)
 }
 function next(){
  close();home.navigate('bakery')
  if(bakeryDays.week().report?.unread)return documentPage()
  enter()
 }
 function documentPage(){
  mount()
  const w=bakeryDays.week(),r=w.report
  scene.dataset.mode='report'
  const box=node('article','association')
  box.append(img(window.v50Files['icons/crown'],'seal'),
   node('b','issuer',tr('햄스터 베이킹 진흥협회','Hamster Baking Association','Ассоциация пекарей-хомячков')),
   node('h2','',shopRep.mission()?tr('빵집에 보내는 편지','A letter for the bakery','Письмо пекарне'):r?tr('주간 중간점검','Weekly review','Итоги недели'):tr('이번 주 영업일지','This week','На этой неделе')))
  box.append(shopRep.letter())
  if(r){
   if(shopRep.mission())box.append(node('b','',tr('주간 중간점검','Weekly review','Итоги недели')))
   scene.querySelector('.serviceTop strong').textContent=bakeryDays.label(r.day)
   scene.querySelector('.serviceTop small').textContent=tr('제 ','Week ','Неделя ')+r.day/7+tr('주차','','')
   if(r.best>=0){
    box.append(img(BREAD_ART[r.best],'winnerArt'),node('small','',tr('손님이 가장 맛있게 먹은 빵','Guest favorite','Любимая выпечка гостей')),
     node('strong','',name(RECIPES[r.best])))
   }else box.append(node('p','',tr('이번 주에는 납품 기록이 없어요.','No orders served this week.','На этой неделе нет заказов.')))
   box.append(node('p','',tr('납품 ','Served ','Заказы ')+r.visits+' · '+tr('평판 ','Reputation ','Репутация ')+r.rep+' · '+tr('제빵 실력 ','Craft ','Мастерство ')+r.points),
    node('strong','award','+'+fmt(r.paid)+' G'),
    node('small','',r.visits?tr('평판 × 2 + 실력 × 12 · 지급 완료','Reputation × 2 + craft × 12 · Paid','Репутация × 2 + мастерство × 12 · Выплачено'):tr('빵을 한 번 이상 건네면 보상을 받아요.','Serve at least one guest to earn a reward.','Для награды выполните хотя бы один заказ.')))
   if(r.unread)act(()=>{r.unread=false})
  }else if(!shopRep.mission())box.append(node('p','',tr('일요일 영업을 마치면 최고의 빵과 보상을 알려 드려요.','Finish Sunday to see your best bake and reward.','В воскресенье после закрытия назовём лучшее изделие и награду.')))
  box.append(node('p','',bakeryDays.label()+' · '+bakeryDays.progress()),
   node('small','',tr('저녁 주문을 마치면 다음 영업일로 넘어가요. 출석은 기기 날짜를 따라가요.','Finish dinner service for the next shop day. Check-ins use your local date.','После вечернего заказа начнётся новый день. Отметки зависят от даты на устройстве.')),
   shopRep.practice()?button('buy returnCounter',shopRep.practiceLabel(),()=>{close();shopRep.startPractice()}):
    button('buy returnCounter',shopRep.mission()?tr('회복 미션 시작','Help the bakery','Помочь пекарне'):counter.label(),()=>{close();enter()}),
   button('quiet returnHome',tr('빵집으로','Bakery','В пекарню'),()=>returnFrom()))
  scene.append(box)
 }
 function strip(host,k,o,sig){
  const service=match()
  const resume=!service&&s.kitchenRecipe>=0&&s.kitchenStage<5
  const box=button('welcomeStrip accept','',()=>resume?home.navigate('orders',1):enter())
  box.dataset.key=sig;box.dataset.slot=k
  const guest=artImage(counter.portrait(o),'greeter')
  if(guest.getAttribute('src')===window.v50Files['customers/0'])previewArt.compact(guest,'customers/0')
  const food=node('span','counterBread')
  food.append(bakerPath.dishArt(o))
  const pastry=food.querySelector('img')
  if(pastry?.getAttribute('src')===window.v50Files['breads/0'])previewArt.compact(pastry,'breads/0')
  const text=node('span','guestName')
  const run=shopRep.mission()
  text.append(node('strong','',service?tr('포장 이어하기','Finish packing','К упаковке'):resume?tr('이어서 굽기','Resume baking','Продолжить'):run?tr('회복 미션 ','Recovery ','Помощь ')+(run.step+1)+'/3':counter.label()),
   node('b','',resume&&s.activeOrder<0?name(RECIPES[s.kitchenRecipe]):storefront.visitor(o).name+' · '+bakerPath.dish(o)+(o.i===9?tr(' '+o.qty+'개 · 수제 수당 3배',' × '+o.qty+' · Handmade pay ×3',' × '+o.qty+' · За ручную работу ×3'):' × '+o.qty)))
  // Keep quantity and pay readable in the narrow split-shift card.
  text.style.cssText='min-width:0;white-space:normal;grid-template-columns:minmax(0,1fr);gap:1px'
  if(li()===0)text.style.wordBreak='keep-all'
  if(o.i===9||text.lastChild.textContent.length>22){
   box.style.gridTemplateColumns='16% minmax(0,1fr)'
   food.style.display='none'
   text.firstChild.style.fontSize='clamp(13px,3.6cqw,16px)'
   text.lastChild.style.fontSize='clamp(10px,2.6cqw,12px)'
  }
  box.append(guest,text,food)
  host.replaceChildren(box)
 }
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&scene&&!busy){close();home.navigate('bakery')}
 })
 // A profile or backup may change while a handoff animation is pending.
 function releaseStale(){if(scene&&owner!==s)close()}
 return {enter,strip,restore,hold,failed,documentPage,canReturn,returnFrom,releaseStale}
})()
