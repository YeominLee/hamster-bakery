// Optional account lesson. Only the transition back to the sign-in screen
// crosses a reload. No credentials or player data are kept in this flag.
const rankTour=(()=>{
 const tr=(...a)=>a[li()]
 const reward=200
 const title=()=>tr('내 첫 랭킹','My first ranking','Мой первый рейтинг')
 const later=()=>tr('나중에','Later','Позже')
 const key=()=>KEY+'-rank-lesson'
 const prize=()=>'+'+reward+' G'
 const message=()=>tr('닉네임과 점수가 다른 회원에게 공개돼요.','Other players will see your nickname and score.','Другие игроки увидят ваше имя и очки.')
 let gate,dialog,owner,busy=false
 function button(cls,label,fn){
  const b=node('button',cls,label)
  b.type='button';b.onclick=fn
  return b
 }
 function link(){
  return button('rankLink',title()+' · '+prize(),()=>{
   $('menuDrawer').close()
   menuTour.pause()
   coach.stop()
   if(home.guest)invite()
   else begin()
  })
 }
 function clear(){
  if(dialog){dialog.close();dialog.remove()}
  dialog=owner=null;busy=false
 }
 function card(step,hint){
  if(!dialog){
   dialog=node('dialog','rankLesson')
   dialog.setAttribute('aria-labelledby','rankTitle')
   dialog.oncancel=e=>{e.preventDefault();if(!busy)clear()}
   document.body.append(dialog)
  }
  const h=node('h2','',title())
  h.id='rankTitle'
  const label=node('strong','rankPhase',step)
  const art=artImage('assets/v50/icons/gold-medal.webp')
  const error=node('small','rankError')
  error.setAttribute('role','alert')
  dialog.replaceChildren(art,h,label,node('p','',hint),error)
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  return dialog
 }
 function fail(text){
  const el=dialog?.querySelector('.rankError')
  if(el)el.textContent=text
 }
 function invite(){
  const d=card(tr('1/3 · 가입 또는 로그인','1/3 · Join or sign in','1/3 · Регистрация или вход'),
   tr('가입하면 바로 로그인돼요. 닉네임을 저장하고 순위를 확인하면 계정당 한 번 보상을 받아요. ',
      'Joining signs you in. Save a nickname and check your rank to earn a one-time ',
      'После регистрации вы войдёте в игру. Сохраните имя и проверьте место. Разовая награда ')+prize()+'. '+message())
  const go=mode=>{
   try{sessionStorage.setItem(key(),mode)}catch{return fail(tr('브라우저 저장을 허용한 뒤 다시 시도해 주세요.','Allow browser storage and try again.','Разрешите сохранение в браузере.'))}
   pocket.account()
   if(!pocket.enabled){
    sessionStorage.removeItem(key())
    fail(tr('이 기기에 먼저 저장해 주세요.','Save locally before continuing.','Сначала сохраните игру на устройстве.'))
   }
  }
  d.append(button('rankAction tourMark',t('onlineSignup'),()=>go('join')),
   button('rankAlt',t('onlineLogin'),()=>go('login')),button('rankSkip',later(),clear))
 }
 function gateTarget(){
  if(!gate)return
  const el=!$('gateMail').validity.valid?$('gateMail'):$('gatePass').value.length<6?$('gatePass'):$('authenticate')
  for(const id of ['gateMail','gatePass','authenticate'])$(id).classList.toggle('tourMark',$(id)===el)
 }
 function resume(){
  let mode
  try{mode=sessionStorage.getItem(key());sessionStorage.removeItem(key())}catch{return}
  if(!['join','login'].includes(mode)||home.active)return
  $(mode+'Tab').click()
  gate=node('aside','rankGate')
  gate.append(node('strong','',title()+' · 1/3 · '+prize()),button('rankSkip',later(),()=>{stopGate();if(!$('resumeBakery').hidden)$('resumeBakery').click()}))
  $('gateForm').prepend(gate)
  $('gateForm').classList.add('rankingGate')
  $('gateForm').addEventListener('input',gateTarget)
  gateTarget()
  requestAnimationFrame(()=>gate?.scrollIntoView({block:'start'}))
 }
 function stopGate(){
  if(!gate)return
  gate.remove();gate=null
  $('gateForm').classList.remove('rankingGate')
  $('gateForm').removeEventListener('input',gateTarget)
  for(const id of ['gateMail','gatePass','authenticate'])$(id).classList.remove('tourMark')
 }
 function signedIn(user){
  if(!gate||user.uid!==scopeUid||user.uid!==social.user?.uid)return
  stopGate()
  begin()
 }
 const valid=o=>o&&owner===o&&o.player===s&&o.seq===social.seq&&o.uid===scopeUid&&
  o.uid===social.user?.uid&&o.uid===social.auth?.currentUser?.uid&&!home.guest
 async function task(fn){
  const o=owner
  if(busy||!valid(o))return
  busy=true
  const actions=[...dialog.querySelectorAll('button,input')]
  actions.forEach(el=>el.disabled=true)
  fail(tr('확인 중…','Checking…','Проверяем…'))
  try{await fn(o)}catch(e){
   if(valid(o))fail(e.message==='rank conflict'?
    tr('다른 백업이 있어요. 친구 메뉴에서 백업을 확인한 뒤 다시 시작해 주세요.','Another save exists. Review your cloud backup in Friends and try again.','Есть другая копия. Проверьте её в разделе друзей.'):
    tr('등록을 확인하지 못했어요. 연결과 공개 설정을 확인하고 다시 시도해 주세요.','Could not verify your entry. Check your connection and visibility, then retry.','Проверьте сеть и видимость профиля и повторите попытку.'))
  }finally{
   if(owner===o){
    busy=false
    actions.forEach(el=>el.disabled=false)
    if(!valid(o))clear()
   }
  }
 }
 function begin(){
  if(!social.user||scopeUid!==social.user.uid||home.guest)return
  owner={player:s,seq:social.seq,uid:scopeUid}
  if(s.rankTourDone)return finish()
  const d=card(tr('2/3 · 닉네임 만들기','2/3 · Choose a nickname','2/3 · Придумайте имя'),message())
  const name=node('input','online-input')
  name.id='rankNickname';name.maxLength=24;name.autocomplete='off'
  name.placeholder=t('onlineNick');name.setAttribute('aria-label',name.placeholder)
  const existing=$('socialNick').dataset.saved
  if(existing&&existing!==bakerySync.defaultName(scopeUid)&&existing===social.mine?.nick)name.value=existing
  const saveName=button('rankAction',t('onlinePublish'),()=>task(async o=>{
   const nick=name.value.trim()
   if(nick.length<2||nick.length>24)return fail(t('onlineNickInvalid'))
   if(nick===bakerySync.defaultName(o.uid))return fail(tr('임시 이름 대신 나만의 닉네임을 지어 주세요.','Pick a name of your own.','Придумайте своё имя.'))
   $('socialNick').value=nick
   const result=await bakerySync.run('rename',{tour:true})
   if(!valid(o))return
   if(result?.nick!==nick)throw Error('not saved')
   if(s.rankTourDone)return finish()
   o.nick=nick
   if(result.next)verify()
   else show()
  }))
  name.oninput=()=>{
   const ready=name.value.trim().length>=2
   name.classList.toggle('tourMark',!ready);saveName.classList.toggle('tourMark',ready)
  }
  name.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)saveName.click()}
  name.oninput()
  d.append(name,saveName,button('rankSkip',later(),clear))
 }
 function show(){
  const d=card(owner.nick,tr('현재 랭킹에서 숨겨져 있어요. 공개할까요?','Your bakery is hidden. List it in the rankings?','Пекарня скрыта. Показать её в рейтинге?')+' '+message())
  d.append(button('rankAction tourMark',t('syncShow'),()=>task(async o=>{
   const result=await bakerySync.run('show',{tour:true})
   if(!valid(o))return
   if(result?.conflict||result?.next?.nick!==o.nick)throw Error('not published')
   verify()
  })),button('rankSkip',later(),clear))
 }
 function verify(){
  const d=card(tr('3/3 · 내 순위 확인','3/3 · Check my rank','3/3 · Проверка места'),
   owner.nick+' · '+tr('랭킹 등록 확인 보상 ','Verified entry reward ','За подтверждение места один раз ')+prize())
  d.append(button('rankAction tourMark',tr('랭킹에서 내 순위 확인','Check my ranking','Узнать своё место'),()=>task(async o=>{
   const proof=await socialRank(true)
   if(!valid(o))return
   if(!proof||proof.uid!==o.uid||proof.nick!==o.nick)throw Error('not ranked')
   const result=await bakerySync.run('rankReward',{...proof,owner:o.player})
   if(!valid(o)||!result)return
   if(!result.claimed)sound('reward')
   render();finish(result.claimed?null:proof)
  })),button('rankSkip',later(),clear))
 }
 function finish(proof){
  const d=card(proof?proof.nick+' · #'+fmt(proof.place)+' / '+fmt(proof.size):tr('수령 완료','Reward claimed','Награда получена'),
   proof?tr('랭킹 등록 확인! ','Rank verified! ','Место подтверждено! ')+prize():
   tr('이미 이 계정으로 보상을 받았어요.','This account already received the reward.','Награда уже получена.'))
  d.append(button('rankAction tourMark',tr('랭킹 보기','View rankings','К рейтингу'),()=>{
   clear();home.navigate('social',1)
   requestAnimationFrame(()=>$('socialMyRank').scrollIntoView({block:'center'}))
  }),button('rankSkip',tr('닫기','Close','Закрыть'),clear))
 }
 return {reward,link,resume,stopGate,signedIn,clear}
})()
