import {explain,ovenTip} from './first-tray.js'
import {localize,translate as L} from './story.js'
import {bakers} from './catalog.js'
import {ids,tr as t,raw,picture,mix,sweet,artMix,craft,skill,helpType,helpText,jury,signature,doughBowl,icing,baker,name} from './season.js'
import {drawMix,beginStroke,advance,clamp,moldArt,stroke} from './bench.js'
import {nights,diners,evening,title,who,faces as chars,smiles as replies,voices as voice,dialogue,post,wishes,review,reaction,score,options,promise} from './evenings.js'
import {fresh,batch,valid,quality,recipes,bake,piece} from './mechanics.js'
import {art,artSrc,icon,clock,bread,shade,shadeAll,dust,crumbs,chips} from './art.js'
import {play,unlock,sound,crumb,soundtrack} from './audio.js'

const $=(q,root=document)=>root.querySelector(q)
const $$=(q,root=document)=>[...root.querySelectorAll(q)]
const game=$('#game'),view=$('#screen'),hud=$('#hud'),modal=$('#book')
const shop=window.parent!==window?parent.sundown.attach(window):null
const lastNight=nights.length-1
const giftArt=j=>j<10?'gift'+j:'../../assets/v50/furniture/'+[11,15,12,23][j-10]
const key='hb.together.studio'
const backLabel=()=>L('빵집|Shop|Домой')
const homeButton=()=>go('daylight',icon('back')+backLabel(),'daylight')
function reward(m){
 if(!shop||practice)return ''
 const r=shop.receipt(m.day)
 if(!r)return ''
 if(m.repeated)return '<div class="wages">'+L('다시 구운 저녁 · 첫 보상 수령 완료|Replay · already rewarded|Повтор · награда уже получена')+'</div>'
 return '<div class="wages"><strong>+'+r.gold+' G</strong> · '+L('빵집|Shop|Пекарня')+' +'+r.xp+' XP · '+L('평판|Rep|Реп.')+' +'+r.rep+
  (r.hearts?' · ♥ +'+r.hearts:'')+(r.bonus?' · '+L('재고|Stock|Запас')+' +1':'')+'</div>'
}
let s=fresh(),lang=navigator.language.slice(0,2),audio=true,started=false,hasSave=false,storageOK=true
try{
 const data=shop?{game:shop.story,lang:shop.lang,audio:shop.sound}:JSON.parse(localStorage.getItem(key))
 if(data){
  if(valid(data.game)){
   s=data.game;hasSave=true
   // An old finale already paid out. Start the next chapter without replaying it.
   if(s.finished&&s.album.length===30)s={...s,day:30,scene:'order',b:batch(0),asked:false,finished:false,choice:null}
  }
  if(data.lang)lang=data.lang
  audio=data.audio!==false
 }
}catch{storageOK=false}
if(!['ko','en','ru'].includes(lang))lang='en'
if(shop){
 started=true
 soundtrack(shop.music)
 if(s.scene==='order'&&!s.asked)s.pal=shop.skin
}
localize(lang)
sound(audio)
function save(){
 if(!storageOK||practice)return
 try{
  if(shop){
   if(!shop.store(s))throw Error('local save unavailable')
   return
  }
  localStorage.setItem(key,JSON.stringify({lang,audio,game:(started||hasSave)?s:null}))
  if(started)hasSave=true
 }catch{storageOK=false;notice(t('noSave'))}
}
let selection=-1,mode='',toastId,frame=0,hold=0,action=null,tick=0,lastScene='',epoch=0,hot=false
let preview=null,photo=0
const nextChars=['smile','post','yay',...chars.slice(4),'yay']
// Test drives keep their own in-memory story. Only a competition record can leave it.
let practice=null,trialPal=null,championship=false,focus=0,labels=false
let cup={best:0,known:[]}
try{
 const row=shop?shop.cup:JSON.parse(localStorage.getItem(key+'-cup'))
 if(row&&Number.isInteger(row.best)&&Array.isArray(row.known))cup=row
 labels=shop?shop.labels:localStorage.getItem(key+'-labels')==='1'
}catch{}
function startPractice(i,contest=false){
 if(!practice)practice={game:s,started}
 championship=contest
 const partner=trialPal??s.pal
 if(modal.open)modal.close()
 s=fresh();s.day=i;s.pal=partner;started=true;unlock()
 trialPal=null;change('order')
}
function exitPractice(){
 if(!practice)return
 closeBook()
 s=practice.game;started=practice.started;practice=null;championship=false
 render()
}
function hall(){
 trialPal=trialPal??s.pal
 const evenings=nights.map((_,i)=>{
  const chapter=i%3===0?'<h3 class="storyChapter">'+String(i/3+1).padStart(2,'0')+' · '+title(i)+'</h3>':''
  return chapter+go('try'+i,'<small>'+(i+1)+'</small>'+art(chars[i])+'<span>'+who(i)+'</span>','mini')
 }).join('')
 showDialog(t('hall'),go('competition',art('gift1')+'<span>'+t('cup')+'<strong>'+t('best')+' '+cup.best+' / 100</strong></span>'+icon('arrow'),'entry')+
 go('tryPal',art(portrait(trialPal))+'<span>'+t('helper')+'<strong>'+baker(trialPal)+'</strong></span>'+icon('arrow'),'entry')+
 '<p>'+t('trialInfo')+'</p><div class="days">'+evenings+'</div>'+(practice?go('exit',t('home'),'primary'):''))
}
function competition(){
 showDialog(t('cup'),'<p>'+t('theme')+'</p><p>'+t('rules')+'</p>'+btn('joinCup','joinCup')+go('hall',t('trial'),'link'))
}
function verdict(){
 const m=s.album[n()]
 const criteria=['crust','finishScore','contrast','variety']
 return '<div class="scene">'+showArt('yay')+'</div><section class="results sheet">'+
 '<h2>'+t('report')+' · '+m.jury.score+' / 100</h2>'+bites(m)+
 '<div class="marks">'+criteria.map((k,i)=>'<span>'+t(k)+' <b>'+m.jury.parts[i]+'/'+[40,30,15,15][i]+'</b></span>').join('')+'</div>'+
 '<p>'+t('best')+' '+cup.best+' / 100</p>'+btn('joinCup','againCup','rotate')+go('exit',t('home'),'link')+'</section>'
}
function portrait(i=s.pal){return i?'pal'+i:'baker'}
function partners(trial=false){
 showDialog(t('helper'),'<p>'+t('special')+'</p><div class="partners">'+bakers.map((a,i)=>go((trial?'guestPal':'pal')+i,art(i?'pal'+i:'baker')+'<span>'+baker(i)+'</span><small>'+name(a[1])+' · '+t('r'+skill[i])+'</small><small>'+helpText(i)+'</small>','mini','aria-pressed="' +((trial?trialPal:s.pal)===i)+'"')).join('')+'</div>')
}
function library(){
 showDialog(t('all'),'<div class="recipes">'+recipes.map((r,i)=>go('recipe'+i,art(r)+'<span>'+(skill[s.pal]===i?'★ ':'')+t('r'+i)+'</span>','mini')).join('')+'</div>'+go('bakers',t('helper')+' · '+baker(s.pal),'link'))
}
function gifts(){
 return s.album.flatMap((m,i)=>m&&i%3===2?[i]:[])
}
function gallery(){
 const list=gifts().map(i=>go('read'+i,art(giftArt(Math.floor(i/3)))+'<span>'+title(i)+'</span>','mini')).join('')
 showDialog(t('cupboard')+' · '+gifts().length+'/'+nights.length/3,'<p>'+t('shelfHint')+'</p><div class="partners">'+list+'</div>'+go('album',t('menu'),'link'))
}
function windowGifts(){
 return '<div class="trinkets">'+gifts().slice(-4).map(i=>go('read'+i,art(giftArt(Math.floor(i/3))),'','aria-label="'+title(i)+'"')).join('')+'</div>'
}
function ticket(){
 if(championship)return t('theme')
 return '<b>'+mix(nights[n()][2])+'</b><br>'+wishes(n(),0)+'<br>'+wishes(n(),1)
}
function flavor(){
 const memory=shop&&!practice&&shop.daytime(diners(n())[0])
 const line=memory?.choice?'<aside class="dayEcho">'+L('내가 했던 말|My words|Мои слова')+' · “'+memory.choice+'”</aside>':''
 return '<div class="ticket">'+ticket()+line+'</div>'
}
function tag(){
 const oven=shop&&!practice&&shop.oven>1?' · '+L('오븐|Oven|Печь')+' +'+Number((100*(b().ovenMargin||0)).toFixed(1))+'%':''
 return '<div class="pin">'+reminder()+'<b>'+(skill[s.pal]===b().recipe?'★ ':'')+t('r'+b().recipe)+oven+'</b></div>'
}
const familiar=()=>shop&&!practice&&s.album.some(m=>m&&m.b.recipe===b().recipe)
function prep(){
 const bowl=doughBowl(b().recipe)
 return '<div class="studio">'+chef(t(bowl?'whisk':'mixHint'))+tag()+
 '<div class="board mixing">'+go('mix','<img hidden alt="" src="art/'+(bowl?'batter':'dough')+'.webp"><canvas width="720" height="720"></canvas><span class="smallTag"></span>','roller')+
 '<div class="work"><i></i></div></div><div class="blends">'+artMix.map((r,i)=>go('base'+i,art(r)+'<span>'+mix(i)+'</span>','base','aria-pressed="'+(i===b().mix)+'"')).join('')+'</div>'+
 '<div class="prepFoot">'+go('change',icon('back')+t('change'),'onWood')+(familiar()&&b().work<1?go('foldFast',L('익숙한 반죽 · 바로 성형|Familiar dough · shape now|Сразу к формовке')+icon('arrow'),'primary'):btn('kneaded','decide'))+'</div></div>'
}
function mixing(x,y,pressure){
 const done=b().work>=1,canvas=$('.roller canvas')
 drawMix(canvas,b(),x,y,pressure)
 $('.roller .smallTag').textContent=done?'✓ '+mix(b().mix):t(doughBowl(b().recipe)?'stir':'mixMore')+' · '+Math.floor(100*b().work)+'%'
 $('.work i').style.width=(100*b().work)+'%'
 const next=$('.prepFoot .primary')
 if(done&&next.dataset.go==='foldFast')next.outerHTML=btn('kneaded','decide')
 else if(next.dataset.go==='kneaded')next.disabled=!done
}
function addWork(delta,u,v,pressure){
 const before=b().work
 b().work=clamp(before+delta*(b().quick?1.35:1))
 if(before<1&&b().work>=1){play('bell',.4);crumbs($('.roller'),14,true)}
 mixing(u,v,pressure)
 if(before<1&&b().work>=1||!before)guideTray()
}
function readyToIce(){return b().pans.every(p=>(p.layer||0)>=(b().recipe===9?2:b().recipe===5?1:0))}
function finish(){
 const r=b().recipe,deck=readyToIce()
 const heading=deck?t('decorate'):t(r===9?'spread':'glaze')
 const samples=b().pans.map((p,i)=>{
  const pic=deck?bread(b(),i):art(r===9?['sheet','spread','sandwich'][p.layer||0]:p.layer?'base4':'naked')
  return go('frost'+i,pic+'<span class="smallTag">'+(deck?icing(r,p.icing):r===9?(p.layer||0)+' / 2':p.layer?'✓':'◯')+'</span>','mold ice','aria-pressed="'+(deck&&focus===i)+'"')
 }).join('')
 return '<div class="studio">'+chef(heading)+tag()+'<div class="board baking"><div class="duo">'+samples+'</div></div>'+
 (deck?'<div class="blends finishing">'+[-1,0,1,2].map(i=>go('icing'+(i+1),art(picture(r,i,b().pans[focus].layer))+'<span>'+icing(r,i)+'</span>','base','aria-pressed="'+(b().pans[focus].icing===i)+'"')).join('')+'</div>':'')+
 go('package',t('toPack')+icon('arrow'),'primary',deck?'':'disabled')+'</div>'
}
function frosted(i,a){
 const p=b().pans[i],cake=b().recipe===9
 if(readyToIce()){focus=i;render(true);return}
 if(a?.moved&&(cake?a.travel<.12:Math.abs(a.arc)<1.3)){render(true);notice(t(cake?'spread':'glaze'));return}
 p.layer=Math.min(cake?2:1,(p.layer||0)+1)
 play('dough');focus=0;save();render(true)
}
function custom(id,i){
 switch(id){
 case 'hall':hall();return true
 case 'competition':competition();return true
 case 'joinCup':startPractice(4,true);return true
 case 'exit':exitPractice();return true
 case 'tryPal':partners(true);return true
 case 'bakers':partners();return true
 case 'gallery':gallery();return true
 case 'all':library();return true
 case 'mix':addWork(.26);play('dough');save();return true
 case 'foldFast':if(familiar()){b().work=1;play('dough');change('shape')}return true
 case 'kneaded':if(b().work>=1)change('shape');return true
 case 'package':if(readyToIce())change('pack');return true
 case 'labels':labels=!labels;try{if(shop)shop.setting('labels',labels);else localStorage.setItem(key+'-labels',labels?'1':'0')}catch{}
  $('.furnace').classList.toggle('senses',!labels);$('[data-go=labels]').setAttribute('aria-pressed',String(labels))
  $$('.hob').forEach(el=>delete el.dataset.q);cooking();return true
 }
 if(id.startsWith('guestPal')){trialPal=i;hall();return true}
 if(id.startsWith('try')){startPractice(i);return true}
 if(id.startsWith('pal')){s.pal=i;save();closeBook();render(true);notice(baker(i)+' · ★ '+t('r'+skill[i]));return true}
 if(id.startsWith('base')){if(b().mix!==i){b().mix=i;b().work=0;save();render(true)}play('tap');return true}
 if(id.startsWith('icing')){
  b().pans[focus].icing=i-1
  focus=1-focus
  play('tap');save();render(true);return true
 }
 if(id.startsWith('frost')){frosted(i);return true}
 return false
}
// Cache only the small group needed at the bench. Artwork for later guests stays lazy.
const warmed=new Map()
function warm(...ids){
 return Promise.all(ids.map(id=>{
  if(!warmed.has(id)){
   const img=new Image()
   img.src=artSrc(id)
   const ready=img.decode().then(()=>true).catch(()=>{warmed.delete(id);return false})
   warmed.set(id,ready)
  }
  return warmed.get(id)
 }))
}
const n=()=>s.day,b=()=>s.b
const guest=(k,i=n())=>{
 if(k==='hint'&&i===1&&guided())return L('배달 끝나고요! 제 건 폭신한 설탕, 친구 건 바삭한 초코로요. 봉투에 숨구멍도요!|After the mail run! Soft sugar for me, crisp chocolate for my friend. Vent the bag!|После почты! Мне мягкое с сахаром, другу хрустящее с шоколадом. Пакет с отверстием!')
 if(k==='hint'&&i===2&&guided())return L('늘 자기 몫을 잊는 보리요! 전 폭신한 딸기, 보리는 바삭한 설탕이 좋아요.|Bori always forgets to eat! Soft strawberry for me, crisp sugar for Bori.|Бори забывает поесть! Мне мягкое с клубникой, Бори хрустящее с сахаром.')
 if(k==='hint'&&i===0&&guided())return L('언니는 기차에서 조용히 먹게 폭신한 딸기로요. 전 바삭한 초코요!|Soft strawberry for her. It’s quiet on the train. Crunchy chocolate for me!|Сестре мягкое с клубникой, чтобы не шуметь. Мне хрустящее с шоколадом!')
 if(championship){
  if(k==='line')return t('theme')
  if(k==='ask')return t('report')
  if(k==='hint')return t('rules')
  if(['cue','n','d'].includes(k))return t('cup')
  if(['f','s'].includes(k))return who(i,k==='f'?0:1)
 }
 if(k==='line'&&shop&&!practice&&!shop.receipt(i)){
  const [first,second]=diners(i)
  const recall=shop.daytime(first),other=shop.daytime(second)
  if(recall){
   const food=recall.top||recall.bread
   if(i===0)return (recall.talk?L('낮에 언니 얘기, 기억나요? |Remember my sister? |Помните мою сестру? '):L('또 왔어요! |I’m back! |Я вернулась! '))+
    L('언니가 |She loved the |Ей понравилось: ')+food+L(' 맛있댔어요. 이번엔 두 개요. 제 건 바삭하게!|! Two this time. Make mine crunchy!|! Теперь две порции. Мне хрустящую!')
   const intro=recall.today?L('낮에 먹은 |At lunch, |Днём — '):L('지난번 |Last time, |В прошлый раз — ')
   return intro+food+L(' 생각이 나서요. | was lovely. |. Было вкусно! ')+dialogue(k,i,'')
  }
  if(other?.today)return who(i,1)+L(' 추천으로 왔어요. | sent me here. | — я по рекомендации. ')+dialogue(k,i,'')
 }
 const previous=k==='hint'?s.album.slice(0,i).reverse().find(m=>m&&nights[m.day].slice(0,2).includes(nights[i][0])):null
 return dialogue(k,i,previous?t('r'+previous.b.recipe):'')
}
const named=(j,i)=>i===2&&j?t('bori'):guest(j?'s':'f',i)
const go=(id,text,c='',extra='')=>'<button type="button" class="'+c+'" data-go="'+id+'" '+extra+'>'+text+'</button>'
const btn=(id,k,ico='arrow',c='')=>go(id,'<span>'+t(k)+'</span>'+icon(ico),'primary '+c)
const round=(id,k,ico,extra='')=>go(id,icon(ico),'round','aria-label="'+t(k)+'" '+extra)
const showArt=(id,c='')=>'<div class="actor '+c+'">'+art(id)+'</div>'
const slip=(text,who,tools='')=>'<div class="slip"><strong>'+who+'</strong><p>'+text+'</p>'+tools+'</div>'
const chef=(text,c='')=>'<div class="chef '+c+'">'+art(guided()?'baker':portrait())+'<p aria-live="polite">'+text+'</p></div>'
const cue=(i=n())=>'<span class="cue">'+icon(['moon','train','chair'][i%3])+guest('cue',i)+'</span>'
const reminder=()=>go('request',icon('ask')+' '+t('order'),'link')
function day(k='d'){
 if(!shop||practice||s.finished)return '<span class="edition">'+guest(k)+'</span>'
 const paid=!!shop.receipt(n()),morning=mode==='letter'||mode==='read'
 const d=paid&&!morning?shop.receipt(n()).day||Math.max(1,shop.day-1):shop.day
 return '<span class="edition">'+L('Day |Day |День ')+d+' · '+(morning?'08:00':mode==='bite'||mode==='end'?'21:00':'18:00')+'</span>'
}
function notice(msg,ms=2400){
 const box=$('#toast')
 clearTimeout(toastId);box.hidden=false;box.textContent=msg
 toastId=setTimeout(()=>box.hidden=true,ms)
}
function playLater(id,wait=280){
 const e=epoch
 setTimeout(()=>{if(e===epoch&&!modal.open)play(id)},wait)
}
function top(){
 hud.classList.toggle("combined",!!shop&&!practice)
 hud.innerHTML=(mode==='cover'?
  go('locale',icon('globe')+' '+({ko:'한국어',en:'EN',ru:'РУС'}[lang]),'lang','aria-label="'+t('lang')+'"'):
  (practice?go('exit',icon('back'),'round','aria-label="'+t('home')+'"'):shop?homeButton():round('album','menu','book'))+'<div class="sign">'+(championship?t('cup'):practice?t('trial')+' · '+(n()+1):day(mode==='letter'?'memory':'d'))+'<b>'+(['prep','shape','oven','finish','pack'].includes(mode)?t(mode):championship?t('theme').split('.')[0]:guest('n'))+'</b></div>')+
  (shop&&!practice?round('album','menu','book'):round('sound','music',audio?'music':'mute','aria-pressed="'+audio+'"'))
}
function cover(){
 return '<div class="mast">'+clock(true)+'<div class="ename">HAMSTER BAKERY  ·  SEASON 1</div><h1>'+t('title')+'</h1><p>'+t('motto')+'</p></div>'+
 showArt('bori','mascot')+'<div class="openBar">'+go('open',icon('bell')+'<span>'+t(hasSave?(s.finished?'again':'resume'):'open')+'</span>','primary opening')+
 go('hall',icon('book')+t('hall'),'onWood practiceLink')+'</div>'
}
function daily(){
 if(n()<3||championship)return [0,1,2]
 const feature=3+(n()-3)%11
 return [feature,(feature+4)%14,(feature+8)%14]
}
const guided=()=>shop?.guide&&!practice&&!shop.archive&&!championship&&n()<3&&!s.finished&&(!shop.receipt(n())||['bite','letter','read','end'].includes(mode))
function tutorialLine(){
 if(!guided())return ''
 return '<div class="trayNote">'+art('baker')+'<span role="status"></span>'+go('skipTips','×','stopTips','aria-label="'+L('사흘 안내 끄기|Skip guided days|Отключить подсказки')+'"')+'</div>'
}
function point(tip){
 const next=tip.targets.map(id=>id.startsWith('rest')?$$('.rest')[+id.at(-1)]:$('[data-go="'+id+'"]',view)).filter(Boolean)
 for(const old of $$('.lessonAim',view))if(!next.includes(old))old.classList.remove('lessonAim')
 for(const target of next)if(!target.classList.contains('lessonAim'))target.classList.add('lessonAim')
 const text=$('.trayNote span,.chef p',view)
 if(text&&tip.text&&text.textContent!==tip.text)text.textContent=tip.text
}
function guideTray(){
 if(guided()&&mode!=='oven')point(explain(mode,s,focus,selection))
}
function promises(){
 if(championship)return ''
 return '<div class="promiseRow" role="group" aria-label="'+L('내일의 편지에 남길 말|Choose a note for tomorrow|Записка на завтра')+'">'+
  options(n()).map((label,i)=>go('promise'+i,label,'','aria-pressed="'+(s.choice===i)+'"')).join('')+'</div>'
}
function talk(){
 const carry=s.album[n()-1]
 const gift=carry?go('memory',n()<3?keepsake(carry):art('mail'),'memento','aria-label="'+t('menu')+'"'):''
 return tutorialLine()+'<div class="scene">'+windowGifts()+gift+showArt(championship?'yay':chars[n()],'steps')+'</div>'+
 '<div class="dialogue">'+slip(guest(s.asked?'hint':'line'),guest('f'),go('ask',icon(s.asked?'back':'ask')+'<span>'+(s.asked?t('back'):guest('ask'))+'</span>','lineAsk'))+promises()+'</div>'+
 '<div class="display"><div class="engrave">'+go('all',icon('book')+t('all')+icon('arrow'),'browse')+'</div><div class="breadList">'+
 daily().map(i=>go('recipe'+i,art(recipes[i])+'<span>'+t('r'+i)+'</span>','choice')).join('')+'</div>'+cue()+'</div>'
}
function shape(){
 const k=b().recipe
 return '<div class="studio">'+chef(k<3?t('shape'+k):L(craft[k][2]))+'<div class="pin">'+reminder()+'<b>'+t('r'+k)+'</b></div>'+
 '<div class="board">'+shapeBoard(k)+'</div>'+
 '<div class="tools">'+go('change',icon('back')+t('change'),'link')+go('reset',icon('rotate')+t('reset'),'link')+'</div>'+
 '<div class="handleTray">'+go('put',icon('up')+'<span>'+t('put')+'</span>','primary handle','disabled')+'<small>'+t('push')+'</small></div></div>'
}
function shapeBoard(k){
 const next=b().pans.findIndex(p=>!p.done)
 if(k===1&&next>=0){
  const side='<span class="measure"><span>'+t('thin')+'</span><span>'+t('thick')+'</span></span>'
  return go('form'+next,side+'<span class="block">'+art('loaf')+'<i class="cutline">'+icon('up')+'</i></span><span class="smallTag">'+t(next?'cutMore':'cut')+'</span>'+(next?art('slice','firstCut'):''),'knife','style="--at:'+(next?68:32)+'%"')
 }
 return '<div class="duo">'+b().pans.map((p,i)=>{
  const mold=k>=3?moldArt(k,p):k===0?'<span class="lump">'+art('dough')+chips()+'</span>':
    k===1?bread(b(),i):'<span class="triangle">'+art('dough')+'</span>'+art('roll','rolled')+'<i class="rollLine">'+icon('up')+'</i>'
  return go('form'+i,'<span class="pad">'+mold+'</span><span class="smallTag"></span>','mold type'+k)
 }).join('')+'</div>'
}
function formLabel(p,k){
 if(k>=3)return p.done?'✓ '+t(p.shape>.5?'thin':'thick'):craft[k][0]+' · '+p.strokes+'/'+craft[k][1]
 if(k===1)return t(p.flip?'sideB':'sideA')+' · '+t(p.shape>.5?'thin':'thick')
 if(k===2)return !p.done?t('roll'):t(p.shape>.5?'tip':'fat')
 return !p.done?t(['press','cut','roll'][k]):p.shape<.34?t('round'):p.shape<.67?t('medium'):t('flat')
}
function updateForm(){
 const ready=b().pans.every(p=>p.done)
 const k=b().recipe
 if(k===1&&!ready)$('.chef p').textContent=t('loafTip')
 $$('.mold').forEach((el,i)=>{
  const p=b().pans[i]
  if(k>=3)$('.pad',el).innerHTML=moldArt(k,p)
  if(k===1)shade($('.pastry',el),b(),i)
  if(k===2)el.style.setProperty('--rolled',p.done?1:p.roll||0)
  el.style.setProperty('--size',(.65+.36*p.shape).toFixed(3))
  el.style.setProperty('--height',(.7+.17*p.shape).toFixed(3))
  el.classList.toggle('formed',p.done)
  $('.smallTag',el).textContent=formLabel(p,k)
 })
 $('.handle').disabled=!ready
 if(ready)$('.chef p').textContent=t(['ready','sides','rolled'][k]||'ready2')
 guideTray()
}
function shapeTap(i,el,a){
 const p=b().pans[i]
 if(b().recipe>=3){
  if(!stroke(b(),i,a))notice(L(craft[b().recipe][2]))
 }else if(b().recipe===1){
  if(p.done)p.flip=!p.flip
  else{
   p.shape=a?.slice??(i?.18:.86)
   p.done=true
   play('letter');render(true)
   crumbs($('.board'),10,true)
  }
 }else if(b().recipe===2){
  if(!p.done){p.done=true;p.roll=1;p.shape=a?.stretch??.18}
  else if(!a?.moved)p.shape=p.shape>.65?.18:.9
 }else if(!a)more(i,.24)
 updateForm();save()
}
function more(i,v){
 const p=b().pans[i]
 p.shape=Math.min(1,p.shape+v);p.done=true;updateForm()
}
function oven(){
 return '<div class="studio">'+chef(t(n()?'hintHot':'hintOven'))+'<div class="pin">'+reminder()+go('labels',t('labels'),'link','aria-pressed="'+labels+'"')+'</div>'+
 '<div class="furnace '+(labels?'':'senses')+'"><div class="hotSpot">'+(n()?icon('fire'):'')+'</div><div class="iron">'+
 b().pans.map((p,i)=>go('heat'+i,bread(b(),i)+'<span class="steam"></span><span class="smallTag"></span>','hob','aria-label="'+t('out')+' '+(i+1)+'"')).join('')+
 '</div></div><div class="rack">'+b().pans.map((p,i)=>go('heat'+i,bread(b(),i)+'<span class="smallTag"></span>','rest')).join('')+
 '</div><div class="ovenFoot">'+(n()?go('turn',icon('mitt')+t('turn'),'turn'):'')+go('trim',t('trim'),'link','hidden')+btn('pack','toPack')+'</div></div>'
}
function cooking(){
 const pans=b().pans,fail=pans.some(p=>p.heat>=2.05),under=pans.some(p=>p.out&&p.heat<1),all=pans.every(p=>p.out)
 $$('.hob').forEach((el,i)=>{
  const p=pans[i],q=quality(p),rest=$$('.rest')[i]
  el.hidden=p.out;rest.hidden=!p.out
  for(const target of [el,rest])target.style.setProperty('--pos',(b().turn?1-i:i)*50+'%')
  const active=p.out?rest:el
  shade($('.pastry',active),b(),i)
  if(active.dataset.q!==q||active.disabled!==fail){
   if(!p.out&&active.dataset.q&&active.dataset.q!==q&&['crisp','soft','dark'].includes(q))crumb(q!=='soft')
   active.dataset.q=q
   active.disabled=fail
   const msg=t(q)+(fail?'':' · '+t(p.out?'in':'out'))
   $('.smallTag',active).textContent=labels||p.out||fail?msg:t('out')
   active.setAttribute('aria-label',(i+1)+' · '+msg)
  }
  el.classList.toggle('vapor',q==='soft')
 })
 const label=fail?'burned':under?'under':all?'cooling':n()?'ovenHot':'ovenSense'
 const hint=$('.chef p')
 const lesson=guided()?ovenTip(pans,n()):null
 const phrase=lesson?.text||t(label)
 if(hint.textContent!==phrase)hint.textContent=phrase
 if(lesson){
  point(lesson)
  $$('.hob').forEach((el,i)=>{
   const tag=$('.smallTag',el)
   const line=lesson.tags?.[i]
   if(!labels&&!el.hidden&&line&&tag.textContent!==line)tag.textContent=line
  })
 }
 const pack=$('[data-go=pack]')
 pack.disabled=!all||under
 if(fail)pack.disabled=false
 const canTrim=b().recipe===1&&pans.some(p=>p.out&&quality(p)==='dark')&&!fail
 $('[data-go=trim]').hidden=!canTrim
 if(n())$('.turn').hidden=canTrim||fail||all
 const text=t(fail?'retry':'finish')
 if($('span',pack).textContent!==text)$('span',pack).textContent=text
 return !fail&&!all
}
function fire(){
 cancelAnimationFrame(frame)
 if(mode!=='oven'||!hot||modal.open||document.hidden)return
 tick=performance.now()
 let last=0,start=tick,saved=tick
 function loop(now){
  if(mode!=='oven'||modal.open||document.hidden)return
  if(now-last>=38){
   bake(b(),n(),(championship?1.25:1)*Math.min(.15,Math.max(0,now-tick)/1000))
   last=tick=now
   if(!cooking()){save();return}
   if(now-start>600){crumb(false,true);start=now}
   if(now-saved>=450){save();saved=now}
  }
  frame=requestAnimationFrame(loop)
 }
 if(cooking())frame=requestAnimationFrame(loop)
}
async function preheat(){
 const scene=epoch
 hot=false
 cooking()
 const foot=$('.ovenFoot')
 foot.inert=true
 $('.furnace').inert=true
 $('.rack').inert=true
 $('.chef p').textContent=t('warming')
 const r=b().recipe
 const assets=await warm('wood','oven',...[picture(r,-1),raw[r],r===0?'chip':null].filter(Boolean))
 if(scene!==epoch)return
 if(!assets.every(Boolean)){
  $('.chef p').textContent=t('connection')
  foot.innerHTML=btn('reheat','reload','rotate')
  foot.inert=false
  return
 }
 foot.inert=false
 $('.furnace').inert=false
 $('.rack').inert=false
 hot=true
 fire()
}
function lift(i){
 const p=b().pans[i]
 if(b().pans.some(p=>quality(p)==='burnt'))return
 p.out=!p.out
 play(p.out?'tap':'dough');save();fire()
}
function pack(){
 const b0=b()
 const full=b0.slots.every(x=>x!==null)
 const split=!!b0.pans[0].part
 const canSplit=full&&b0.recipe===2&&b0.pans.some(p=>quality(p)==='crisp')&&!b0.pans.some(p=>quality(p)==='dark')
 const bonus=n()===1?'<div class="fold">'+['wrap','vent'].map(k=>go(k,t(k),'foldBtn','aria-pressed="'+(b0.wrap===k)+'"')).join('')+'</div>':
   canSplit?go('peel',t(split?'join':'peel'),'foldBtn','aria-pressed="'+split+'"'):''
 return '<div class="studio">'+chef(t(full&&n()===1?'wrapHint':split&&b0.pans[b0.slots[0]]?.part==='tips'?'separate':n()===2?'which2':'which'))+
 '<div class="pin">'+reminder()+'<b>'+t('r'+b0.recipe)+'</b></div>'+
 '<div class="packing"><div class="basket">'+b0.pans.map((p,i)=>go('grab'+i,bread(b0,i)+'<span class="smallTag">'+t(quality(p))+'</span>','parcel','aria-pressed="'+(i===selection)+'" '+(b0.slots.includes(i)?'hidden':' '))).join('')+'</div>'+
 (full?'<div class="instruction">'+cue()+'<b>'+guest('f')+' &amp; '+guest('s')+'</b></div>':'')+
 '<div class="spots">'+b0.slots.map((x,i)=>{
 const bag=i===1&&n()!==2&&!championship
 return go('target'+i,'<div class="destination '+(bag?'bag':'plate')+'">'+(bag?art('bag','sack'):'')+(x===null?'<span class="dropMark">+</span>':bread(b0,x))+
 (bag?art('bag','sack lip'):'')+(bag&&b0.wrap==='wrap'?art('ribbon','bow'):bag&&n()===0?art('moon','tagArt'):'')+'</div><span class="smallTag">'+guest(i?'s':'f')+(x!==null?' · '+t(quality(b0.pans[x])):'')+'</span>','spot')
 }).join('')+'</div></div><div class="packTools">'+(full||n()===1?go('swap',icon('swap')+t('swap'),'link',full?'':'disabled style="visibility:hidden"'):'')+bonus+'</div>'+
 go('give',t('give')+icon('heart'),'primary',full&&(n()!==1||b0.wrap)?'':'disabled')+'</div>'
}
function place(i,j){
 if(i<0||b().slots.includes(i))return
 b().slots[j]=i;selection=-1;play('letter');save();render(true)
}
function souvenir(m){
 if(m.day===0&&m.outcome==='crisp')return 'milk'
 return ['bag','mail','coffee'][m.day]||giftArt(Math.floor(m.day/3))
}
function keepsake(m){
 if(m.day===0&&m.outcome==='perfect')return '<div class="stamped">'+art('bag')+'<i>'+art('wave')+art('smile')+'</i></div>'
 return art(souvenir(m))
}
function biteLine(m){
 if(m.day>=3)return reaction(m)
 const p=m.b.pans[m.b.slots[0]],q=quality(p)
 return t(q==='dark'?'a2':m.day===0?(q==='crisp'?'a0':'a1'):m.day===1?(p.shape<=.62?'b0':'b1'):(q==='soft'?'c0':'c1'))
}
function bites(m){
 return '<div class="pair">'+m.b.slots.map((i,j)=>'<div class="sample">'+bread(m.b,i)+'<b>'+named(j,m.day)+'</b></div>').join('')+'</div>'
}
function bite(){
 const m=s.album[n()]
 if(championship)return verdict()
 return '<div class="scene">'+showArt(replies[n()])+'</div><div class="results">'+slip(biteLine(m),guest('f'))+
 bites(m)+reward(m)+'<div class="ribbonScore">'+t('stars')+' '+review(m.b,m.day).filter(Boolean).length+' / 5'+(m.day===1?' · '+(m.b.wrap==='vent'?L('통풍 ✓|Vented ✓|Дышит ✓'):L('밀봉 · 눅눅해져요|Sealed · goes soft|Закрыто · отсыреет')):'')+(m.day%3===2?' · '+(shop&&!practice?L('내 방 선물|Room gift|В комнату'):t('kept'))+art(giftArt(Math.floor(m.day/3))):'')+'</div>'+btn('morning',n()===2?'sit':'tomorrow')+'</div>'
}
function letterPage(){
 const m=s.album[n()]
 return tutorialLine()+'<div class="scene">'+showArt(nextChars[n()])+'</div><div class="postbox">'+go('letter',art('parcel')+'<span>'+icon('mail')+t('read')+'</span>','openNote')+'</div>'
}
function letterBody(m){
 const dip=m.day===0&&m.outcome==='crisp'?go('dip',art('milk')+t('soak'),'link dip'):''
 const answer=promise(m)
 const margin=answer?'<aside class="promiseReply"><b>“'+options(m.day)[m.choice]+'”</b>'+answer+'</aside>':''
 return '<div class="noteText"><div class="ink">'+post(m)+'</div>'+margin+bites(m)+go('listen',icon('music')+t('heard'),'link')+dip+'</div>'
}
function morningAction(fallback){
 return !shop||practice||s.finished||n()===lastNight?btn('next',fallback):go('next',L('10:00 · 가게 열기|10:00 · Open shop|10:00 · Открыть пекарню')+icon('arrow'),'primary')
}
function readLetter(){
 const m=s.album[n()]
 preview=m
 return '<div class="scene">'+showArt(nextChars[n()])+'</div><section class="letterpaper"><h2>'+t('openLetter')+'</h2>'+letterBody(m)+(guided()?'<p class="whereNext">'+(n()===1?L('다음 저녁을 마치면 내 방에 첫 추억이 생겨요!|One more evening for your first keepsake!|Ещё один вечер — и в комнате появится сувенир!'):L('앨범에서 다시 읽을 수 있어요. 다음 아침을 열어 봐요!|Find this letter in Album. Open the shop to start tomorrow!|Письмо в альбоме. Откройте пекарню и начните новый день!'))+'</p>':'')+morningAction(s.finished?'done':'night')+go('replay'+n(),icon('rotate')+t('retryDay'),'link')+'</section>'
}
const photos=['table','gift','chair','paws']
function ending(){
 const dots='<span class="photoDots">'+photos.map((id,j)=>'<i class="'+(photo===j?'lit':'')+'"></i>').join('')+icon('arrow')+'</span>'
 const card='<span class="print">'+art(photos[photo],'family')+'</span><span class="caption">'+t('tableName')+dots+'</span>'
 return '<div class="finalArt">'+go('photo',card,'polaroid','aria-label="'+t('albumTurn')+' '+(photo+1)+' / 4"')+'</div><section class="finale">'+slip(s.finished&&photo===0?t('closeLine'):t(['endingLine','giftLine','chairLine','pawsLine'][photo]),t(['both','both','bori','vow'][photo]))+
 '<div class="souvenirs">'+s.album.slice(s.finished?-3:0,s.finished?undefined:3).map((m,j)=>!m?'':go('read'+m.day,keepsake(m)+'<span>'+guest('memory',m.day)+'</span>','token')).join('')+'</div><p>'+(promise(s.album[n()])||t('shelf'))+'</p>'+
 (n()===2&&!s.finished?morningAction('more'):practice?btn('exit','home'):btn('album','menu','book'))+'</section>'
}
function render(still=false){
 clearTimeout(toastId);$('#toast').hidden=true
 cancelAnimationFrame(frame);stopTouch()
 epoch++
 mode=!started?'cover':s.scene
 game.dataset.mode=mode
 game.dataset.day=n()
 game.style.setProperty('--gifts',gifts().length)
 view.className=['prep','shape','oven','finish','pack'].includes(mode)?'craft':''
 view.innerHTML=({cover,order:talk,prep,shape,oven,finish,pack,bite,letter:letterPage,read:readLetter,end:ending})[mode]()
 top()
 if(!still&&lastScene!==mode&&!matchMedia('(prefers-reduced-motion:reduce)').matches)view.animate([{opacity:.35,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:335,easing:'ease-out'})
 if(mode==='cover')warm('tori',...recipes.slice(0,3))
 if(mode==='order')warm('baker','dough','chip','wood')
 if(mode==='prep'){
  const image=$('.roller img')
  image.onload=()=>{if(image.isConnected)mixing()}
  mixing()
 }
 if(mode==='finish')shadeAll(b(),view)
 if(mode==='shape'){updateForm();warm('oven','bag',b().recipe===1?'slice':b().recipe===2?'roll':'cookie')}
 if(mode==='oven')preheat()
 if(mode==='pack')warm(replies[n()])
 if(mode==='bite')warm(...(n()===2?photos:['morning',nextChars[n()],'parcel']))
 if(mode==='pack'||mode==='bite')shadeAll(b(),view)
 if(mode==='read')shadeAll(preview.b,view)
 if(!still&&mode==='order'){play('bell');playLater('paws',140);playLater(voice[n()]+'-hello',750)}
 if(!still&&mode==='bite'){
  const m=s.album[n()]
  crumb(quality(b().pans[b().slots[0]])==='crisp')
  playLater(voice[n()]+'-'+(m.outcome==='perfect'?'joy':'reply'),450)
  crumbs($('.sample'),16)
 }
 lastScene=mode
 guideTray()
 if(!storageOK)notice(t('noSave'))
}
function change(scene){
 s.scene=scene;selection=-1;save();render()
}
function showDialog(title,body){
 modal.innerHTML='<div class="paper"><div class="bookHead"><h2 id="booktitle">'+title+'</h2>'+round('close','close','close')+'</div>'+body+'</div>'
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 if(mode==='oven'){cancelAnimationFrame(frame);save()}
}
function showMemory(i){
 preview=s.album[i]
 if(!preview)return
 showDialog(guest('memory',i),letterBody(preview)+(mode==='end'&&!shop?.archive?btn('replay'+i,'replay','rotate'):'')+go('album',t('menu'),'link'))
 shadeAll(preview.b,modal)
 if(shop?.review&&shop.archive&&i===0){
  shop.guideState('done');shop.review=false
  const done=document.createElement('p')
  done.className='archiveTip'
  done.textContent=L('첫 편지를 찾았어! 빵집에 돌아와 내 이름을 눌러 봐. 오늘은 오븐을 살펴보고 바삭함을 지키는 포장을 배울 거야. 함께할게!|Our first letter! Tap my name in the bakery. Today we’ll check the oven and learn to pack a crisp treat.|Первое письмо! Нажми на моё имя в пекарне. Сегодня проверим печь и научимся сохранять хруст.')
  $('.noteText',modal).after(done)
 }
}
function book(){
 const list=s.album.map((m,i)=>{
  if(!m)return ''
  const words=promise(m)?'<small>“'+options(i)[m.choice]+'”</small>':''
  return go('read'+i,keepsake(m)+'<span>'+guest('d',i)+' · '+who(i)+'<strong>'+guest('n',i)+'</strong>'+words+'</span>'+icon('arrow'),'entry')
 }).join('')
 if(shop?.archive&&!practice){
  showDialog(t('menu'),(shop.review?'<p class="archiveTip">'+L('첫 편지를 열어 봐요. 저녁을 세 번 마칠 때마다 내 방에 추억이 생겨요.|Open the first letter. Every third evening brings a room keepsake.|Откройте первое письмо. Каждый третий вечер в комнате появляется сувенир.')+'</p>':'')+go('gallery',t('cupboard')+' · '+gifts().length+'/'+nights.length/3,'link')+(list||'<p>'+t('empty')+'</p>')+go('daylight',backLabel(),'primary'))
  if(shop.review)$('[data-go=read0]',modal)?.classList.add('lessonAim')
  return
 }
 showDialog(t('menu'),go('hall',icon('book')+t('hall'),'primary')+(mode==='order'?go('bakers',t('helper')+' · '+baker(s.pal),'link'):'')+go('gallery',t('cupboard')+' · '+gifts().length+'/'+nights.length/3,'link')+(shop?go('sound',icon(audio?'music':'mute')+t('music')+' · '+(audio?'ON':'OFF'),'link')+go('daylight',backLabel(),'link'):go('title',t('returnTitle'),'link'))+(list||'<p>'+t('empty')+'</p>')+(s.finished&&mode!=='end'?btn('end','done'):'')+
 (mode==='oven'?'<p>'+t('pause')+'</p>':'')+go('close',t('return'),'link'))
}
function closeBook(){
 if(shop?.archive&&!practice)return shop.leave()
 trialPal=null
 if(modal.open)modal.close()
 if(mode==='oven')fire()
}
function present(){
 const v=b()
 if(v.slots.includes(null)||v.slots[0]===v.slots[1]||(n()===1&&!v.wrap))return
 const m={day:n(),choice:s.choice===0||s.choice===1?s.choice:null,b:JSON.parse(JSON.stringify(v)),outcome:score(v,n())}
 if(championship){
  m.jury=jury(v,cup.known);cup.best=Math.max(cup.best,m.jury.score)
  if(!cup.known.includes(signature(v)))cup.known.push(signature(v))
  try{if(shop)shop.setting('cup',cup);else localStorage.setItem(key+'-cup',JSON.stringify(cup))}catch{storageOK=false}
 }
 s.album[n()]=m
 if(shop&&!practice){
  s.scene='bite'
  m.repeated=!!shop.receipt(n())
  const paid=shop.deliver(s,review(v,n()).filter(Boolean).length,ids[v.recipe],diners(n()))
  if(paid)shop.day++
 }
 change('bite')
}
function act(id,el){
 if(!id)return
 const i=Number(id.match(/\d+$/)?.[0])
 if(custom(id,i))return
 if(id==='daylight'){save();shop.leave();return}
 if(id==='sound'){audio=!audio;if(shop&&!practice)shop.setting('sound',audio);sound(audio);if(audio){unlock();play('tap')}save();top();if(shop&&modal.open)book();return}
 if(id==='locale'){showDialog(t('lang'),['한국어','English','Русский'].map((name,j)=>go('locale'+j,name,'locale')).join(''));return}
 if(id.startsWith('locale')){lang=['ko','en','ru'][i];localize(lang);closeBook();save();render();return}
 if(id==='close'){closeBook();return}
 if(id==='album'){book();return}
 if(id==='photo'){photo=(photo+1)%photos.length;play('letter');render(true);return}
 if(id==='dip'){
  const base=el.closest('.noteText')
  $('.ink',base).textContent=t('dipped')
  $('.pair',base).classList.add('milky')
  play('tap');crumb(false)
  el.hidden=true;return
 }
 if(shop&&id==='title'){save();shop.leave();return}
 if(id==='title'){save();closeBook();started=false;render();return}
 if(id==='end'){closeBook();started=true;if(s.finished)s.day=lastNight;change('end');return}
 if(id==='memory'){showMemory(n()-1);return}
 if(id.startsWith('read')){showMemory(i);return}
 if(id==='listen'&&preview){
  if(!audio){audio=true;if(shop&&!practice)shop.setting('sound',true);sound(true);top();save()}unlock()
  crumb(quality(preview.b.pans[preview.b.slots[0]])==='crisp')
  const record=preview
  setTimeout(()=>{if(preview===record&&(modal.open||mode==='read'))play(voice[record.day]+'-joy')},380);return
 }
 if(id.startsWith('replay')){closeBook();started=true;s.day=i;s.choice=s.album[i]?.choice??null;s.asked=false;s.b=batch(0);change('order');return}
 if(id==='open'){started=true;unlock();save();render();return}
 if(id==='request'){
  const msg=championship?t('rules'):guest('line')+' '+(s.asked&&n()<3?guest('hint'):'')
  showDialog(championship?t('cup'):guest('f'),'<p>'+msg+'</p>'+flavor()+(s.asked||championship?'':go('askAgain',guest('ask'),'link'))+(mode==='oven'?'<p>'+t('pause')+'</p>':'')+btn('close','continue'));return
 }
 if(id==='promise0'||id==='promise1'){
  s.choice=i
  $$('.promiseRow button').forEach((button,j)=>button.setAttribute('aria-pressed',j===i))
  save();play(voice[n()]+'-reply')
  guideTray()
  if(!guided())notice(L('내일 편지로 답할게요!|I’ll write back tomorrow!|Завтра отвечу письмом!'),1700)
  return
 }
 if(id==='skipTips'&&guided()){
  shop.guideState('off');shop.guide=false;render(true);return
 }
 if(id==='askAgain'){s.asked=true;save();play(voice[n()]+'-reply');act('request');return}
 if(id==='ask'){
  s.asked=!s.asked;save();play(voice[n()]+'-'+(s.asked?'reply':'hello'))
  $('.slip p').textContent=guest(s.asked?'hint':'line')
  guideTray()
  if(!guided()&&!championship&&s.asked&&n()<3)notice(mix(nights[n()][2])+' · '+who(n())+' '+sweet(nights[n()][3])+' · '+who(n(),1)+' '+sweet(nights[n()][4]),3200)
  el.innerHTML=icon(s.asked?'back':'ask')+'<span>'+(s.asked?t('back'):guest('ask'))+'</span>';return
 }
 if(id.startsWith('recipe')){
  closeBook();s.b=batch(i);b().pal=s.pal;const good=skill[s.pal]===i
  b().special=good&&helpType[s.pal]===0
  if(shop&&!practice)b().ovenMargin=Math.min(.2,Math.max(0,shop.oven-1)*.025)
  b().quick=good&&helpType[s.pal]===1
  b().gentle=good&&helpType[s.pal]===2
  play('tap');change('prep');return
 }
 if(id==='change'){change('order');return}
 if(id==='reset'){b().pans=[piece(),piece()];save();render(true);play('dough');return}
 if(id.startsWith('form')){play('dough');crumbs(el,9,true);shapeTap(i,el);return}
 if(id==='put'&&b().pans.every(p=>p.done)){play('oven');change('oven');return}
 if(id==='reheat'){render(true);return}
 if(id.startsWith('heat')){lift(i);return}
 if(id==='turn'){b().turn=!b().turn;save();play('oven',.36);cooking();return}
 if(id==='trim'){
  b().pans.forEach(p=>{if(p.out&&quality(p)==='dark')p.trim=true})
  crumb(true);save();cooking();return
 }
 if(id==='pack'){
  if(b().pans.some(p=>quality(p)==='burnt')){
   b().pans.forEach(p=>{p.heat=0;p.out=false;p.trim=false})
   b().turn=false;save();render(true);play('oven');return
  }
  if(b().pans.every(p=>p.out&&p.heat>=1)){focus=0;play('bell');change('finish')}return
 }
 if(id.startsWith('grab')){
  selection=i===selection?-1:i
  $$('.parcel').forEach((x,j)=>x.setAttribute('aria-pressed',String(selection===j)))
  if(selection>=0){play('tap');$('.chef p').textContent=t('ticket')}
  else $('.chef p').textContent=t(n()===2?'which2':'which')
  guideTray()
  return
 }
 if(id.startsWith('target')){
  if(selection>=0)place(selection,i)
  else if(b().slots[i]!==null){b().slots[i]=null;save();render(true)}
  else notice(t('pickFirst'))
  return
 }
 if(id==='swap'){b().slots.reverse();play('letter');save();render(true);return}
 if(id==='peel'){
  const split=!!b().pans[0].part
  b().slots.forEach((i,j)=>{b().pans[i].part=split?null:(j?'middle':'tips')})
  crumb(true);save();render(true);return
 }
 if(['wrap','vent'].includes(id)){b().wrap=id;save();play('letter');render(true);return}
 if(id==='give'){present();return}
 if(id==='morning'){
  if(n()===2){if(s.finished)s.day=lastNight;change('end');play('reward')}
  else{change('letter');play('letter');playLater(([27,29][n()]??voice[n()+1]??0)+'-hello')}
  return
 }
 if(id==='letter'){play('letter');change('read');return}
 if(id==='next'){
  if(n()===lastNight||s.finished){s.finished=true;s.day=lastNight;change('end');return}
  s.day++;s.choice=null;s.asked=false;s.b=batch(0)
  if(shop&&!practice){s.scene='order';save();shop.leave();return}
  change('order')
 }
}

let suppressed=null
function stopTouch(){
 cancelAnimationFrame(hold)
 if(action?.ghost)action.ghost.remove()
 action=null
}
game.addEventListener('pointerdown',e=>{
 if(e.isPrimary)suppressed=null
 const el=e.target.closest('[data-go]')
 if(!el||!e.isPrimary||e.button!==0||el.disabled||modal.open)return
 const id=el.dataset.go
 if(!/^(mix|frost\d|form\d|grab\d|put|turn|photo)$/.test(id))return
 stopTouch()
 const a=action={el,id,i:Number(id.slice(-1)),pointer:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),moved:false}
 el.setPointerCapture(e.pointerId)
 beginStroke(a,e);a.startX=a.u;a.startY=a.v
 if(id==='mix'){play('dough');mixing(a.u,a.v,1);return}
 if(id.startsWith('form')){
  play('dough');crumbs(el,12,true)
  if(b().recipe===1){
   if(!b().pans[a.i].done&&e.target.closest('.block'))cutLine(a,e.clientX)
   return
  }
  if(b().recipe>=2)return
  more(a.i,.08)
  function press(now){
   if(action!==a)return
   const dt=Math.max(0,Math.min(80,now-a.t));a.t=now
   more(a.i,dt/1600)
   if(b().pans[a.i].shape<1)hold=requestAnimationFrame(press)
  }
  hold=requestAnimationFrame(press)
 }
})
game.addEventListener('pointermove',e=>{
 const a=action
 if(!a||e.pointerId!==a.pointer)return
 const dx=e.clientX-a.x,dy=e.clientY-a.y
 if(Math.hypot(dx,dy)>7)a.moved=true
 if(!a.moved)return
 const pt=advance(a,e)
 if(a.id==='mix'){
  const amount=doughBowl(b().recipe)?Math.abs(a.arc)/8:Math.abs(pt.dx)/1.68
  if(doughBowl(b().recipe))a.arc=0
  addWork(amount,pt.u,pt.v,1)
  return
 }
 if(a.id.startsWith('frost')&&!readyToIce()){
  a.el.style.setProperty('--sweep',(pt.u*100)+'%')
  return
 }
 if(a.id.startsWith('form')){
  const p=b().pans[a.i]
  if(b().recipe>=3){
   $('.model',a.el).style.transform='scale('+(.84+clamp(a.travel)*.15)+') rotate('+Math.max(-26,Math.min(26,dx*.2))+'deg)'
  }else if(b().recipe===1){
   if(!p.done)cutLine(a,e.clientX)
  }else if(b().recipe===2){
   if(!p.done)p.roll=Math.max(p.roll||0,Math.min(1,-dy/100))
   a.stretch=Math.min(1,.16+Math.abs(dx)/85)
   if(p.done)p.shape=a.stretch
   updateForm()
  }else{
   more(a.i,Math.hypot(dx,dy)/390);a.x=e.clientX;a.y=e.clientY
  }
 }else if(a.id.startsWith('grab')){
  if(!a.ghost){a.ghost=$('.pastry',a.el).cloneNode(true);a.ghost.classList.add('ghost');document.body.append(a.ghost)}
  a.ghost.style.left=e.clientX+'px';a.ghost.style.top=e.clientY+'px'
  $$('.spot').forEach(el=>el.classList.toggle('over',el.contains(document.elementFromPoint(e.clientX,e.clientY))))
 }
})
function cutLine(a,x){
 const r=$('.block',a.el).getBoundingClientRect(),ratio=Math.max(.2,Math.min(.8,(x-r.left)/r.width))
 a.slice=1-(ratio-.2)/.6
 a.el.style.setProperty('--at',ratio*100+'%')
}
function release(e){
 const a=action
 if(!a||a.pointer!==e.pointerId)return
 suppressed={el:a.el,time:performance.now()}
 stopTouch()
 $$('.spot').forEach(el=>el.classList.remove('over'))
 if(e.type!=='pointerup'){save();return}
 if(a.id==='mix'){
  if(!a.moved)addWork(.26)
  else mixing(a.u,a.v,0)
  save();return
 }
 if(a.id.startsWith('frost')){frosted(a.i,a);return}
 if(a.id.startsWith('form')){shapeTap(a.i,a.el,a);return}
 if(a.id==='photo'&&e.clientX-a.x>30){photo=(photo+photos.length-1)%photos.length;play('letter');render(true);return}
 if(a.moved&&a.id.startsWith('grab')){
  const placeEl=document.elementFromPoint(e.clientX,e.clientY)?.closest('.spot')
  if(placeEl)place(a.i,Number(placeEl.dataset.go.slice(-1)))
  return
 }
 act(a.id,a.el)
}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])game.addEventListener(ev,release)
game.addEventListener('click',e=>{
 const el=e.target.closest('button[data-go]')
 if(!el||el.disabled||!el.isConnected)return
 // A mobile click may target the new button underneath a removed pointerup target.
 if(e.detail&&suppressed&&performance.now()-suppressed.time<550){suppressed=null;return}
 act(el.dataset.go,el)
})
modal.addEventListener('cancel',e=>{e.preventDefault();closeBook()})
function suspend(){
 stopTouch();cancelAnimationFrame(frame);save()
 if(mode==='oven'&&!modal.open)showDialog(t('paused'),'<p>'+t('pause')+'</p>'+btn('close','continue'))
}
window.addEventListener('pagehide',suspend)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)suspend()
 sound(audio)
})
if(shop){
 window.addEventListener('leaveShift',()=>{stopTouch();cancelAnimationFrame(frame);save();sound(false)})
 document.addEventListener('pointerdown',()=>unlock(),{once:true})
}
dust($('.dust'));render()
if(shop){
 shop.ready()
 if(shop.archive){
  if(shop.letterIndex>=0&&s.album[shop.letterIndex])showMemory(shop.letterIndex)
  else book()
 }
}
