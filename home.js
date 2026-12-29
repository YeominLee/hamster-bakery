const home=(()=>{
 const text=(...words)=>words[li()]
 const main=document.querySelector('main')
 // Keep saved routes and section numbers stable. Some old panels now span several tabs.
 const groups=[
   ['bakery:0','bakery:1','bakery:2','bakery:3','bakery:4','contest:0','contest:1'],
   ['collect:0','collect:5','social:0','social:1'],
   ['attic:0','interior:0','empire:4','gallery:0'],
   ['collect:6','collect:4','collect:3','collect:1','collect:2','daily:0','daily:1','gallery:1','daily:2','daily:3']
 ]
 const keys=['shop','hamster','house','books']
 const labels=[['빵집','Bakery','Пекарня'],['햄찌','Bakers','Хомячки'],['내 방','My room','Комната'],['앨범','Album','Альбом']]
 const locations=[[15,68],[85,81],[25,93],[64,95]]
 const rooms=[
  ['햇살 다락방','Sunny attic','Мансарда'],
  ['장미 응접실','Rose lounge','Гостиная'],
  ['바다 테라스','Sea terrace','Терраса']
 ]
 // Floor anchors and scale are shared by the interactive room and saved prints.
 function furnishing(i,item,layout){
  const model=[15,25,35,45].includes(item)
  const width=[19,21,24,25][i]*(model?.85:1)
  const [x,y,w]=layout?.[i]||[...locations[i],100];return {x,y,width:width*w/100,model}
 }
 let guest=false,active=false,signup=false,slot=0,section=0,lastTab='',lastLang='',roomKey='',mounted=false
 let closePhoto,offerInstall=()=>{}
 const ledger=new Map()
 function clean(a,b){
  if(a.menuTour)b.menuTour=menuTour.clean(a.menuTour)
  if(a.rankTourDone===true)b.rankTourDone=true
  const level=int(a.home?.level,1,3)
  const items=Array(4).fill(-1)
  for(let i=0;i<=level;i++){
   const k=a.home?.items?.[i]
   if(Number.isInteger(k)&&DECORS[k]&&(k<5||b.owned.includes(k)||window.sundown.items(b).includes(k)||memories.gifts(b.orders).includes(k))&&!items.includes(k))items[i]=k
  }
  b.home=a.home?{level,items,layout:atticStudio.layout(a.home.layout),visit:b.unlockedSkins?.includes(a.home.visit)?a.home.visit:-1}:{level:1,items:[0,2,-1,-1]}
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
  set('gateReset',t('onlineReset'));$('gateReset').hidden=signup
  set('gateBenefit',text('로그인 시 빵집·점수 자동 공개 · 비공개 백업','Sign in to publish bakery & score · Private backup','Вход публикует пекарню и счёт · Личная копия'))
  set('accountLink',t('onlineTab')||'Online')
  for(const id of ['gateHelp','settingsHelp'])set(id,text('홈 화면 추가','Add to Home','На экран домой'))
  $('gateLanguage').value=lang;pocket.label(signup)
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
   if(join){await pocket.register(()=>A.createUserWithEmailAndPassword(social.auth,email,pass));window.hbGameMetric?.('signup')}
   else await A.signInWithEmailAndPassword(social.auth,email,pass)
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
 function enter(trial,restored){
  if(active)return
  if(trial){guest=true;s=restored||fresh();offlineNotice=0;advance()}
  ensureOrders();tastingMenu.welcome()
  active=true
  window.sundown.entered()
  $('gatePass').value='';$('gateMail').value=''
  $('frontDoor').hidden=true;main.hidden=false
  $('trialJoin').hidden=!guest;$('accountLink').hidden=guest
  document.body.classList.toggle('noSave',guest)
  applyLanguage();navigate('bakery');if(guest)save()
  window.sundown.resumeSession()
  if(!guest&&guestAvailable()){
   const old=$('v4Migrate')
   $('legacyPrompt').hidden=false
   set('legacyPrompt',t('v4Migrate'))
   $('legacyPrompt').onclick=()=>{if(!old.disabled&&migrateGuest())$('legacyPrompt').hidden=true}
  }
  window.hbGameMetric?.('entered')
  // The guide remains available on demand.
 }
 function exitTrial(){pocket.account()}
 function navigate(id,n=0){
  if(id==='orders'&&(!n||s.kitchenRecipe<0)){
   navigate('bakery')
   if(s.kitchenRecipe>=0&&s.kitchenStage<5&&!s.fest.batch.parcel)return navigate('orders',1)
   return counterHall.enter()
  }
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
 const shortNames={"빵집 업그레이드":"직원과 오븐","빵집 확장과 꾸미기":"확장 · 리모델링","제빵 기구 강화":"제빵 도구","매일의 작은 선물":"출석 · 미션","주간 베이킹 시즌":"주간 도전","인테리어 스튜디오":"가구점","햄찌 친구 도감":"햄찌 해금","빵 수집 도감":"빵 숙련도","시그니처 빵 도감":"특별한 빵","랭킹 시스템":"순위","햄찌 월드 · 온라인 베타":"친구 · 대전","햄찌 글로벌 그룹":"기업","햄찌 부동산":"부동산","햄찌 증권거래소":"주식","사장님의 사치품":"사치품","사장님의 전시실":"전시실"}
 function choices(group){
  const names={
   'collect:6':text('추억 앨범','Memories','Воспоминания'),
   'collect:2':text('특별한 빵','Signature bakes','Фирменная выпечка'),
   'bakery:0':text('빵집 홈','Bakery home','Пекарня'),
   'bakery:1':text('친구와 오븐','Helpers & oven','Друзья и печь'),
   'attic:0':text(...labels[2]),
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
 function categories(){
  return groups.map((group,i)=>({label:text(...labels[i]),icon:keys[i],
   items:choices(group).map(([id,n,title])=>({id,n:+n,label:shortNames[title]||title}))}))
 }
 function primary(){
  return groups.some(group=>group[0]===tab+':'+section)
 }
 function changeTab(delta){
  const i=groups.findIndex(g=>g.includes(tab+':'+section))
  choose((i+delta+groups.length)%groups.length)
  glide(pagePanel(),-delta*Math.min(100,innerWidth*.28))
 }
 function pagePanel(){
  return primary()&&tab==='bakery'?$('storefront'):$(tab)
 }
 function paintPager(){
  const tabs=primary(),box=$('pagePick'),beads=$('beads')
  const idx=tabs?groups.findIndex(g=>g[0]===tab+':'+section):box.selectedIndex
  const items=tabs?labels.map(a=>text(...a)):Array.from(box.options,a=>a.text)
  $('pager').classList.toggle('tabRail',tabs)
  $('pager').setAttribute('aria-label',tabs?text('좌우로 밀어 탭 이동','Swipe to change tabs','Смахните для смены вкладки'):text('메뉴 이동','Pages','Страницы'))
  $('backDot').ariaLabel=text('이전','Previous','Назад')
  $('forwardDot').ariaLabel=text('다음','Next','Далее')
  if(beads.children.length!==items.length){
   beads.replaceChildren(...items.map((_,j)=>{
    const dot=node('button','')
    dot.onclick=()=>primary()?choose(j):slide(j,Math.sign(j-box.selectedIndex))
    return dot
   }))
  }
  Array.from(beads.children).forEach((b,j)=>{
   b.setAttribute('aria-label',(j+1)+' / '+items.length+' · '+items[j])
   b.setAttribute('aria-current',j===idx?'page':'false')
  })
  cozyNav.title(box.selectedOptions[0]?.text||'')
 }
 function showPage(){
  closePhoto?.()
  if((statusKey==='wrongMix'||statusKey==='orderDone')&&tab!=='orders')msg('welcome')
  set('keepsakeTitle',text('추억 앨범','Memories','Воспоминания'))
  set('photoMode',text('사진 남기기','Take photo','Фото'))
  $('photoMode').ariaLabel=text('사진 남기기 · 탭해서 돌아오기','Save portrait · Tap to return','Сделать фото · Коснитесь для выхода')
  if(tab==='collect'&&section===6)drawAlbum()
  if(tab==='collect'&&panels(tab)[section]===$('guestBook'))bakerPath.guestBook()
  const list=panels(tab),base=tab==='bakery'?1:0
  list.forEach((x,i)=>x.classList.toggle('away',section!==i+base))
  if(tab==='bakery')$('bakery').classList.toggle('subpage',section!==0)
  if(tab==='social')$('socialWorld').classList.toggle('away',section!==1||!social.user)
  const i=tab==='orders'?0:groups.findIndex(g=>g.includes(tab+':'+section))
  document.body.classList.toggle('bakingPage',tab==='orders'&&section===1)
  document.body.classList.toggle('cozyVisit',i>0)
  const language=$('language')
  if(i>0)$('saveStatus').after(language)
  else if(language.parentElement===document.querySelector('main'))$('tutorialOpen').before(language)
  const opts=tab==='orders'?[['orders',section,text('빵 만들기','Bake','Выпечка')]]:choices(groups[i]||[]),box=$('pagePick')
  box.replaceChildren(...opts.map(([id,n,label])=>new Option(shortNames[label]||label,id+':'+n)))
  box.value=tab+':'+section
  paintPager()
  for(const [j,b] of [...$('dock').children].entries()){
   b.setAttribute('aria-pressed',String(i===j));b.lastChild.textContent=text(...labels[j])
  }
  lastTab=tab;lastLang=lang
  // Navigation returns to the page top. A timed round must reopen at the worktop.
  if(tab==='contest'&&section===0&&s.empire.contest)requestAnimationFrame(()=>{
   if(tab==='contest'&&section===0&&s.empire.contest)$('contestArena').scrollIntoView({block:'start',behavior:'instant'})
  })
  menuTour.navigated()
 }
 let viewOwner
 function sync(){
  counterHall.releaseStale()
  tori.syncReader()
  if(!mounted||!active)return
  if(viewOwner!==s){
   viewOwner=s
   delete $('guestAlbum').dataset.marker
   if(tab==='collect')lastTab=''
  }
  const digits=String(fmt(Math.floor(s.gold)).length)
  if($('gold').style.getPropertyValue('--digits')!==digits)$('gold').style.setProperty('--digits',digits)
  if(!$('legacyPrompt').hidden&&!guestAvailable())$('legacyPrompt').hidden=true
  if(lastTab!==tab||lastLang!==lang){
   if(lastTab&&lastTab!==tab)section=tab==='orders'&&s.kitchenRecipe>=0?1:0
   if(lastLang!==lang){
    authLabels()
    if(guest)set('saveStatus',$('trialNote').textContent)
   }
   showPage()
  }
  if(tab==='attic'){drawRoom();memories.light($('roomScene'))}
  document.body.classList.toggle('cozyWelcome',statusKey==='welcome')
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
 // Saved photos include one item entry per unlocked spot, even the empty ones.
 // Reconstruct their original room without adding a field to old saves.
 function drawAlbum(){
  memories.album()
  const prints=$('pages').querySelectorAll('.openPrint')
  s.memories.photos.filter(p=>p.layout).forEach((p,i)=>{
   const b=prints[i],level=String(p.layout.length-1)
   b.querySelector('.roomPrint').dataset.room=level
   b.addEventListener('click',()=>{
    const full=document.querySelector('.printViewer[open] .roomPrint')
    if(full)full.dataset.room=level
   })
  })
 }
 function roomActions(level){
  const bar=$('routineBar')
  if(s.skin!==0){
   const pick=node('button','quiet',name(FRIENDS[0]))
   pick.onclick=()=>friendAlbum.inspect({id:0})
   bar.append(pick)
   return
  }
  for(const b of bar.querySelectorAll('[data-action]')){
   const id=b.dataset.action
   b.prepend(artImage(window.v50Files['icons/'+({bed:'moon',sofa:'sofa',tea:'coffee'})[id]]))
   if(level>1&&!b.disabled&&!s.memories.scenes[id]&&id!=='bed'){
    b.classList.add('untried')
    b.addEventListener('click',()=>b.classList.remove('untried'),{once:true})
   }
  }
 }
 const shortGifts={15:['정원','Garden','Сад'],35:['레이스','Lace','Роза'],25:['신사곰','Dapper','Фрак'],45:['전구','Lamp','Лампа']}
 function drawRoom(){
  const a=s.home
  slot=Math.min(slot,a.level)
  const next=JSON.stringify([a,memories.roomCost(),memories.gifts(s.orders),window.sundown.items(s),s.sunset?.pin,s.memories.tori,s.memories.visits,s.path.step,slot,s.skin,s.owned,lang,s.room,growth.level(s.skin),growth.wearing(s.skin)])
  if(next===roomKey)return
  roomKey=next
  const area=$('roomScene'),list=$('roomItems')
  area.replaceChildren();list.replaceChildren()
  area.dataset.room=String(a.level)
  delete area.dataset.activity
  const ham=regalia.portrait(s.skin);ham.className='resident';area.append(ham);bakerPath.room(area,ham)
  set('roomTitle',text(...rooms[a.level-1]))
  set('roomSpot','Lv.'+a.level+' · '+text('자리','Spot','Место')+' '+(slot+1)+'/'+(a.level+1))
  locations.slice(0,a.level+1).forEach((_,i)=>{
   const {x,y,width,model}=furnishing(i,a.items[i],a.layout)
   const b=node('button','roomSpot'+(model?' miniature':''))
   b.style.width=width+'%'
   b.style.left=x+'%';b.style.top=y+'%'
   b.setAttribute('aria-pressed',String(i===slot))
   const item=a.items[i]===-1?text('비어 있음','Empty','Свободно'):name(DECORS[a.items[i]])
   b.setAttribute('aria-label',text('자리 ','Spot ','Место ')+(i+1)+' · '+item)
   if(a.items[i]!==-1)b.append(itemArt('furniture',a.items[i]))
   atticStudio.drag(b,i,x,y,()=>{slot=i});b.onclick=()=>{slot=i;drawRoom()};area.append(b)
  })
  for(const i of new Set([0,1,2,3,4,...window.sundown.items(s),...memories.gifts(s.orders),...s.owned])){
   if(!DECORS[i]||[7,8].includes(DECOR_META[i].cat))continue
   const b=node('button','roomChoice')
   const full=name(DECORS[i]),short=shortGifts[i]
   b.append(itemArt('furniture',i),node('span','',short?text(...short):full))
   if(short)b.setAttribute('aria-label',text(...short)+' · '+full)
   const sunsetGift=window.sundown.items(s).indexOf(i)
   const gift=sunsetGift>=0?10+sunsetGift:memories.gifts(s.orders).indexOf(i)
   if(gift>=0){
    b.classList.add('roomGift')
    b.style.order=String(-1-gift)
    b.title=sunsetGift>=0?text('여섯 시 선물','Evening gift','Вечерний подарок'):text('주문 선물','Order gift','Подарок')+' · '+name(DECORS[i])
   }
   b.setAttribute('aria-pressed',String(a.items[slot]===i))
   b.onclick=()=>act(()=>{
    const prev=a.items.indexOf(i)
    if(prev>=0)a.items[prev]=-1
    a.items[slot]=i;s.path.placed=true;coach.decorated();sound('tap')
   })
   list.append(b)
  }
  memories.room(area);roomActions(a.level);atticStudio.tools(area,slot);tori.room(area);sundown.wall(area,drawRoom)
  set('roomClear',text('치우기','Remove','Убрать'))
  set('roomShop',text('가구점','Shop','Магазин'))
  const up=$('roomUp')
  up.disabled=a.level===rooms.length
  if(up.disabled)set('roomUp',text('확장 완료','Fully upgraded','Максимум'))
  else up.replaceChildren(node('small','',text(...rooms[a.level])),node('span','',text('확장','Expand','Расширить')+' · '+fmt(memories.roomCost())+' G'))
 }
 function welcome(){
  const dialog=$('welcome'),picker=$('pickLanguage'),tips=$('installTips')
  const ua=navigator.userAgent,android=/Android/i.test(ua)
  const apple=/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/i.test(ua)&&navigator.maxTouchPoints>1)
  const key=KEY+'-install-popup-v1',offer=$('installOffer')
  let installed=!!navigator.standalone||matchMedia('(display-mode: standalone)').matches,seen=false
  try{seen=localStorage.getItem(key)==='1'}catch{}
  function dismiss(){
   seen=true;offer.close()
   try{localStorage.setItem(key,'1')}catch{}
  }
  const supported=()=>!!installPrompt||typeof navigator.install==='function'
  let busy=false
  function refresh(){
   const ready=supported()&&!installed&&!busy
   $('gateHelp').hidden=$('settingsHelp').hidden=installed
   $('offerInstall').hidden=$('installNow').hidden=$('v4Install').hidden=!ready
   set('offerTitle',text('홈 화면에 추가','Add to Home Screen','На главный экран'))
   if(!offer.dataset.failed)set('offerHint',ready?text('보리의 빵집을 홈 화면에 추가할까요?','Add the bakery to your home screen?','Добавить пекарню на главный экран?'):
    text('이 기기에서는 브라우저에서 직접 추가해야 해요.','This device requires you to add the app manually in your browser.','На этом устройстве приложение нужно добавить вручную в браузере.'))
   if(!apple&&!android)set('installIntro',text('브라우저 메뉴에서 앱 설치를 선택하세요.','Choose Install app in the browser menu.','Выберите установку приложения в меню браузера.'))
   set('offerLater',text('나중에','Maybe later','Позже'))
   for(const id of ['offerInstall','installNow'])set(id,text('추가하기','Add','Добавить'))
   if(!$('celebrate').hidden)offerInstall()
  }
  offerInstall=()=>{
   const b=$('keepBakery')
   b.hidden=installed||seen||!supported()||s.orders<1||b.closest('.breadReceipt')&&guest&&s.orders===1||!$('lesson').hidden
   b.textContent=b.closest('.breadReceipt')&&matchMedia('(max-height:740px)').matches
    ?text('홈 화면에 추가','Add to Home Screen','На главный экран')
    :text('홈 화면에 보리 데려가기','Add Barley to Home Screen','Добавить Колоска на главный экран')
  }
  $('keepBakery').onclick=()=>{
   $('celebrate').hidden=true
   $('offerInstall').click()
  }
  $('celebrateClose').addEventListener('click',()=>{if(!$('keepBakery').hidden)dismiss()})
  offer.oncancel=dismiss
  $('offerLater').onclick=dismiss
  $('gateForm').classList.add('compactGate')
  $('gateLanguage').addEventListener('change',refresh)
  window.addEventListener('bakery-install-change',refresh)
  window.addEventListener('appinstalled',()=>{installed=true;dismiss();refresh();dialog.close()})
  $('offerInstall').onclick=$('installNow').onclick=$('v4Install').onclick=async()=>{
   if(busy||installed||!supported())return
   busy=true
   const pending=installPrompt
   installPrompt=null
   dialog.close();dismiss();refresh()
   try{
    if(typeof navigator.install==='function')await navigator.install()
    else await pending.prompt()
   }catch(e){
    if(e.name!=='AbortError'&&e.name!=='NotAllowedError'&&!installed){
     offer.dataset.failed='1';set('offerHint',text('설치 창을 열 수 없어요. 잠시 후 다시 시도해 주세요.','Could not open the installer. Try again later.','Не удалось открыть окно установки. Попробуйте позже.'))
     offer.showModal()
    }
   }finally{busy=false;refresh()}
  }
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
   refresh()
   $('androidHelp').open=android
   $('appleHelp').open=apple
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
  $('welcomeDone').onclick=()=>{dismiss();dialog.close()}
  $('welcomeBack').onclick=choose
  $('gateHelp').onclick=$('settingsHelp').onclick=showTips
  let saved=false
  try{saved=Object.hasOwn(I18N,localStorage.getItem(LANG_KEY))}catch{}
  if(!saved&&!bakeryArrival.linkedLang){
   const preferred=(navigator.language||'en').split('-')[0].toLowerCase()
   lang=['ko','en','ru'].includes(preferred)?preferred:'en'
   authLabels()
  }
  $('gateForm').prepend($('trial'),$('trialNote'))
  refresh()
 }
 function init(){
  mounted=true
  cozyUI.init()
  cozyNav.init()
  closePhoto=memories.init()
  const roomIdentity=node('div','roomIdentity')
  $('roomTitle').before(roomIdentity)
  roomIdentity.append($('roomTitle'),$('roomSpot'))
  roomIdentity.after($('roomUp'))
  $('roomTitle').setAttribute('aria-live','polite')
  $('orderList').after($('friendTrack'))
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
  for(const [i,id] of ['loginTab','joinTab'].entries())$(id).onclick=()=>{signup=!!i;$('gateForm').classList.remove('compactGate');authLabels();set('gateMessage','')}
  $('gateForm').onsubmit=e=>{e.preventDefault();authenticate()}
  $('gateReset').onclick=()=>authenticate(true)
  function localGame(resume){
   if(active||pocket.pending)return
   const data=pocket.start(resume)
   if(data){
    rankTour.stopGate()
    enter(true,data.value)
    if(s.music||s.sound)activateAudio()
   }
  }
  $('trial').onclick=()=>localGame(false)
  $('resumeBakery').onclick=()=>localGame(true)
  $('trialJoin').onclick=exitTrial
  $('accountLink').onclick=()=>navigate('social')
  $('nextCustomer').onclick=()=>navigate('bakery')
  $('roomClear').onclick=()=>act(()=>{s.home.items[slot]=-1})
  $('roomShop').onclick=()=>navigate('interior')
  $('roomUp').onclick=()=>act(()=>{
   const a=s.home,cost=memories.roomCost()
   if(a.level>=rooms.length)return
   if(s.gold<cost){alert(text('골드가 부족해요.','Not enough gold.','Не хватает золота.'));return}
   const room=text(...rooms[a.level]),price=fmt(cost)+' G'
   const scene=a.level===1?text('보리의 소파','Barley’s sofa','Диван Колоска'):text('보리의 티타임','Tea with Barley','Чай с Колоском')
   const offer=text(room+' 확장에 '+price+'를 쓸까요?','Open the '+room+' for '+price+'?','Открыть «'+room+'» за '+price+'?')
   if(!confirm(offer+'\n'+text('가구 자리 +1','+1 furniture spot','+1 место для мебели')+' · '+scene)||!spend(cost))return
   slot=++a.level;sound('reward')
  })
  for(const [i,k] of keys.entries()){
   const b=node('button','')
   b.append(artImage(window.v50Files['icons/'+k]),node('span','',text(...labels[i])))
   b.onclick=()=>choose(i);$('dock').append(b)
  }
  let barFrame=0
  new ResizeObserver(()=>{
   if(barFrame)return
   barFrame=requestAnimationFrame(()=>{
    barFrame=0
    const height=$('bottomBar').offsetHeight
    const root=document.documentElement
    if(height&&root.style.getPropertyValue('--bar')!==height+'px')root.style.setProperty('--bar',height+'px')
   })
  }).observe($('bottomBar'))
  $('pagePick').onchange=e=>{const [key,n]=e.target.value.split(':');navigate(key,Number(n))}
  function cycle(delta){
   if(primary())return changeTab(delta)
   const box=$('pagePick')
   slide(box.selectedIndex+delta,delta)
  }
  $('backDot').onclick=$('prevPage').onclick=()=>cycle(-1)
  $('forwardDot').onclick=$('nextPage').onclick=()=>cycle(1)
  cozyNav.bind(main,()=>({
    panel:pagePanel(),route:tab+':'+section,primary:primary(),
    go:direction=>cycle(direction)
  }))
  authLabels();welcome();if(pocket.returning()){$('joinTab').click();window.sundown.showGate()}
  rankTour.resume()
  if($('gateForm').classList.contains('rankingGate'))window.sundown.showGate()
  window.addEventListener('pageshow',e=>{if(e.persisted&&guest)location.reload()})
 }
 return {categories,paintPager,offerInstall:()=>offerInstall(),locations,furnishing,init,navigate,session,sync,page,clean,ledger,get guest(){return guest},get active(){return active}}
})()
