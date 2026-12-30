// Keep private sync metadata inside the existing save payload, never in profiles.
const bakerySync=(()=>{
 let pending=null,last=0
 const valid=seq=>seq===social.seq&&!home.guest&&scopeUid&&scopeUid===social.user?.uid
 function revision(data){
  if(!data)return null
  const stamp=data.updatedAt
  return JSON.parse(data.payload).syncRev||(stamp?'legacy-'+stamp.seconds+'-'+stamp.nanoseconds:null)
 }
 function defaultName(uid){
  let n=0
  for(const c of uid)n=(31*n+c.charCodeAt(0))%999999
  return '플레이어 '+(n+1)
 }
 function display(hidden){
  $('socialShow').hidden=!hidden
  $('socialUnpublish').hidden=hidden
 }
 function run(mode='auto',proof=null){
  const seq=social.seq
  if(!valid(seq))return
  if(pending?.seq===seq){
   if(mode==='auto')return pending.promise
   return pending.promise.catch(()=>{}).then(()=>valid(seq)&&run(mode,proof))
  }
  const task={seq}
  pending=task
  task.promise=sync(seq,mode,proof).finally(()=>{if(pending===task)pending=null})
  return task.promise
 }
 async function sync(seq,mode,proof){
  const owner=s,checking=mode==='rankReward'
  const {F}=social.sdk,uid=scopeUid
  const profile=F.doc(social.db,'profiles',uid),backup=F.doc(social.db,'saves',uid)
  const input=$('socialNick'),draft=input.value,rename=mode==='rename'?draft.trim():''
  if(mode==='rename'&&(rename.length<2||rename.length>24))return socStatus(t('onlineNickInvalid'))
  if(mode==='restore'){
   const snap=await F.getDocFromServer(backup)
   if(!valid(seq)||owner!==s)return
   if(!snap.exists())return socStatus(t('onlineEmpty'))
   const next=normalize(JSON.parse(snap.data().payload))
   next.syncRev=revision(snap.data())
   if(!confirm(t('onlineOverwriteLocal')))return
   durableLocalSet(saveScope+'-before-cloud-restore',JSON.stringify(s))
   if(recoveryFlight)finishRecovery(recoveryFlight,'recClosed')
   durableLocalSet(saveScope,JSON.stringify(next))
   s=next;$('celebrate').hidden=true;offlineNotice=advance();if(!save())throw Error('restore save failed');applyLanguage()
   await sync(seq,'auto')
   if(valid(seq))socStatus(t('onlineRestoreOK'))
   return
  }
  if(mode==='force'&&!confirm(t('onlineOverwriteCloud')))return
  const rev=Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
  const result=await F.runTransaction(social.db,async tx=>{
   const cloud=await tx.get(backup),pub=await tx.get(profile)
   if(!valid(seq)||owner!==s)throw Error('session changed')
   const old=cloud.exists()?JSON.parse(cloud.data().payload):null
   const remote=pub.exists()?pub.data():null
   const hidden=mode==='hide'||(mode!=='show'&&!remote&&!!old?.bakeryHidden)
   const nick=rename||remote?.nick||old?.bakeryName||defaultName(uid)
   const version=cloud.exists()?revision(cloud.data()):null
   const conflict=mode!=='force'&&cloud.exists()&&(!version||version!==s.syncRev)
   // Keep the one-time claim inside the private cloud save. Never grant
   // from a cached rank or replace a newer device's progress to award it.
   if(proof?.tour&&conflict)throw Error('rank conflict')
   if(checking){
    if(proof?.owner!==s||proof.seq!==seq||proof.uid!==uid||social.auth?.currentUser?.uid!==uid||
       !remote||remote.nick!==proof.nick||proof.nick===defaultName(uid)||
       !Number.isSafeInteger(remote.score)||remote.score!==proof.score||!Number.isSafeInteger(proof.place)||proof.place<1)
     throw Error('rank changed')
    if(old?.rankTourDone===true||s.rankTourDone)return {claimed:true}
    if(conflict||!old)throw Error('rank conflict')
    if(s.gold>LIMIT-rankTour.reward)throw Error('gold limit')
    const payload=JSON.stringify({...s,gold:s.gold+rankTour.reward,earned:Math.min(LIMIT,s.earned+rankTour.reward),
      bakeryHidden:false,bakeryName:nick,rankTourDone:true,syncRev:rev})
    tx.set(backup,{payload,updatedAt:F.serverTimestamp()})
    return {claimed:false}
   }
   const meta={bakeryHidden:hidden,bakeryName:nick}
   if(old?.rankTourDone===true||s.rankTourDone)meta.rankTourDone=true
   if(!conflict||mode!=='auto'){
    const payload=JSON.stringify(conflict?{...old,...meta,syncRev:version||rev}:{...s,...meta,syncRev:rev})
    tx.set(backup,{payload,updatedAt:F.serverTimestamp()})
   }
   let next=remote
   if(hidden){
    if(remote)tx.delete(profile)
    next=null
   }else if(!conflict||mode==='show'||(rename&&remote)){
    next=conflict&&remote?{...remote,nick,nickKey:nick.toLowerCase()}:makePublicProfile(nick)
    if(!remote||Object.keys(next).some(k=>JSON.stringify(next[k])!==JSON.stringify(remote[k])))
     tx.set(profile,{...next,updatedAt:F.serverTimestamp()})
   }
   return {next,nick,conflict,rankTourDone:meta.rankTourDone}
  })
  if(!valid(seq)||owner!==s)return
  last=Date.now()
  if(checking){
   if(s!==proof.owner||social.auth?.currentUser?.uid!==uid)return
   s.rankTourDone=true
   if(!result.claimed){s.syncRev=rev;gold(rankTour.reward)}
   save()
   return result
  }
  if(result.rankTourDone)s.rankTourDone=true
  if(!result.conflict){s.syncRev=rev;save()}
  social.mine=result.next
  if(input.value===draft&&(mode==='rename'||!draft||draft===input.dataset.saved))input.value=result.nick
  input.dataset.saved=result.nick
  display(!result.next)
  set('syncNotice',result.conflict?socText('다른 백업이 있어 자동 갱신을 멈췄어요. 백업 불러오기 또는 이 기기로 덮어쓰기를 선택하세요.','Different cloud save. Restore it or replace it with this device.','Другая копия. Загрузите её или замените данными устройства.'):socText('백업 완료 · ','Backed up · ','Сохранено · ')+new Date(last).toLocaleTimeString())
  socialUI()
  if(mode!=='auto'){
   socStatus(mode==='hide'?t('onlineUnpublished'):mode==='force'?t('onlineBackupOK'):socText('저장했어요.','Saved.','Сохранено.'))
   if(mode!=='force'&&!proof?.tour)await socialRank()
  }
  return result
 }
 async function auto(){
  const seq=social.seq
  if(!valid(seq))return
  if(!navigator.onLine){
   set('syncNotice',socText('오프라인 · 연결되면 재시도해요.','Offline · retrying on reconnect','Нет сети · повторим при подключении'))
   return
  }
  try{await run()}catch(e){
   if(valid(seq))set('syncNotice',e.code==='permission-denied'
    ?socText('저장 또는 공개 권한이 거부됐어요. 기기 저장을 확인하고 다시 로그인하세요.','Save or profile access denied. Check local save and sign in again.','Нет доступа к копии или профилю. Проверьте локальное сохранение и войдите снова.')
    :socText('자동 동기화 실패 · 재시도 예정','Sync failed · will retry','Ошибка · повторим позже')+' '+(e.code||''))
  }
 }
 setInterval(()=>{if(!document.hidden&&Date.now()-last>=120000)auto()},15000)
 window.addEventListener('online',auto)
 document.addEventListener('visibilitychange',()=>{if(Date.now()-last>15000)auto()})
 return {run,auto,display,defaultName}
})()
