'use strict'
// Use the public network code from Inventory, not the AdSense publisher ID.
// Verify demand and consent before enabling. See docs/rewarded-ads.md.
const BAKERY_ADS=Object.freeze({
 enabled:false,
 privacyReady:false,
 network:'23418619154',
 units:Object.freeze({check:'hb_checkin',energy:'hb_energy',gift:'hb_gift'})
})
const bakeryRewardKinds={
 check:{field:'adCheck',id:'v4AdCheck',art:'shop/calendar'},
 energy:{field:'adEnergy',id:'v4AdEnergy',art:'v50/icons/coffee'},
 gift:{field:'adGift',id:'v4AdGift',art:'v50/icons/ribbon'}
}
const giftGold=100
let bakeryAdMessage='',adNoticeDate=''
function bakeryUnit(kind){
 if(location.origin!=='https://yeominlee.github.io'||!location.pathname.startsWith('/hamster-bakery/'))return ''
 const {enabled,privacyReady,network,units}=BAKERY_ADS
 if(!enabled||!privacyReady||!/^\d+$/.test(network)||!Object.hasOwn(units,kind))return ''
 return '/'+network+'/'+units[kind]
}
function bakeryAdReason(kind){
 if(!Object.hasOwn(bakeryRewardKinds,kind))return 'recUnavailable'
 if(!scopeUid||home.guest||scopeUid!==social.user?.uid||!storageOK||scopeLedger('ad-'+kind)===null)return 'adStorage'
 if(s.v4[bakeryRewardKinds[kind].field]===day()||!onceAvailable('ad-'+kind,day()))return 'v4AdUsed'
 if(kind==='check'&&(s.checkDate!==day()||!s.v4.lastCheckGold))return 'v4AdWait'
 if(kind==='energy'&&s.job)return 'v4AdBusy'
 if(kind==='energy'&&s.energy>=100)return 'adFull'
 if(kind!=='energy'&&s.gold>LIMIT-adAmount(kind))return 'recLimit'
 return ''
}
function adAmount(kind){return kind==='check'?s.v4.lastCheckGold:kind==='gift'?giftGold:0}
function adValue(kind){
 if(kind==='check'&&(s.checkDate!==day()||!s.v4.lastCheckGold))return t('adBase')
 return kind==='energy'?t('adToFull'):'+'+fmt(adAmount(kind))+' G'
}
function showAdNotice(key){
 bakeryAdMessage=key
 adNoticeDate=day()
}
function bonusOpen(){
 return tab==='daily'&&!$('adRewards').closest('.shop').classList.contains('away')&&!document.querySelector('main').hidden
}
function renderV4Ads(){
 const pending=recoveryFlight
 if(pending?.kind&&!pending.shown&&!bonusOpen()){
  finishRecovery(pending,'adSkipped')
  return
 }
 if(!bonusOpen())return
 const configured=Object.keys(bakeryRewardKinds).some(bakeryUnit)
 for(const [kind,{id}] of Object.entries(bakeryRewardKinds)){
  const reason=bakeryAdReason(kind),btn=$(id)
  const unit=bakeryUnit(kind)
  set(id+'Title',t(id))
  set(id+'Value',adValue(kind))
  set(id,reason?t(reason):!unit?t('adSoon'):t('adWatch'))
  btn.toggleAttribute('disabled',!!pending||!unit||!!reason||navigator.onLine===false)
  btn.closest('.rewardOffer').classList.toggle('claimed',reason==='v4AdUsed')
 }
 const msg=pending?'recLoading':!configured?'adNotReady':navigator.onLine===false?'adOffline':adNoticeDate===day()?bakeryAdMessage:''
 set('v4AdStatus',msg?t(msg):'')
 $('adStop').hidden=!pending?.kind||pending.shown
}
function initBakeryRewards(){
 for(const [kind,{id,art}] of Object.entries(bakeryRewardKinds)){
  const row=node('div','rewardOffer'),desc=node('div','')
  const label=node('strong',''),value=node('span','')
  label.id=id+'Title';value.id=id+'Value'
  desc.append(label,value)
  const btn=node('button','buy','')
  btn.id=id;btn.disabled=true;btn.setAttribute('aria-describedby',label.id+' '+value.id)
  btn.onclick=()=>confirmBakeryAd(kind)
  row.append(artImage('./assets/'+art+'.webp'),desc,btn)
  $('adRewards').append(row)
 }
 $('adStop').onclick=()=>{
  if(recoveryFlight?.kind&&!recoveryFlight.shown)finishRecovery(recoveryFlight,'adSkipped')
 }
 window.addEventListener('pagehide',()=>{
  if(recoveryFlight?.kind)finishRecovery(recoveryFlight,'adSkipped')
  $('adConsent')?.close()
 })
}
function confirmBakeryAd(kind){
 if(!bonusOpen()||recoveryFlight||!bakeryUnit(kind)||bakeryAdReason(kind)||document.querySelector('dialog[open]'))return
 const owner=s,when=day(),amount=adAmount(kind)
 const d=node('dialog','shopSheet rewardPrompt'),wrap=node('div','shopCard')
 d.id='adConsent'
 const head=node('h2','',t(bakeryRewardKinds[kind].id)+' · '+adValue(kind))
 head.id='adPromptTitle'
 d.setAttribute('aria-labelledby',head.id)
 const cancel=node('button','quiet',t('adLater')),yes=node('button','buy',t('adWatch'))
 cancel.onclick=()=>d.close()
 yes.onclick=()=>{
  if(!d.open)return
  d.close()
  if(owner===s&&when===day()&&amount===adAmount(kind))watchBakery(kind)
 }
 d.onclick=e=>{if(e.target===d)d.close()}
 d.onclose=()=>d.remove()
 wrap.append(head,node('p','',t('adTerms')),cancel,yes)
 d.append(wrap);document.body.append(d);d.showModal()
}
function validRewardFlight(f){
 if(f.state!==s)return false
 if(!f.kind)return f.offer.id===s.recovery.offer?.id&&!recoveryReason()
 if(f.uid!==scopeUid||f.unit!==bakeryUnit(f.kind)||f.date!==day()||f.amount!==adAmount(f.kind))return false
 const reason=bakeryAdReason(f.kind)
 // Energy can refill naturally while an opted-in ad is playing.
 return !reason||f.shown&&reason==='adFull'
}
function grantBakery(f){
 if(f!==recoveryFlight||f.granted||!f.shown||!validRewardFlight(f))return false
 if(!markOnce('ad-'+f.kind,f.date)){f.failure='adStorage';return false}
 f.granted=true
 s.v4[bakeryRewardKinds[f.kind].field]=f.date
 if(f.kind==='energy')s.energy=100
 else gold(f.amount)
 save()
 if(!storageOK)f.failure='adSaveFailed'
 render()
 return true
}
async function watchBakery(kind){
 const unit=bakeryUnit(kind)
 if(!unit||!bonusOpen()||recoveryFlight||navigator.onLine===false||bakeryAdReason(kind))return false
 const f={kind,unit,uid:scopeUid,date:day(),amount:adAmount(kind),state:s,granted:false,shown:false,listeners:[],g:null,slot:null,timer:null}
 recoveryFlight=f;showAdNotice('');render()
 try{
  const g=await loadRecoveryGpt()
  if(f!==recoveryFlight)return false
  if(!validRewardFlight(f)||!bonusOpen())throw Error('Offer expired')
  startRecoverySlot(f,g)
  return true
 }catch(_){finishRecovery(f,'recUnavailable');return false}
}
