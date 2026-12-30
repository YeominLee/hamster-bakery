// All coordinates are in the 360-unit workbench space. Never issue currency here.
const studio=(()=>{
 const tr=(...a)=>a[li()]
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
 const polar=(a,r=80)=>[180+Math.cos(a)*r,180+Math.sin(a)*r]
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const tasks=[
 ['반죽을 아래에서 위로 말아요','Roll the dough upwards','Сверните тесто снизу вверх'],
 ['선을 따라 비스듬히 칼집 내기','Slash each diagonal','Сделайте косые надрезы'],
 ['양쪽 끝을 번갈아 교차해요','Cross the ends in turn','Скрестите концы по очереди'],
 ['표시된 반죽을 틀 안쪽으로 접어요','Fold each piece inward','Заверните тесто внутрь'],
 ['가운데를 톡 눌러 구멍을 내요','Tap the centre to cut a hole','Коснитесь центра, чтобы сделать отверстие'],
 ['원이 차면 떼어 크림을 짜요','Release as the circle fills','Отпустите, когда круг заполнится'],
 ['가운데에서 바깥으로 고리를 늘려요','Stretch the hole outwards','Растяните кольцо от центра'],
 ['칩을 톡톡! 동그라미는 추천 자리예요','Tap to add chips anywhere','Касайтесь печенья, чтобы добавить шоколад'],
 ['파이를 문질러 격자 반죽을 덮어요','Rub the pie to lay the lattice','Проведите по пирогу, чтобы сплести решётку'],
 ['틀을 톡톡 두드려 기포를 빼요','Tap the tin to release air bubbles','Постучите по форме, чтобы убрать пузырьки']
 ]
 const task=()=>tr(...tasks[s.kitchenRecipe])
 function line(i,n){
  const x=90+180*n/Math.max(1,shapeGoal()-1),j=n%3-1,d=n%2?-1:1
  switch(i){
   case 0:return [[180,265-n*110/shapeGoal()],[180,158-n*105/shapeGoal()]]
   case 1:return [[x+22,145-(x-180)*.26],[x-22,215-(x-180)*.26]]
   case 2:return [[180-d*97,115],[180+d*64,245]]
   case 3:return [[180+j*79,257],[180+j*49,145]]
   case 4:return [[180,180]]
   case 6:return [polar(n*Math.PI/2,29),polar(n*Math.PI/2,118)]
   case 8:return n%2?[[266,180],[94,180]]:[[94,180],[266,180]]
   default:return [[180+Math.cos(n*2.4)*52,(i===9?146:173)+Math.sin(n*2.4)*39]]
  }
 }
 function action(e,a,art){
  const r=art.getBoundingClientRect(),i=s.kitchenRecipe
  const xy=(x,y)=>[(x-r.left)*360/r.width,(y-r.top)*360/r.height]
  const from=xy(a.x,a.y),to=xy(e.clientX,e.clientY)
  const [u,v]=line(i,s.kitchenHits),length=distance(from,to)
  if(i===0){
   // Treat the arrow as a direction, not a required release point.
   const rise=from[1]-to[1]
   return Math.abs(from[0]-u[0])<=122&&Math.abs(from[1]-u[1])<=100&&
    rise>=40&&rise>Math.abs(to[0]-from[0])
  }
  if(i===4)return distance(from,u)<64&&distance(to,u)<76||a.arc>3.5&&distance(from,u)>32
  if(i===5)return length<42&&performance.now()-a.time>=350&&distance(to,[180,165])<112
  if(i===7||i===9)return (i===9||length<38)&&distance(to,[180,i===9?146:180])<111
  if(i===6)return distance(from,[180,180])<78&&distance(to,v)<70&&length>=55
  return distance(from,u)<67&&distance(to,v)<73&&length>48
 }
 function guide(c,i,n,hand,now){
  if(n>=shapeGoal()||i===8)return
  const [a,b]=line(i,n)
  c.save();c.shadowColor='#562415aa';c.shadowBlur=4;c.lineCap='round'
  function ring(x,y,r,part=1){
   c.beginPath();c.arc(x,y,r,-1.57,-1.57+6.28*part);c.stroke()
  }
  c.lineWidth=3;c.strokeStyle='#fff9e9'
  if(i===4){
   c.fillStyle='#a14a232d';ring(180,180,34);c.fill();ring(180,180,9)
  }else if(i===5&&hand){
   const t=clamp((now-hand.time)/350,0,1)
   c.strokeStyle=t===1?'#b4f8be':'white';c.lineWidth=6;ring(hand.x,hand.y,40,t)
  }else{
   if(b){
    c.setLineDash([5,8]);c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();c.setLineDash([])
    c.save();c.translate(...b);c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]))
    c.beginPath();c.moveTo(-13,-10);c.lineTo(0,0);c.lineTo(-13,10);c.stroke();c.restore()
   }
   ring(...a,b?10:17)
  }
  c.restore()
 }
 return {action,guide,task,line}
})()

// Only a successful, explicitly selected new-user registration can consume a local bakery.
const pocket=(()=>{
 const standard='hb.studio.local.1',promise='hb.together.local.1',tr=(...a)=>a[li()]
 // Keep each pre-upgrade bakery in its own slot. No copy or merge on login.
 let key=standard
 try{
  const pick=new URLSearchParams(location.search).get('save')||sessionStorage.getItem('hb.local.choice')
  if(localStorage.getItem(promise)&&(pick==='promise'||!localStorage.getItem(standard)))key=promise
 }catch{}
 function both(){try{return !!localStorage.getItem(standard)&&!!localStorage.getItem(promise)}catch{return false}}
 function choose(){
  if(home.active||pending||!both())return
  key=key===standard?promise:standard
  const url=new URL(location.href)
  url.searchParams.set('save',key===promise?'promise':'bakery')
  try{history.replaceState(null,'',url);sessionStorage.setItem('hb.local.choice',url.searchParams.get('save'))}catch{}
  label($('joinTab').getAttribute('aria-pressed')==='true')
 }
 function caption(){
  return key===standard?tr('기존 빵집','Original bakery','Прежняя пекарня'):tr('여섯 시의 약속','A Promise at Six','Встреча в шесть')
 }
 const claims=['daily-all','weekly','ad-energy','ad-check']
 let enabled=false,last='',failed=false,pending=null
 function read(){try{return localStorage.getItem(key)||''}catch{return ''}}
 function warning(){
  enabled=false;failed=true
  const msg=tr('저장 중단 · 다른 탭과 저장 공간을 확인하세요.','Save stopped. Check other tabs and storage.','Сохранение остановлено. Проверьте вкладки и память.')
  set('trialNote',msg);set('saveStatus',msg)
  let box=$('localWarning')
  if(!box){box=node('div','');box.id='localWarning';box.setAttribute('role','alert');document.body.append(box)}
  box.textContent=msg
 }
 function fmtSummary(){try{return fmt(int(JSON.parse(read()).gold))+' G'}catch{return tr('기록 확인','Check save','Проверить сохранение')}}
 function label(join=false){
  const raw=read(),has=!!raw
  set('resumeBakery',tr('내 빵집 이어하기','Continue my bakery','Продолжить игру'))
  $('resumeBakery').hidden=!has
  if(has&&both())set('resumeBakery',caption()+' · '+fmtSummary())
  $('trial').classList.toggle('tourMark',!has&&!join&&!home.active)
  set('trial',has?tr('새로 시작','Start over','Начать заново'):tr('바로 놀러 가기','Play now','Играть сразу'))
  set('trialNote',tr('이 브라우저에 자동 저장 · 가입하면 기록을 옮길 수 있어요.','Autosaved in this browser. Transfer when signing up.','Автосохранение в браузере. Перенос при регистрации.'))
  set('trialJoin',tr('가입 · 로그인','Join · Sign in','Регистрация · Вход'))
  $('carryRow').hidden=!(has&&join)
  if(has&&join){
   let info=''
   try{const row=JSON.parse(raw);info=' · '+fmt(int(row.gold))+' G · '+tr('납품 ','Orders ','Заказы ')+int(row.orders)}catch{}
   set('carryText',tr('새 계정으로 이 빵집 옮기기','Move this bakery to the new account','Перенести пекарню в новый аккаунт')+info)
  }
  if(failed)warning()
 }
 function save(){
  if(!enabled||!home.guest)return
  try{
   if((localStorage.getItem(key)||'')!==last)throw Error()
   const value=JSON.stringify({...s,guestClaims:Object.fromEntries(home.ledger)})
   durableLocalSet(key,value);last=value
  }catch{warning()}
 }
 function ledger(row){
  return [...claims,...menuTour.claims()].filter(k=>typeof row.guestClaims?.[k]==='string'&&row.guestClaims[k].length<=24).map(k=>[k,row.guestClaims[k]])
 }
 function start(resume){
  const raw=read()
  try{
   let value=null
   if(resume){
    const row=JSON.parse(raw)
    value=normalize(row)
    for(const [k,v] of ledger(row))home.ledger.set(k,v)
   }else if(raw){
    if(!confirm(tr('저장된 기기 빵집을 새 게임으로 교체할까요?','Replace your local bakery with a new game?','Заменить местную пекарню новой игрой?')))return
    if(read()!==raw)throw Error()
    localStorage.setItem(key+'.previous',raw)
   }
   last=raw;enabled=true;return {value}
  }catch{
   set('gateMessage',tr('기록을 열 수 없어요. 원본은 보존했어요.','Unable to load. Original kept.','Не удалось открыть. Оригинал сохранён.'))
  }
 }
 function account(){
  if(!home.guest)return
  s.bread=s.stock[0];save()
  if(!enabled)return
  try{sessionStorage.setItem(key+'.join','1')}catch{}
  location.reload()
 }
 function returning(){
  try{const v=sessionStorage.getItem(key+'.join');sessionStorage.removeItem(key+'.join');return v==='1'}catch{return false}
 }
 function button(){
  const b=node('button','quiet keepLocal',failed?tr('저장 재시도','Retry save','Повторить'):tr('가입하고 내 빵집 옮기기','Join and transfer my bakery','Регистрация и перенос'))
  b.onclick=()=>{
   if(failed){
    if(read()!==last){warning();return}
    failed=false;enabled=true;save()
    if(enabled){$('localWarning')?.remove();label();b.replaceWith(button())}
   }else account()
  }
  return b
 }
 async function register(create){
  if($('carryRow').hidden||!$('carryBakery').checked)return create()
  const raw=read()
  let row,next
  try{row=JSON.parse(raw);next=normalize(row);delete next.syncRev}
  catch{throw Error('local bakery unavailable')}
  let release
  pending=new Promise(resolve=>release=resolve)
  try{
   const result=await create(),uid=result?.user?.uid
   try{
    if(!uid||read()!==raw||social.auth.currentUser?.uid&&social.auth.currentUser.uid!==uid)throw Error()
    const target=scopeKey(uid)
    if(localStorage.getItem(target)!==null)throw Error()
    const payload=JSON.stringify(next)
    durableLocalSet(target+'-original-trial',raw)
    for(const [k,v] of ledger(row))durableLocalSet(target+'-v4-'+k,v)
    localStorage.setItem(target,payload)
    if(localStorage.getItem(target)!==payload)throw Error()
    if(read()===raw)localStorage.removeItem(key)
   }catch{
    alert(tr('가입은 완료됐지만 이 기기의 빵집은 옮기지 못했어요. 기존 기록은 보존했어요.','Signed up. Transfer failed. The local bakery was kept.','Аккаунт создан. Перенос не удался. Местная игра сохранена.'))
   }
   return result
  }finally{pending=null;release()}
 }
 return {save,button,label,start,account,returning,register,both,choose,caption,fmtSummary,has:()=>!!read(),get pending(){return pending},get enabled(){return enabled}}
})()
const keepsake=(()=>{
 const tr=(...a)=>a[li()]
 const bounded=(n,l,h)=>Number.isFinite(n)?Math.round(Math.min(h,Math.max(l,n))):l
 const date=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)?v:''
 const archive=v=>Array.from({length:11},(_,i)=>{
  const a=v?.[i]
  return Array.isArray(a)?a.slice(0,7).map(date).filter(Boolean):[]
 })
 function clean(m){
  return {first:Number.isInteger(m?.first)?bounded(m.first,-1,9):-1,firstDay:date(m?.firstDay),lastDay:date(m?.lastDay),days:bounded(m?.days,0,9999),
   guestDays:archive(m?.guestDays),stamps:Array.isArray(m?.stamps)?[...new Set(m.stamps.map(date).filter(Boolean))].slice(-30):[]}
 }
 const specials=[
  ['교대가 끝난 언니와 해 뜨는 걸 보러 가요.','My sister and I are watching sunrise after work.','После смены встретим рассвет с сестрой.'],
  ['오늘은 기차를 한 대 보내고 천천히 먹었어요.','I let one train go and ate slowly.','Сегодня я пропустил поезд, чтобы не спешить.'],
  ['가장 귀한 접시를 꺼냈어요. 할머니가 주신 거예요.','I used my best plate, the one Grandma gave me.','Я достал любимую бабушкину тарелку.'],
  ['소풍 돗자리에 네 자리도 남겼어.','We saved you a place on the picnic blanket.','На пледе осталось место для тебя.'],
  ['평론 수첩에 별 대신 하트를 그렸어요.','I drew a heart in my review book.','В блокноте критика теперь сердечко.'],
  ['막내가 첫 월급으로 팀 간식을 샀어요.','Our newest baker bought treats with her first pay.','С первой зарплаты стажёр всех угостил.'],
  ['행진을 마친 악단이 여기서 한 곡 더 연주한대요.','The band will play an encore outside your bakery!','Оркестр сыграет на бис у пекарни!'],
  ['눈길을 따라가니 편지함에 답장이 가득했어요.','I followed the snowy tracks to a box full of replies.','Следы на снегу привели к ящику с ответами.'],
  ['첫 손님이 남긴 씨앗에서 싹이 났어요.','The first customer’s seeds have sprouted!','Семена первого гостя проросли!'],
  ['파도 소리가 담긴 조개를 찾았어요.','I found a shell that sounds like the tide.','Я нашёл ракушку с голосом моря.'],
  ['가게 유리에 비친 가을을 그렸어요.','I painted autumn reflected in your window.','Я нарисовал осень в витрине.']
 ]
 const follow=[
  ['단골 자리를 창가로 정했어요.','I picked the window seat as my usual spot.','Моё место теперь у окна.'],
  ['어제 남긴 부스러기에 참새 두 마리가 찾아왔어요.','Two sparrows found the crumbs I left.','На крошки прилетели два воробья.'],
  ['창가 친구들에게 이름을 붙였어요. 밀과 보리!','I named the birds Wheat and Barley!','Назвал птиц Пшеница и Ячмень!'],
  ['오늘은 친구를 데려왔어요. 한입 먹고 활짝 웃네요.','My friend smiled at the first bite.','Друг улыбнулся с первого кусочка.'],
  ['우리가 처음 만난 날도 이렇게 향긋했죠.','It smells like the day we met.','Пахнет как в день нашей встречи.'],
  ['창가에서 찍은 사진이에요. 우리 오래 만나요.','A keepsake from our window seat. See you soon!','Фото на память у окна. До встречи!']
 ]
 const littleDetails=[
  ['언니가 그린 햇살','her sunrise sketch','рисунок солнца'],
  ['첫차 기차표','a ticket for the first train','билет на утренний поезд'],
  ['할머니의 꽃접시','Grandma’s floral plate','бабушкина тарелка'],
  ['소풍 바구니','a picnic basket','корзинка для пикника'],
  ['하트가 그려진 수첩','a notebook of hearts','блокнот с сердечками'],
  ['첫 월급 봉투','a first pay envelope','конверт с первой зарплатой'],
  ['행진 악보','parade sheet music','ноты марша'],
  ['눈 묻은 우편 가방','a snowy mailbag','сумка почтальона'],
  ['새싹이 난 화분','a tiny seedling','горшочек с ростком'],
  ['소리 나는 조개','a singing shell','поющая ракушка'],
  ['단풍빛 그림','an autumn painting','осенняя картина']
 ]
 function chapter(i,j){
  const old=memories.chapter(i,j)
  if(old)return old
  if(j===0)return tr(...specials[i])
  const detail=tr(...littleDetails[i])
  if(j===1)return tr('보여 주고 싶어서 가져왔어요. ','I brought something to show you. ','Посмотри, что я принёс. ')+detail+'!'
  if(j===4)return tr('같은 자리에 놓고 그려 봤어요. ','I sketched these side by side. ','Я нарисовал их вместе. ')+detail+' + '+name(RECIPES[s.memories.studio.first>=0?s.memories.studio.first:0])
  return tr(...follow[j-1])
 }
 const number=o=>counter.key(o)
 const who=i=>storefront.visitor({card:i>=7?i:-1,type:i,regular:-1,id:0}).name
 function visit(o,reply,now){
  const i=number(o),a=s.memories.studio.guestDays[i],today=day(new Date(now))
  if(!a||a.length>=7||a.at(-1)>=today)return reply
  a.push(today)
  return reply&&a.length<=3&&[0,1,3].includes(i)?reply:
   who(i)+' · '+a.length+'/7\n'+chapter(i,a.length-1)
 }
 function challenge(){
  const today=day(),n=Math.floor(Date.parse(today)/86400000)%4
  return [n,tr(...[
   ['손으로 모양 완성','Shape entirely by hand','Слепить вручную'],
   ['발효 성공','Time the rise','Поймать расстойку'],
   ['초록 온도 맞히기','Master oven heat','Поймать нагрев'],
   ['토핑 제시간에 올리기','Top on time','Украсить вовремя']
  ][n])]
 }
 function record(r){
  const m=s.memories.studio
  if(m.first<0){m.first=r.i;m.firstDay=r.date}
  if(!m.lastDay||r.date>m.lastDay){m.lastDay=r.date;m.days++}
  const n=challenge()[0]
  if((n===0?r.hand:r.bits&(1<<n))&&!m.stamps.includes(r.date)){
   m.stamps=[...m.stamps,r.date].slice(-30)
   s.fest.batch.postmark=true
  }
 }
 function talk(spot){
  if(spot===1)return tr('모자가 삐뚤어졌어!','My hat’s crooked!','Колпак набок!')
  if(spot===2)return tr('배는 간지러워!','That tickles!','Щекотно!')
  const m=s.memories.studio,b=s.memories.crew[s.skin]
  if(b?.i>=0){
   const best=Object.values(s.memories.book).filter(r=>r.baker===s.skin).sort((a,b)=>b.times-a.times)[0]
   if(best&&best.times>=3)return bakebook.title(best)+tr(' 벌써 ',' ×',' ×')+best.times+tr('번이야!',' together!',' вместе!')
   return bakebook.title(b)+tr(' 또 만들자!',' again?',' ещё раз?')
  }
  return growth.message(s.skin)
 }
 function album(el){
  const m=s.memories.studio
  const box=node('details','postBook'),done=m.stamps.includes(day())
  box.append(node('summary','',(done?'✓ ':'')+tr('오늘의 도장 · ','Daily stamp · ','Печать дня · ')+challenge()[1]))
  box.append(node('p','',tr('일곱 날을 모으면 금빛 액자 · ','Seven days for a golden frame · ','Семь дней до золотой рамки · ')+Math.min(7,m.stamps.length)+'/7'))
  const track=node('div','stampRow')
  for(let i=0;i<7;i++)track.append(node('span',m.stamps[i]?'ink':'',m.stamps[i]?'✓':String(i+1)))
  box.append(track)
  if(m.first>=0)box.append(node('p','',m.firstDay+' · '+tr('우리의 첫 빵 ','Our first bake ','Первая выпечка ')+name(RECIPES[m.first])))
  for(const [k,words] of [[7,['일곱 번의 아침을 함께 구웠네.','Seven mornings together!','Семь утр вместе!']],[30,['네 손길을 눈 감고도 알아.','I know your touch with my eyes closed.','Узнаю тебя с закрытыми глазами.']],[100,['우리의 백 번째 날도 첫날처럼 설레!','Our hundredth day feels like our first!','Сотый день волнует как первый!']]])if(m.days>=k)box.append(node('p','',growth.nickname(0)+' · '+tr(...words)))
  el.append(box)
  const visitors=node('details','postBook')
  visitors.append(node('summary','',tr('창가 단골 엽서','Window postcards','Открытки гостей')+' · '+m.guestDays.filter(a=>a.length).length+'/11'))
  m.guestDays.forEach((a,i)=>{
   if(!a.length)return
   const row=node('details','guestPages')
   if(i===0){
    row.append(node('summary','',who(i)))
    a.forEach((d,j)=>row.append(node('p','',d+' · '+(guestStories.caption(i,d)||chapter(i,j)))))
    visitors.append(row);return
   }
   row.append(node('summary','',who(i)+' · '+a.length+'/7'))
   a.forEach((d,j)=>row.append(node('p','',d+' · '+(guestStories.caption(i,d)||chapter(i,j)))))
   visitors.append(row)
  })
  el.append(visitors)
  guestStories.album(el)
 }
 return {clean,record,visit,challenge,talk,album}
})()

const atticStudio=(()=>{
 const tr=(...a)=>a[li()]
 const limit=(v,l,h)=>Math.max(l,Math.min(h,Math.round(v)))
 function layout(a){
  return Array.from({length:4},(_,i)=>{
   const p=a?.[i]
   return Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)?[limit(p[0],16,84),limit(p[1],44,98),limit(p[2],75,120)]:null
  })
 }
 function drag(el,i,x,y,select){
  let held=null
  el.onpointerdown=e=>{
   if(!e.isPrimary||s.home.items[i]<0||$('roomScene').classList.contains('photoView'))return
   held={id:e.pointerId,x:e.clientX,y:e.clientY,side:$('roomScene').getBoundingClientRect().width}
   // WebKit suppresses the tap that selects a slot after a cancelled touch.
   if(e.pointerType!=='touch')e.preventDefault()
   el.setPointerCapture(e.pointerId)
  }
  el.onpointermove=e=>{
   if(!held||held.id!==e.pointerId)return
   const dx=e.clientX-held.x,dy=e.clientY-held.y
   if(!held.point&&Math.hypot(dx,dy)<6)return
   const u=limit(x+dx*100/held.side,16,84),v=limit(y+dy*100/held.side,44,98)
   held.point=[u,v,s.home.layout?.[i]?.[2]||100]
   el.classList.add('dragging');el.style.left=u+'%';el.style.top=v+'%'
  }
  el.onpointercancel=()=>{held=null;el.classList.remove('dragging');el.style.left=x+'%';el.style.top=y+'%'}
  el.onpointerup=e=>{
   if(!held||held.id!==e.pointerId)return
   const p=held.point;held=null
   el.classList.remove('dragging')
   if(p)act(()=>{select();s.home.layout=layout(s.home.layout);s.home.layout[i]=p})
  }
 }
 function tools(area,i){
  let panel=$('studioRoom')
  if(!panel){panel=node('div','');panel.id='studioRoom';$('roomItems').after(panel)}
  const hint=node('small','',tr('가구를 끌어서 옮겨요','Drag to move furniture','Перетащите мебель'))
  panel.replaceChildren(hint)
  for(const by of [-15,15,0]){
   const b=node('button','quiet',by?by>0?'+':'−':tr('원위치','Reset','Сброс'))
   b.ariaLabel=by?tr('가구 크기 ','Size ','Размер ')+b.textContent:b.textContent
   b.disabled=s.home.items[i]<0&&by!==0
   b.onclick=()=>act(()=>{
    const a=s.home.layout=layout(s.home.layout)
    const [x,y,w]=a[i]||[...home.locations[i],100]
    a[i]=by?[x,y,limit(w+by,75,120)]:null
   })
   panel.append(b)
  }
  const ids=s.unlockedSkins.filter(k=>k!==s.skin)
  if(ids.length){
   const b=node('button','quiet',tr('초대','Invite','В гости'))
   b.onclick=()=>act(()=>{s.home.visit=ids[ids.indexOf(s.home.visit)+1]??-1})
   panel.append(b)
  }
  if(ids.includes(s.home.visit)){
   const pic=regalia.portrait(s.home.visit)
   pic.className='roomVisitor';pic.alt=growth.nickname(s.home.visit);area.append(pic)
  }
  const ham=area.querySelector('.resident'),pet=area.querySelector('.pet')
  if(ham&&pet&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   pet.addEventListener('click',()=>{
    ham.style.translate=(i%2?'18%':'-18%')+' -4%'
    setTimeout(()=>ham.style.translate='',900)
   })
  }
 }
 return {layout,tools,drag}
})()
