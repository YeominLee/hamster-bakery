const home=(()=>{
 const text=(...words)=>words[li()]
 const main=document.querySelector('main')
 // Keep saved routes and section numbers stable. Some old panels now span several tabs.
 const groups=[
   ['bakery:0','orders:0','orders:1','bakery:1','bakery:2','bakery:3','bakery:4'],
   ['collect:0','collect:4','social:0','social:1'],
   ['collect:5','interior:0','empire:4','gallery:0'],
   ['attic:0','contest:0','contest:1','finance:0','finance:1','finance:2','empire:0','empire:1','empire:2','empire:3','empire:5'],
   ['daily:0','daily:1','collect:3','collect:1','collect:2','gallery:1','daily:2','daily:3']
 ]
 const keys=['shop','hamster','handbag','house','books']
 const labels=[['빵집','Bakery','Пекарня'],['친구','Friends','Друзья'],['옷장','Closet','Наряды'],['마을','Village','Деревня'],['다이어리','Diary','Дневник']]
 const locations=[[17,66],[79,79],[22,88],[66,91]]
 let guest=false,active=false,signup=true,slot=0,section=0,lastTab='',lastLang='',roomKey='',mounted=false
 const ledger=new Map()
 function clean(a,b){
  const level=int(a.home?.level,1,3)
  const items=Array(4).fill(-1)
  for(let i=0;i<=level;i++){
   const k=a.home?.items?.[i]
   if(Number.isInteger(k)&&DECORS[k]&&(k<5||b.owned.includes(k))&&!items.includes(k))items[i]=k
  }
  b.home=a.home?{level,items}:{level:1,items:[0,2,-1,-1]}
  return b
 }
 function authLabels(){
  set('guestHeading',text('손님 수첩','Guest book','Наши гости'))
  set('gateTitle',t('title'));set('legacyPrompt',t('v4Migrate'))
  document.querySelectorAll('.foldHelp summary').forEach(n=>n.textContent=text('도움말','Help','Подсказка'))
  set('joinTab',t('onlineSignup'));set('loginTab',t('onlineLogin'))
  $('joinTab').setAttribute('aria-pressed',String(signup))
  $('loginTab').setAttribute('aria-pressed',String(!signup))
  $('gateMail').placeholder=t('onlineEmail')
  $('gatePass').placeholder=t('onlinePassword')
  $('gatePass').autocomplete=signup?'new-password':'current-password'
  set('authenticate',signup?text('가입하고 시작하기','Sign up and play','Создать аккаунт'):t('onlineLogin'))
  set('trial',text('저장 없이 체험하기','Try without saving','Играть без сохранения'))
  set('trialNote',text('체험은 종료하거나 새로고침하면 사라져요.','Trial progress resets on exit or reload.','При выходе или обновлении прогресс исчезнет.'))
  set('gateReset',t('onlineReset'));$('gateReset').hidden=signup
  set('gateBenefit',text('로그인 시 빵집·점수 자동 공개 · 비공개 백업','Sign in to publish bakery & score · Private backup','Вход публикует пекарню и счёт · Личная копия'))
  set('trialJoin',text('저장 안 됨 · 회원가입','Unsaved · Sign up','Без сохранения · Войти'))
  set('accountLink',t('onlineTab')||'Online')
  for(const id of ['gateHelp','settingsHelp'])set(id,text('홈 화면 추가','Add to Home','На экран домой'))
  $('gateLanguage').value=lang
 }
 async function authenticate(reset=false){
  const email=$('gateMail').value.trim(),pass=$('gatePass').value,join=signup
  if(!$('gateMail').reportValidity()||(!reset&&!$('gatePass').reportValidity()))return
  const controls=$('gateForm').querySelectorAll('button')
  controls.forEach(b=>b.disabled=true)
  set('gateMessage',t('onlineConnecting'))
  try{
   await socialConnect()
   if(!social.ready)throw Error('offline')
   if(active)return
   const A=social.sdk.A
   if(reset){await A.sendPasswordResetEmail(social.auth,email);set('gateMessage',t('onlineResetSent'));return}
   await (join?A.createUserWithEmailAndPassword:A.signInWithEmailAndPassword)(social.auth,email,pass)
  }catch(err){
   const msgs={'auth/email-already-in-use':['이미 가입한 이메일이에요. 로그인해 주세요.','Email already registered. Please sign in.','Адрес занят. Войдите.'],'auth/weak-password':['비밀번호는 6자 이상 입력하세요.','Use at least 6 characters.','Минимум 6 символов.'],'auth/invalid-credential':['이메일과 비밀번호를 확인하세요.','Check email and password.','Проверьте адрес и пароль.']}
   set('gateMessage',text(...(msgs[err.code]||['연결과 입력 내용을 확인 후 다시 시도하세요.','Check your connection and try again.','Проверьте соединение и повторите.'])))
  }finally{controls.forEach(b=>b.disabled=false)}
 }
 function session(user){
  if(guest)return
  if(!user){
   if(active)location.reload()
   return
  }
  enter(false)
 }
 function enter(trial){
  if(active)return
  if(trial){guest=true;s=fresh();offlineNotice=0;advance()}
  active=true
  $('gatePass').value='';$('gateMail').value=''
  $('frontDoor').hidden=true;main.hidden=false
  $('trialJoin').hidden=!guest;$('accountLink').hidden=guest
  document.body.classList.toggle('noSave',guest)
  applyLanguage();navigate('bakery')
  if(!guest&&guestAvailable()){
   const old=$('v4Migrate')
   $('legacyPrompt').hidden=false
   set('legacyPrompt',t('v4Migrate'))
   $('legacyPrompt').onclick=()=>{if(!old.disabled&&migrateGuest())$('legacyPrompt').hidden=true}
  }
  if(!s.tutorialSeen)openTutorial(0)
 }
 function exitTrial(){
  if(confirm(text('체험 기록을 지우고 가입 화면으로 이동할까요?','Discard trial progress and return to sign-up?','Сбросить прогресс и перейти к регистрации?')))location.reload()
 }
 function navigate(id,n=0){
  if(guest&&id==='social'){showPage();return exitTrial()}
  section=n;lastTab=''
  $('tab-'+id).click()
  scrollTo(0,0)
 }
 function choose(i){
   const [key,n]=groups[i][0].split(':')
   navigate(key,Number(n))
 }
 function panels(id){return [...$(id).children].filter(c=>c.classList.contains('shop'))}
 const shortNames={"빵집 업그레이드":"직원과 오븐","빵집 확장과 꾸미기":"확장 · 리모델링","제빵 기구 강화":"제빵 도구","매일의 작은 선물":"출석 · 미션","주간 베이킹 시즌":"주간 도전","동물 손님의 주문":"주문서","인테리어 스튜디오":"가구점","햄찌 친구 도감":"햄찌 해금","빵 수집 도감":"빵 숙련도","시그니처 빵 도감":"특별한 빵","랭킹 시스템":"순위","햄찌 월드 · 온라인 베타":"친구 · 대전","햄찌 글로벌 그룹":"기업","햄찌 부동산":"부동산","햄찌 증권거래소":"주식","사장님의 사치품":"사치품","사장님의 전시실":"전시실"}
 function choices(group){
  const names={
   'bakery:0':text('빵집 홈','Bakery home','Пекарня'),
   'bakery:1':text('친구와 오븐','Helpers & oven','Друзья и печь'),
   'attic:0':text('햇살 다락방','Sunny attic','Мансарда'),
   'daily:0':text('출석 선물 · 미션','Gifts & goals','Подарки и цели'),
   'daily:1':text('주간 · 수익','Week & income','Неделя и доход'),
   'social:1':text('친구와 순위','Friends & ranks','Друзья и рейтинг'),
   'collect:0':text('햄찌 친구들','Bakery friends','Друзья пекарни'),
   'collect:5':text('나의 옷장','My closet','Мой гардероб')
  }
  const opts=[]
  for(const route of group){
   const [key,n]=route.split(':')
   if(key==='social'&&(guest||n==='1'&&!social.user))continue
   const el=panels(key)[Number(n)-(key==='bakery'?1:0)]
   if(guest&&el?.classList.contains('v4-ad'))continue
   opts.push([key,n,names[route]||el?.querySelector('h2')?.textContent||key])
  }
  return opts
 }
 function showPage(){
  if(tab==='collect'&&panels(tab)[section]===$('guestBook'))bakerPath.guestBook()
  const list=panels(tab),base=tab==='bakery'?1:0
  list.forEach((x,i)=>x.classList.toggle('away',section!==i+base))
  if(tab==='bakery')$('bakery').classList.toggle('subpage',section!==0)
  if(tab==='social')$('socialWorld').classList.toggle('away',section!==1||!social.user)
  const i=groups.findIndex(g=>g.includes(tab+':'+section))
  document.body.classList.toggle('bakingPage',tab==='orders'&&section===1)
  const opts=choices(groups[i]||[]),box=$('pagePick')
  box.replaceChildren(...opts.map(([id,n,label])=>new Option(shortNames[label]||label,id+':'+n)))
  box.value=tab+':'+section
  const beads=$('beads')
  if(beads.children.length!==box.length){
   beads.replaceChildren(...Array.from(box.options,(_,i)=>{
    const dot=document.createElement('button')
    dot.onclick=()=>slide(i,Math.sign(i-box.selectedIndex))
    return dot
   }))
  }
  $('pager').setAttribute('aria-label',text('메뉴 이동','Pages','Страницы'))
  $('backDot').setAttribute('aria-label',text('이전 메뉴','Previous','Назад'))
  $('forwardDot').setAttribute('aria-label',text('다음 메뉴','Next','Далее'))
  Array.from(beads.children).forEach((b,j)=>{
   b.setAttribute('aria-label',(j+1)+' / '+box.length+' · '+box.options[j].text)
   b.setAttribute('aria-current',j===box.selectedIndex?'page':'false')
  })
  for(const [j,b] of [...$('dock').children].entries()){
   b.setAttribute('aria-pressed',String(i===j));b.lastChild.textContent=text(...labels[j])
  }
  lastTab=tab;lastLang=lang
 }
 function sync(){
  if(!mounted||!active)return
  if(!$('legacyPrompt').hidden&&!guestAvailable())$('legacyPrompt').hidden=true
  if(lastTab!==tab||lastLang!==lang){
   if(lastTab&&lastTab!==tab)section=tab==='orders'&&s.kitchenRecipe>=0?1:0
   if(lastLang!==lang)authLabels()
   showPage()
  }
  if(tab==='attic')drawRoom()
  cozyUI.draw(tab,section)
 }
 function page(n){
  section=n;showPage();scrollTo(0,0)
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function glide(panel,x){
  panel.style.translate=''
  if(!reduced.matches&&x)panel.animate([{translate:x+'px 0'},{translate:'0px 0'}],{duration:230,easing:'ease-out'})
 }
 function slide(index,dir){
  const box=$('pagePick')
  if(!dir||!box.length)return
  box.selectedIndex=(index+box.length)%box.length
  box.dispatchEvent(new Event('change'))
  glide($(tab),dir*Math.min(120,innerWidth*.3))
 }
 function drawRoom(){
  const a=s.home
  slot=Math.min(slot,a.level)
  const next=JSON.stringify([a,s.path.step,slot,s.skin,s.owned,lang,s.room,growth.level(s.skin),growth.wearing(s.skin)])
  if(next===roomKey)return
  roomKey=next
  const area=$('roomScene'),list=$('roomItems')
  area.replaceChildren();list.replaceChildren()
  const ham=regalia.portrait(s.skin);ham.className='resident';area.append(ham);bakerPath.room(area,ham)
  set('roomTitle',text('햇살 다락방','Sunny attic','Мансарда')+' · Lv. '+a.level)
  set('roomSpot',text('자리','Spot','Место')+' '+(slot+1)+' / '+(a.level+1))
  locations.slice(0,a.level+1).forEach(([x,y],i)=>{
   const b=node('button','roomSpot')
   b.style.left=x+'%';b.style.top=y+'%'
   b.setAttribute('aria-pressed',String(i===slot))
   b.setAttribute('aria-label',text('자리 ','Spot ','Место ')+(i+1))
   if(a.items[i]!==-1)b.append(itemArt('furniture',a.items[i]))
   else b.textContent='+'
   b.onclick=()=>{slot=i;drawRoom()};area.append(b)
  })
  for(const i of new Set([0,1,2,3,4,...s.owned])){
   if(!DECORS[i]||[7,8].includes(DECOR_META[i].cat))continue
   const b=node('button','roomChoice')
   b.append(itemArt('furniture',i),node('span','',name(DECORS[i])))
   b.setAttribute('aria-pressed',String(a.items[slot]===i))
   b.onclick=()=>act(()=>{
    const prev=a.items.indexOf(i)
    if(prev>=0)a.items[prev]=-1
    a.items[slot]=i;s.path.placed=true;coach.decorated();sound('tap')
   })
   list.append(b)
  }
  set('roomClear',text('치우기','Remove','Убрать'))
  set('roomShop',text('가구점','Shop','Магазин'))
  $('roomUp').disabled=a.level===3
  set('roomUp',a.level===3?text('확장 완료','Fully upgraded','Максимум'):text('집 확장','Expand','Расширить')+' · '+fmt(a.level*800)+' G')
 }
 function welcome(){
  const dialog=$('welcome'),picker=$('pickLanguage'),tips=$('installTips')
  function showTips(){
   picker.hidden=true;tips.hidden=false
   set('welcomeTitle',text('홈 화면에 추가','Add to Home Screen','На главный экран'))
   set('installIntro',text('휴대폰에서 앱처럼 바로 열 수 있어요.','Launch the bakery like an app.','Открывайте пекарню как приложение.'))
   set('iosSteps',text('Safari에서 열기 → 공유 → 홈 화면에 추가 → 추가','Open in Safari → Share → Add to Home Screen → Add','Safari → Поделиться → На экран «Домой» → Добавить'))
   set('iosHint',text('공유가 안 보이면 페이지 메뉴를 여세요. ‘웹 앱으로 열기’가 있으면 켜세요.','Look in the page menu for Share. Enable Open as Web App if shown.','Ищите «Поделиться» в меню страницы. Если доступно, включите «Открывать как веб-приложение».'))
   set('androidSteps',text('Chrome에서 열기 → ⋮ → 설치 및 바로가기 만들기 → 설치','Open in Chrome → ⋮ → Install and create shortcut → Install','Chrome → ⋮ → Установка и создание ярлыка → Установить'))
   set('androidHint',text('버전에 따라 ‘홈 화면에 추가’ 또는 ‘바로가기 만들기’를 선택하세요.','Depending on your version, choose Add to Home screen or Create shortcut.','В некоторых версиях выберите «Добавить на главный экран» или «Создать ярлык».'))
   set('welcomeDone',text('설치 없이 계속하기','Continue without installing','Продолжить без установки'))
   set('welcomeBack',text('언어 변경','Change language','Выбрать язык'))
   const android=/Android/i.test(navigator.userAgent)
   $('androidHelp').open=android
   $('appleHelp').open=!android
   if(!dialog.open&&$('tutorialModal').hidden&&$('celebrate').hidden)dialog.showModal()
   dialog.scrollTop=0
  }
  function choose(){
   tips.hidden=true;picker.hidden=false
   set('welcomeTitle','언어 선택 · Language · Язык')
   if(!dialog.open)dialog.showModal()
   picker.querySelector('button').focus()
  }
  for(const b of picker.querySelectorAll('button'))b.onclick=()=>{
   $('gateLanguage').value=b.lang
   $('gateLanguage').onchange()
   if(navigator.standalone||matchMedia('(display-mode: standalone)').matches)dialog.close()
   else showTips()
  }
  $('welcomeDone').onclick=()=>dialog.close()
  $('welcomeBack').onclick=choose
  $('gateHelp').onclick=$('settingsHelp').onclick=showTips
  let saved=false
  try{saved=Object.hasOwn(I18N,localStorage.getItem(LANG_KEY))}catch{}
  if(!saved)choose()
 }
 function init(){
  mounted=true
  cozyUI.init()
  for(const [i,ids] of [['orderHelp','orderFreshHint'],['speedBakeHelp']].entries()){
   const box=panels('orders')[i],info=node('details','foldHelp')
   info.append(node('summary',''))
   for(const id of ids)info.append(box.querySelector('[data-t="'+id+'"]'))
   if(i)info.append($('feverRule'),$('comboStats'))
   else info.append($('freshStats'))
   box.prepend(info)
  }
  $('workshop').querySelector('.workcontrols').prepend($('kitchenRest'))
  panels('daily').slice(-1)[0].append($('reset'))
  $('gateLanguage').innerHTML=$('language').innerHTML
  $('gateLanguage').onchange=()=>{$('language').value=$('gateLanguage').value;$('language').onchange();authLabels()}
  for(const [i,id] of ['loginTab','joinTab'].entries())$(id).onclick=()=>{signup=!!i;authLabels();set('gateMessage','')}
  $('gateForm').onsubmit=e=>{e.preventDefault();authenticate()}
  $('gateReset').onclick=()=>authenticate(true)
  $('trial').onclick=()=>enter(true)
  $('trialJoin').onclick=exitTrial
  $('accountLink').onclick=()=>navigate('social')
  $('roomClear').onclick=()=>act(()=>{s.home.items[slot]=-1})
  $('roomShop').onclick=()=>navigate('interior')
  $('roomUp').onclick=()=>act(()=>{
   const a=s.home,cost=a.level*800
   if(a.level>=3)return
   if(s.gold<cost){alert(text('골드가 부족해요.','Not enough gold.','Не хватает золота.'));return}
   if(!confirm($('roomUp').textContent+'?')||!spend(cost))return
   slot=++a.level;sound('reward')
  })
  for(const [i,k] of keys.entries()){
   const b=node('button','')
   b.append(artImage(window.v50Files['icons/'+k]),node('span','',text(...labels[i])))
   b.onclick=()=>choose(i);$('dock').append(b)
  }
  new ResizeObserver(()=>{
   const height=$('bottomBar').offsetHeight
   if(height)main.style.setProperty('--bar',height+'px')
  }).observe($('bottomBar'))
  $('pagePick').onchange=e=>{const [key,n]=e.target.value.split(':');navigate(key,Number(n))}
  function cycle(delta){
   const box=$('pagePick')
   slide(box.selectedIndex+delta,delta)
  }
  $('backDot').onclick=$('prevPage').onclick=()=>cycle(-1)
  $('forwardDot').onclick=$('nextPage').onclick=()=>cycle(1)
  let start=null
  function resetDrag(){
   if(start?.shift)glide(start.panel,start.shift)
   start=null
  }
  main.addEventListener('touchstart',e=>{
   resetDrag()
   if(e.touches.length!==1||e.target.closest('input,select,textarea,#roomItems,[role=dialog],#contestArena,#workshop,#dock'))return
   const p=e.touches[0]
   start={x:p.clientX,y:p.clientY,panel:$(tab)}
  },{passive:true,capture:true})
  main.addEventListener('touchcancel',resetDrag,{passive:true,capture:true})
  main.addEventListener('touchmove',e=>{
   if(!start)return
   if(e.touches.length!==1)return resetDrag()
   const dx=e.touches[0].clientX-start.x,dy=e.touches[0].clientY-start.y
   if(Math.abs(dy)>10&&Math.abs(dx)<=2*Math.abs(dy))return resetDrag()
   if(Math.abs(dx)>10&&!reduced.matches){
    start.shift=Math.max(-120,Math.min(120,dx*.65))
    start.panel.style.translate=start.shift+'px 0'
   }
  },{passive:true,capture:true})
  main.addEventListener('touchend',e=>{
   if(!start||!e.changedTouches[0])return
   const dx=e.changedTouches[0].clientX-start.x,dy=e.changedTouches[0].clientY-start.y
   if(Math.abs(dx)<=60||Math.abs(dx)<=2*Math.abs(dy))return resetDrag()
   if(e.cancelable)e.preventDefault()
   start.panel.style.translate='';start=null
   cycle(dx<0?1:-1)
  },{passive:false,capture:true})
  authLabels();welcome()
  window.addEventListener('pageshow',e=>{if(e.persisted&&guest)location.reload()})
 }
 return {init,navigate,session,sync,page,clean,ledger,get guest(){return guest},get active(){return active}}
})()
