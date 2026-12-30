// Both shifts commit through the bakery's local pocket, including the paid-evening ledger.
window.sundown=(()=>{
 const languages=['ko','en','ru']
 const tr=(...a)=>a[li()]
 const copy=x=>JSON.parse(JSON.stringify(x))
 const prizeIds=[1,4,8,9,13,14,16,17,18,21,11,15,12,23]
 const totalNights=prizeIds.length*3
 const giftPath=j=>j<10?'evening/art/gift'+j+'.webp':window.v50Files['furniture/'+prizeIds[j]]
 let postcards=[]
 import('./evening/postcards.js').then(data=>{postcards=data.postcards}).catch(()=>{})
 const target=document.createElement('dialog')
 target.id='lateShift'
 const entrance=document.createElement('dialog')
 entrance.id='togetherWelcome'
 let frame,desk,button,owner,archive=false,lastPaint='',request=0
 const prep=document.createElement('dialog')
 prep.id='dayPlan'
 let gate=false
 function showGate(){gate=true;entrance.close()}
 function entered(){entrance.close();gate=false}
 function resumeSession(){if(resumeNight()&&!busy()&&!document.querySelector('dialog[open]'))open()}
 const restore=(raw,week)=>{
  const paid=Array.from({length:totalNights},(_,i)=>{
   const r=raw?.paid?.[i]
   if(!r||!Number.isInteger(r.gold))return null
   const diners=Array.isArray(r.diners)?r.diners.filter(i=>Number.isInteger(i)&&i>=0&&i<31).slice(0,2):[]
   return {diners,recipe:int(r.recipe??-1,-1,9),day:int(r.day||0,0,10000000),gold:int(r.gold,0,1000),xp:int(r.xp,0,100),rep:int(r.rep,0,5),crew:int(r.crew,0,15),bonus:int(r.bonus,0,1),hearts:int(r.hearts||0,0,6)}
  })
  // Pre-calendar previews could finish several evenings during shop day one.
  if(week&&raw&&!raw.calendar){
   const earliest=paid.filter(Boolean).length+1
   if(week.day<earliest){week.day=earliest;week.seen=earliest}
  }
  return {calendar:1,seenGift:int(raw?.seenGift||0,0,prizeIds.length),noted:typeof raw?.noted==='string'?raw.noted.slice(0,30):'',guide:firstDay.restore(raw?.guide),pin:int(raw?.pin??-1,-1,prizeIds.length-1),paid,story:raw?.story||null,cup:raw?.cup||null,labels:raw?.labels===true}
 }
 const record=()=>s.sunset??=restore(null)
 const items=state=>prizeIds.filter((_,i)=>state?.sunset?.paid?.[i*3+2])
 const count=()=>record().paid.filter(Boolean).length
 const pending=()=>['bite','letter','read'].includes(record().story?.scene)||record().story?.scene==='end'&&!record().story.finished
 const running=()=>count()<totalNights
 const busy=()=>s.orderState.some(v=>v==='ACCEPTED')||s.kitchenRecipe>=0&&s.kitchenStage<5
 const due=()=>running()&&bakeryDays.week().visits>=bakeryDays.week().max-1
 const resumeNight=()=>pending()||!!record().story&&!record().story.finished&&(record().story.scene!=='order'||record().story.asked||Number.isInteger(record().story.choice))
 const hold=()=>!busy()&&(due()||resumeNight())
 function clock(){
  if(!running()&&!pending())return ''
  if(pending())return record().story.scene==='bite'?'21:00':'08:00'
  if(resumeNight())return '18:00'
  if(due())return '16:00'
  const w=bakeryDays.week()
  return !w.visits?'10:00':(12+Math.floor(3*w.visits/(w.max-1)))+':00'
 }
 function prepare(){
  if(frame||prep.open)return
  if(!running()||resumeNight()||busy())return open()
  const w=bakeryDays.week(),left=w.max-1-w.visits
  if(w.report?.unread)return counterHall.documentPage()
  const heading=node('h2','',tr('여섯 시의 약속','A promise at six','Встреча в шесть'))
  heading.id='planTitle'
  prep.setAttribute('aria-labelledby','planTitle')
  prep.replaceChildren(node('small','',bakeryDays.label()+'  ·  '+clock()),heading)
  const schedule=node('ol','timeRibbon')
  const steps=[
   ['10:00',tr('문 열기','Open shop','Открытие')],
   ['13:00',tr('낮 손님','Day service','Гости')],
   ['16:00',tr('오븐 준비','Check oven','Проверить печь')],
   ['18:00',tr('둘을 위한 빵','Bake for two','Для двоих')],
   ['21:00',tr('마감과 편지','Close & post','Итоги и письмо')]]
  steps.forEach(([hour,title],i)=>{
   const row=node('li',''),current=left?w.visits?1:0:2
   row.className=i<current?'past':i===current?'now':''
   row.append(node('time','',hour),node('span','',title),node('b','',i<current?'✓':i===current?'●':''))
   schedule.append(row)
  })
  const hint=left?tr('지금 저녁으로 넘어가면 낮 손님 '+left+'명의 주문과 수입을 놓쳐요.','Skip to six and forgo income from '+left+' remaining daytime visits.','Если перейти к вечеру, вы пропустите дневных гостей ('+left+') и их оплату.'):
   tr('오븐을 키우면 두 빵을 꺼낼 시간이 더 넉넉해져요.','A better oven gives you more time to take out both bakes.','С улучшенной печью проще вовремя вынуть обе порции.')
  prep.append(schedule,node('p','',hint))
  const add=(id,title,action)=>{
   const b=node('button','',title);b.id=id;b.onclick=()=>{prep.close();action()};prep.append(b)
  }
  const later=()=>add('goEvening',left?tr('낮 영업 마치고 저녁으로','Skip to six','Пропустить день'):tr('18:00 · 둘을 위해 굽기','18:00 · Bake for two','18:00 · Печь для двоих'),()=>open())
  if(!left)later()
  add('checkOven',tr('오븐 살펴보기','Check oven','К печи')+' · Lv.'+s.ovenLevel,()=>storefront.openStation('oven'))
  if(left)later()
  add('backToday',left?tr('낮 영업 계속하기','Keep serving','Остаться в пекарне'):tr('빵집으로','Shop','В пекарню'),()=>{})
  firstDay.plan(prep,left)
  prep.showModal()
 }
 // A request is fixed when the baker starts, including across a reload.
 function preference(o){
  if(!o||!s.orders||tori.chapter(o)&&tori.due()||shopRep.mission())return -1
  const id=counter.key(o)
  const favorite=counter.bond(o).chat?.pages?.findLast(p=>p.top>=0)?.top
  return favorite??id%3
 }
 function clue(i){
  return [
   tr('설탕이 사르르 녹는 맛이 좋아요.','I like sugar that melts away.','Люблю тающий сахар.'),
   tr('새콤한 빨간 열매 향을 담아 주세요.','Something red, fruity and tart.','Хочу красную ягоду с кислинкой.'),
   tr('진하고 쌉쌀한 카카오 향이 좋아요.','I love deep, bittersweet cocoa.','Люблю горьковатое какао.')
  ][i]
 }
 function morningLine(){
  const w=bakeryDays.week(),last=record().paid.findLast(Boolean)
  if(w.visits||!last||last.recipe<0||last.day!==w.day-1||pending())return ''
  const dish=name(RECIPES[last.recipe])
  const page=record().story?.album?.[record().paid.lastIndexOf(last)]
  if(page?.day===totalNights-1&&page.choice===0)return tr('내 옆자리, 늘 비워 뒀어.','I saved you a seat next to me.','Рядом со мной твоё место.')
  if(page?.day===totalNights-1&&page.choice===1)return tr('누가 벌써 다음 장을 썼어!','Someone filled the next page!','Уже исписали следующую страницу!')
  if(w.day===2)return tr('봄이가 보낸 편지, 앨범에 간직했어!','Bomi’s note is in our album!','Письмо Боми уже в альбоме!')
  return tr('어제 나눠 먹은 '+dish+' 기억나?','Remember sharing that '+dish+'?','Помнишь вчерашнюю выпечку? '+dish+'!')
 }
 function yesterday(id){
  const last=record().paid.findLast(r=>r?.diners?.includes(id)&&r.recipe>=0)
  if(!last)return ''
  const dish=name(RECIPES[last.recipe])
  // Never put one diner's first-person letter in their companion's mouth.
  const i=record().paid.lastIndexOf(last),choice=record().story?.album?.[i]?.choice
  if(last.diners[0]===id&&(choice===0||choice===1)&&postcards[i]&&last.day===bakeryDays.week().day-1&&!pending()){
   const note=postcards[i][1+choice*2].split('|')[li()]
   return tr('어제 “'+note+'”라고 하셨죠? '+dish+'도, 그 말도 기억나요.','“'+note+'.” I remember your words as well as the '+dish+'.','«'+note+'». Помню и ваши слова, и вчерашнюю выпечку «'+dish+'».')
  }
  return tr('둘이 나눠 먹은 '+dish+' 생각이 나서 왔어요.','I remember sharing that '+dish+'.','Помню, как делили '+dish+'.')
 }
 const selected=()=>{
  const r=record()
  return r.pin>=0&&r.paid[r.pin*3+2]?r.pin:prizeIds.findLastIndex((_,i)=>r.paid[i*3+2])
 }
 function wall(area,refresh){
  const r=record(),i=selected()
  $('storyShelf')?.remove()
  if(i<0)return
  if(tab==='attic'&&r.seenGift<Math.floor(count()/3)){
   r.seenGift=Math.floor(count()/3)
   save()
  }
  const frame=node('button','storyFrame')
  const caption=j=>{
   const entry=r.paid[j*3+2]
   const page=r.story?.album?.[j*3+2],index=page?.choice
   const note=index===0||index===1?postcards[j*3+2]?.[1+2*index].split('|')[li()]:''
   return tr('영업 ','Day ','День ')+(entry.day||j*3+3)+(entry.recipe>=0?' · '+name(RECIPES[entry.recipe]):'')+(note?' · '+note:'')
  }
  const photo=j=>{
   const img=artImage(giftPath(j))
   img.alt='';return img
  }
  frame.append(photo(i),node('small','','№ '+String(i+1).padStart(2,'0')))
  frame.ariaLabel=caption(i)+' · '+tr('편지 열기','Open letter','Открыть письмо')
  frame.onclick=()=>open(true,i*3+2)
  area.append(frame)
  const shelf=node('details','')
  shelf.id='storyShelf'
  shelf.append(node('summary','',tr('저녁 추억 액자','Evening keepsakes','Вечерние открытки')+' · '+items(s).length+'/'+prizeIds.length))
  const row=node('div','storyPins')
  prizeIds.forEach((_,j)=>{
   if(!r.paid[j*3+2])return
   const b=node('button','')
   b.setAttribute('aria-pressed',String(j===i))
   b.append(photo(j),node('span','',caption(j)))
   b.onclick=()=>{
    r.pin=j;save();lastPaint=''
    refresh();$('storyShelf').open=true
    $('storyShelf').querySelector('[aria-pressed=true]').focus({preventScroll:true})
   }
   row.append(b)
  })
  shelf.append(row);$('roomItems').after(shelf)
 }
 function mount(root){
  document.body.append(entrance,target,prep)
  desk=root
  const style=document.createElement('link')
  style.rel='stylesheet';style.href='shift.css';root.append(style)
  button=root.querySelector('.sunsetShift')
  button.onclick=prepare
  bori.mount(root)
  target.oncancel=e=>{e.preventDefault();leave()}
 }
 function paint(){
  if(!button||!home.active)return
  bori.paint()
  const row=record(),n=count(),stage=row.story?.scene||'order'
  const time=clock(),single=hold()
  const k=[lang,n,stage,row.story?.day,time,single,busy()].join(':')
  if(lastPaint===k)return
  lastPaint=k
  const label=single?pending()?stage==='bite'?tr('저녁 마감','Close shop','Итоги вечера'):tr('아침 편지','Morning mail','Письмо'):resumeNight()?tr('저녁 이어하기','Resume evening','Продолжить вечер'):tr('여섯 시 준비하기','Prepare for six','К вечерней смене'):
   running()?tr('오늘 일정','Today','Сегодня'):tr('추억 앨범','Album','Альбом')
  const action=single?time+' · '+tr('여섯 시의 약속','A promise at six','Встреча в шесть'):time||totalNights+' / '+totalNights
  button.parentElement.classList.toggle('oneAction',single)
  button.innerHTML='<span class="moonStamp" aria-hidden="true">☾</span><span><b>'+label+'</b><small>'+action+'</small></span>'
  button.setAttribute('aria-label',label+' · '+action)
  const display=desk.querySelector('.scene')
  display.querySelector('.shiftGift')?.remove()
  const last=selected()
  if(last>=0){
   const gift=document.createElement('button')
   gift.className='shiftGift'
   gift.ariaLabel=tr('저녁 선물 · 내 방','Gift · My room','Подарок · Комната')
   gift.innerHTML='<img alt="" src="'+giftPath(last)+'">'
   gift.onclick=()=>home.navigate('attic')
   display.append(gift)
  }
 }
 let offline=false
 function labelVersion(){
  const title=entrance.querySelector('.headline small')
  if(!title)return
  const r=bakeryReleases[0]
  title.style.letterSpacing='.065em'
  title.textContent='V'+r.version+' · '+r.build+' · '+(offline?tr('오프라인 준비 완료','Offline ready','Доступно без сети'):'HAMSTER BAKERY')
 }
 function offlineReady(){offline=true;labelVersion()}
 function arrive(){
  if(home.active||gate||entrance.open)return
  const resume=pocket.has()
  entrance.innerHTML='<div class="promise"><div class="twilight"></div><div class="headline"><small>HAMSTER BAKERY</small><h1></h1><p></p></div>'+
   '<div class="duet"><img alt="" src="evening/art/tori.webp"><img alt="" src="evening/art/bori.webp?v=bori2"></div>'+
   '<section><div class="openShifts"><button id="openShop"><b></b><small></small></button></div>'+
   '<div class="togetherLang"><button>한국어</button><button>English</button><button>Русский</button></div></section></div>'
  const guide=firstDay.cover(entrance,resume)
  const login=node('button','promiseLogin')
  login.id='promiseLogin'
  login.onclick=()=>{showGate();$('loginTab').click();$('loginTab').focus()}
  const switcher=node('button','promiseSwitch')
  switcher.hidden=!pocket.both()
  switcher.onclick=()=>{pocket.choose();translate()}
  entrance.querySelector('.promise').append(login,switcher)
  const find=q=>entrance.querySelector(q)
  function translate(){
   labelVersion()
   find('h1').textContent=tr('여섯 시의 약속','A Promise at Six','Встреча в шесть')
   guide()
   find('p').textContent=!resume?tr('낮에 나눈 말이 내일 아침 편지로 와요.','A promise today. A letter tomorrow.','Сегодня обещание, завтра письмо.'):tr('낮에는 나의 빵집, 저녁엔 둘만의 한 판','My bakery by day. One tray for two at dusk.','Днём — пекарня. Вечером — выпечка для двоих.')
   find('#openShop b').textContent=resume?tr('이어서 하기','Continue','Продолжить'):tr('빵집 열기','Open shop','Открыть пекарню')
   find('#openShop small').textContent=resume?tr('이 기기에 저장된 빵집','Saved on this device','Сохранено на устройстве'):tr('오전 10시 · 첫 손님 맞이하기','10 AM · Meet your first guest','10:00 · Первый гость')
   login.textContent=tr('로그인 · 가입','Sign in · Join','Вход · Регистрация')
   if(!switcher.hidden){
    switcher.textContent=tr('기록 전환','Switch save','Сменить игру')
    find('#openShop small').textContent=pocket.caption()+' · '+pocket.fmtSummary()
   }
   entrance.setAttribute('aria-label',find('h1').textContent)
   entrance.querySelectorAll('.togetherLang button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===li())))
  }
  entrance.querySelectorAll('.togetherLang button').forEach((b,i)=>b.onclick=()=>{
   $('gateLanguage').value=languages[i];$('gateLanguage').onchange();translate()
  })
  function enter(){
   if(home.active)return
   $(resume?'resumeBakery':'trial').click()
   if(!home.active){alert(tr('저장 기록을 열 수 없어요. 새로고침해 주세요.','Save unavailable. Please reload.','Обновите страницу.'));return}
   if(!resume)firstDay.start(entrance)

  }
  find('#openShop').onclick=enter
  entrance.oncancel=e=>e.preventDefault()
  translate();entrance.showModal()
 }
 function album(pages){
  if(!home.active||!s.sunset)return
  const card=node('button','lateAlbum')
  const text=node('span','',tr('여섯 시의 약속','A Promise at Six','Встреча в шесть'))
  text.append(node('small','',tr('아침 편지','Morning letters','Письма')+' · '+count()+' / '+totalNights))
  card.append(artImage('evening/art/parcel.webp'),text)
  card.onclick=()=>open(true)
  if(firstDay.mail()){
   card.classList.add('tourMark')
   card.append(node('small','mailTip',tr('첫 편지 열기','First letter','Первое письмо')))
   pages.prepend(card)
  }else pages.append(card)
 }
 let letterIndex=-1
 function open(showLetters=false,page=-1){
  if(frame||!home.active||!home.guest&&(!scopeUid||scopeUid!==social.user?.uid))return
  if(busy()){
   alert(tr('먼저 진행 중인 낮 주문을 마쳐 주세요.','Please finish the daytime bake first.','Сначала закончите дневной заказ.'))
   return
  }
  archive=showLetters===true;letterIndex=page
  owner=s
  save()
  const token=++request
  const load=document.createElement('div')
  load.className='sixLoading'
  const cancel=document.createElement('button')
  cancel.textContent=tr('‹ 빵집으로','‹ Bakery','‹ В пекарню')
  cancel.onclick=leave
  load.append(cancel)
  frame=document.createElement('iframe')
  frame.title=tr('여섯 시 주문','Evening orders','Вечерние заказы')
  frame.src='evening/index.html'
  target.replaceChildren(frame,load)
  target.showModal()
  bakeryAudio.shift(true)
  setTimeout(()=>{if(request===token&&load.isConnected)load.classList.add('slow')},4000)
 }
 function leave(switching=false){
  if(!frame)return
  request++
  frame.contentWindow.dispatchEvent(new Event('leaveShift'))
  frame.remove();frame=null;owner=null
  target.close()
  bakeryAudio.shift(false)
  lastPaint=''
  if(switching===true)return
  save();home.navigate('bakery');render();paint()
 }
 function attach(child){
  if(!frame||child!==frame.contentWindow||owner!==s)throw Error('Disconnected evening')
  const id=request,live=()=>id===request&&child===frame?.contentWindow&&owner===s
  const data=record()
  return {
   guide:firstDay.enabled()&&(!data.paid[2]||pending()),review:firstDay.mail(),
   guideState(state){if(live()&&['off','done'].includes(state))firstDay.change(state)},
   lang,archive,letterIndex,day:bakeryDays.week().day,
   daytime(id){
    if(!live())return null
    const w=bakeryDays.week(),page=s.memories.counter.people[id]?.chat?.pages?.at(-1)
    if(!page||!RECIPES[page.i])return null
    return {today:w.guests.includes(id),bread:bakerPath.dish(page),top:page.top>=0?bakebook.finishName(page.i,page.top):'',talk:page.picks.length,choice:guestStories.firstReply(page)}
   },
   story:copy(data.story),cup:copy(data.cup),labels:data.labels,skin:s.skin,
   sound:s.sound,music:s.music,gold:s.gold,level:level(),oven:s.ovenLevel,
   ready(){if(live())target.querySelector('.sixLoading')?.remove()},
   leave(){if(live())leave()},
   store(game){
    if(!live())return false
    data.story=copy(game)
    save()
    return home.guest?pocket.enabled:storageOK
   },
   setting(k,v){
    if(!live())return
    if(k==='sound')s.sound=!!v
    if(k==='labels')data.labels=!!v
    if(k==='cup')data.cup=copy(v)
    save()
   },
   receipt(i){return data.paid[i]?copy(data.paid[i]):null},
   // The completed chapter and its receipt enter the same local write.
   deliver(game,matches,recipe,diners){
    if(!live()||game.scene!=='bite'||!game.album[game.day]||!Number.isInteger(game.day)||game.day<0||game.day>=totalNights)return
    const d=game.day
    if(data.paid[d])return
    if(data.paid.slice(0,d).some(v=>!v)||!RECIPES[recipe]||!Number.isInteger(matches)||matches<0||matches>5)return
    const perfect=matches===5&&game.album[d].outcome==='perfect'
    const pay=gold(20+matches*5+Math.min(15,recipe*2)+Math.min(12,s.ovenLevel-1)+(perfect?10:0))
    const rep=shopRep.change(matches>=4?2:matches>=2?1:0)
    const before=s.xp
    xp(5+matches)
    const crew=growth.award(s.skin,recipe,true,perfect)
    s.baked=int(s.baked+2);s.daily.bake=int(s.daily.bake+2);s.sold=int(s.sold+2)
    s.discovered[recipe]=true
    // Evening affection follows the same guests, without consuming daytime tickets.
    let hearts=0
    for(const id of new Set(diners)){
     const friend=s.memories.counter.people[id]
     if(!friend)continue
     const extra=Math.min(100-friend.heart,perfect?3:matches>=3?2:1)
     friend.heart+=extra
     hearts+=extra
    }
    const first=game.b.pans[game.b.slots[0]]
    memories.note(recipe,first.icing,s.skin,perfect,recipe===7?5:-1)
    const bonus=perfect?addBatch(recipe,1):0
    data.paid[d]={diners:diners.slice(),recipe,day:bakeryDays.week().day,gold:pay,xp:s.xp-before,rep,crew,bonus,hearts}
    data.story=copy(game)
    tori.delivery(Date.now())
    bakeryDays.visit({i:recipe},perfect?3:matches>=3?2:1,true,true)
    save()
    return copy(data.paid[d])
   }
  }
 }
 return {restore,items,offlineReady,arrive,mount,paint,attach,disconnect:()=>leave(true),showGate,entered,resumeSession,album,prepare,hold,running,clock,preference,clue,yesterday,wall,morningLine}
})()
