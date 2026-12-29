const coach=(()=>{
 const tr=(...a)=>a[li()]
 const awards=[20,60,30,20,20]
 const ids=['bakery','orders','attic','contest','collect']
 let stage=-1,sub=0,target=null,action=null,player=null,earned=0,notice=''
 function clear(){
  target?.classList.remove('guided')
  target=null
  $('lesson').hidden=true
 }
 function stop(){
  clear();stage=-1;player=null;action=null
  $('tutorialModal').hidden=true
 }
 function intro(){
  const done=s.lesson||0
  set('tutorialLabel',tr('제빵 학교','Baking school','Школа выпечки')+' · '+done+' / 5')
  set('tutorialTitle',done===5?tr('다시 연습하기','Practice again','Повторить'):tr('첫 빵부터 내 가게까지','From dough to storefront','От теста до пекарни'))
  set('tutorialText',tr('빨간 테두리를 따라 빵 굽기부터 가게 경영까지 배워요. 게임 가이드에서 이어 할 수 있어요.','Follow the red outlines to bake and run your shop. Resume from Guide.','Следуйте красным рамкам, чтобы освоить выпечку и управление. Продолжить можно через руководство.'))
  set('tutorialSkip',tr('건너뛰기','Skip','Пропустить'))
  $('tutorialNext').classList.add('tourMark')
  set('tutorialNext',done&&done<5?tr('이어서 하기','Resume','Продолжить'):tr('직접 해보기','Try it','Начать'))
  set('tutorialTip',done===5?tr('연습은 추가 보상이 없어요.','Practice gives no extra rewards.','Без повторных наград.'):tr('수업별 20~60 G · 완주 100 G · 총 250 G','20–60 G per lesson · 100 G finish · 250 G total','20–60 G за урок · 100 G за финиш · всего 250 G'))
  const image=artImage(PORTRAITS[s.skin],'tutorial-photo');image.loading='eager';image.decoding='sync';$('tutorialIcon').replaceChildren(image)
 }
 function start(){
  stop()
  player=s;earned=0;notice='';stage=s.lesson===5?0:s.lesson||0;sub=0
  s.tutorialSeen=true;save()
  home.navigate(ids[stage],stage===1&&s.kitchenRecipe>=0&&s.kitchenStage<5?1:0)
  refresh()
 }
 function point(button,words,fn=null){
  const el=typeof button==='string'?document.querySelector(button):button
  $('lesson').hidden=false
  set('lessonLabel',(stage+1)+'/5 · '+(notice||((s.lesson||0)>stage?tr('연습','Practice','Практика'):'+'+awards[stage]+' G')))
  set('lessonText',words)
  set('lessonSkip',tr('건너뛰기','Skip','Пропустить'))
  $('lessonNext').hidden=!fn
  action=fn
  if(el===target&&(!el||el.classList.contains('guided')))return
  target?.classList.remove('guided')
  target=el
  if(!el)return
  el.classList.add('guided')
  requestAnimationFrame(()=>{
   if(target!==el||!el.isConnected||el.closest('#dock,#lesson'))return
   const r=el.getBoundingClientRect()
   if(r.top<62||r.bottom>$('lesson').getBoundingClientRect().top-6)el.scrollIntoView({block:'center'})
  })
 }
 function next(label,words,fn){
  set('lessonNext',label)
  point('#lessonNext',words,fn)
 }
 function complete(i){
  if(stage!==i||s!==player)return
  let reward=0
  if((s.lesson||0)===i){
   s.lesson=i+1
   if(markOnce('guide',String(i+1)))reward=gold(awards[i]+(i===4?100:0))
  }
  earned+=reward
  notice=reward?tr('완료 ','Done ','Готово ')+'+'+reward+' G':''
  stage++;sub=0
  clear();save()
  if(stage===5){
   stop()
   showCelebrate('🏆',tr('제빵 학교 수료!','Baking school complete!','Школа окончена!'),earned?tr('이번 수업 보상 ','This session ','За уроки ')+ '+'+fmt(earned)+' G · '+tr('완주 보너스 포함','Finish bonus included','С бонусом за финиш'):tr('연습 완료','Practice complete','Практика завершена'))
   bakerPath.graduation()
  }else if(reward)sound('reward')
 }
 function baked(){if(stage===0&&sub===1)complete(0)}
 function began(){if(stage===0&&tab==='bakery')sub=1}
 function decorated(){if(stage===2&&tab==='attic')sub=1}
 function delivery(){if(stage===1&&tab==='orders')complete(1)}
 function refresh(){
  if(stage<0)return
  if(player!==s||!home.active){stop();return}
  if(!$('celebrate').hidden){clear();return}
  const id=ids[stage],page=$('pagePick').value
  if(stage===0&&sub===1&&!s.job)sub=0
  if(stage===1&&$('serviceFloor')){
   const go=document.querySelector('#serviceFloor .wrapAction,#serviceFloor .startGuestBake,#serviceFloor .returnCounter')
   return point(go,tr('손님의 빵을 만들고 직접 건네주세요.','Bake, wrap and serve the bread.','Испеките хлеб и вручите его гостю.'))
  }
  if(stage===1&&page==='bakery:0'){
   return point($('storefront').shadowRoot.querySelector('.welcomeStrip'),tr('손님을 맞이해요.','Greet a guest.','Встретьте гостя.'))
  }
  if(tab!==id||(stage===0&&page!=='bakery:0')){
   const words=[
    tr('빵집으로 돌아가세요.','Go to Bakery.','В пекарню.'),
    tr('손님을 맞이하고 빵을 만들어 봐요.','Greet a guest and bake their bread.','Встретьте гостя и испеките хлеб.'),
    tr('내 방에 가구를 놓아 봐요.','Place furniture in your room.','Расставьте мебель в комнате.'),
    tr('대회에서 메달과 순위를 확인해요.','Open Cups for medals and ranks.','Откройте кубки.'),
    tr('앨범에서 손님들을 만나요.','Meet visitors in Album.','Откройте альбом гостей.')
   ][stage]
   if(stage===0)return point($('dock').children[0],words)
   return next(tr('이동','Open','Перейти'),words,()=>home.navigate(id,stage===1&&s.kitchenRecipe>=0&&s.kitchenStage<5?1:0))
  }
  notice=''
  if(stage===0){
   if(s.job)return point(null,tr('빵이 익을 때까지 잠깐 기다려요.','Wait for the oven.','Дождитесь выпечки.'))
   const oven=document.querySelector('#shopSheet[open][data-station=oven]')
   if(!oven)return point(storefront.spot('oven'),tr('오븐을 눌러 첫 빵을 구워 봐요.','Tap the oven to bake your first batch.','Коснитесь печи для первой выпечки.'))
   if(s.restUntil>Date.now()||s.energy<10)return point('.stationRest',tr('체력을 회복하세요.','Recover energy.','Восстановите силы.'))
   return point('.stationQuick',tr('간편 굽기를 눌러요.','Tap Quick bake.','Нажмите «Быстро».'))
  }
  if(stage===1){
   if(page!=='orders:1'||s.kitchenRecipe<0||s.kitchenStage===5)return next(tr('손님 맞이하기','Greet a guest','Встретить гостя'),tr('손님의 빵을 만들어 봐요.','Bake for a guest.','Испеките хлеб для гостя.'),()=>home.navigate('orders'))
   if(s.kitchenStage===0){
    const need=kitchenNeeds(),i=need.findIndex((n,j)=>s.mix[j]<n)
    if(s.mix.some((n,j)=>n>need[j]))return point('#undoMix',s.mixHistory.length?tr('마지막 재료를 하나 빼요.','Undo the last ingredient.','Отмените последний ингредиент.'):tr('초과 재료를 하나 빼요.','Remove an extra ingredient.','Уберите лишний ингредиент.'))
    if(i>=0)return point($('ingredientButtons').children[i],iname(i)+' × '+(need[i]-s.mix[i])+tr(' 더 넣어요.',' more.',' ещё.'))
    return point('#specialBakeButton',tr('재료가 맞아요! 다음 단계로.','Mix ready. Continue.','Смесь готова. Дальше.'))
   }
   if(s.kitchenStage===1)return point('#workArt',bakerPath.motion())
   if(s.kitchenStage===2){
    if(s.energy<SPECIAL_ENERGY)return point('#kitchenRest',tr('체력을 회복하세요.','Rest to restore energy.','Отдохните.'))
    if(s.kitchenHits<shapeGoal())return point('#workArt',bakerPath.motion())
    return point('#specialBakeButton',tr('이제 오븐에 넣어요.','Now bake it.','Пора в печь.'))
   }
   if(s.kitchenStage===3)return point(s.fest.heat?null:'#heatControl',tr('초록 구간에 한 번! 다음은 지정 토핑이에요.','Tap once in green, then match the topping.','Нажмите на зелёном, затем выберите декор.'))
   return point($('finishChoices').children[festival.target()],tr('표시된 토핑을 눌러 빵을 완성해요.','Tap the marked topping to finish.','Нажмите указанный декор.'))
  }
  if(stage===2){
   if(!sub)return point('#roomItems button:not([aria-pressed=true])',tr('가구를 골라 배치해요. 자리는 그림에서 바꿀 수 있어요.','Place an item. Tap a spot to move it.','Выберите мебель и место в комнате.'))
   return next(tr('배치 완료','Done','Готово'),tr('집을 확장하면 자리가 늘어요. 도감에서 목표 달성 후 골드로 햄찌를 열어요.','Expand for more spots. Album bakers require a goal and gold.','Расширяйте дом. Для хомячков нужны цель и золото.'),()=>complete(2))
  }
  if(stage===3){
   if(page==='contest:0')return point('#forwardDot',tr('대회 조건을 살펴보고 순위로 넘겨요.','Check entry conditions, then open ranks.','Проверьте условия и откройте рейтинг.'))
   return next(tr('확인','Got it','Понятно'),tr('트로피와 순위는 여기서 확인해요. 새 메달에 상금이 있어요.','Check trophies and ranks here. New medals earn prizes.','Здесь кубки и рейтинг. Медали дают награды.'),()=>complete(3))
  }
  if(page!=='collect:4')return next(tr('손님 수첩','Guests','Гости'),tr('손님이 좋아하는 빵을 찾아봐요.','Find a favourite bread.','Найдите любимый хлеб.'),()=>home.navigate('collect',4))
  next(tr('수료하기','Finish','Завершить'),tr('다음 방문에도 좋아하는 빵을 기억해요.','Remember their favourites for next time.','Запомните их любимую выпечку.'),()=>complete(4))
 }
 function run(){const fn=action;action=null;if(fn){fn();render()}}
 return {intro,stop,start,refresh,run,began,baked,decorated,delivery}
})()

// First order: teach on the real board. This is separate from the optional
// five-lesson school and never awards gold, marks lessons or resets a recipe.
const bakeCoach=(()=>{
 const tr=(...a)=>a[li()]
 const guidedSignature=()=>firstDay.enabled()&&!!s.sunset.paid[0]&&!s.sunset.paid[2]&&!!activeSignature()&&s.kitchenStage<5
 const active=()=>guidedSignature()||!['off','done'].includes(firstDay.status())&&!firstDay.mail()&&!s.orders&&!s.empire.handmadeOrders&&!s.tutorialSeen&&
  !s.memories.counter.coachDone&&$('lesson').hidden&&!menuTour.running()
 let prompt,skip,press,marked
 function focus(el){
  // Ingredient counters repaint their class name even when another scoop is due.
  if(marked===el&&(!el||el.classList.contains('tourMark')))return
  marked?.classList.remove('tourMark')
  marked=el
  if(!el)return
  el.classList.add('tourMark')
  requestAnimationFrame(()=>{
   if(marked!==el||!el.isConnected||!el.getClientRects().length||!document.body.classList.contains('bakingPage')||$('serviceFloor'))return
   const box=el.getBoundingClientRect()
   if(box.top<0||box.bottom>innerHeight-6)el.scrollIntoView({block:'center',behavior:'instant'})
  })
 }
 function nextTarget(st){
  if(s.fest.batch.parcel)return
  if(st===0){
   const need=kitchenNeeds()
   if(s.mix.some((n,i)=>n>need[i]))return $('undoMix')
   const i=need.findIndex((n,i)=>s.mix[i]<n)
   return i<0?$('specialBakeButton'):$('ingredientButtons').children[i]
  }
  if(st===1||st===2&&s.kitchenHits<shapeGoal())return $('workArt')
  if(st===4){
   if(cakeStudio.pending()||donutGlaze.pending())return $('workArt')
   return tori.active()?$('finishChoices'):$('finishChoices').children[festival.target()]
  }
 }
 const action=()=>tr('빵이나 초록 바를 톡!','Tap the bread or green bar!','Нажмите хлеб или зелёный участок!')
 function step(st){
  const help=active()&&s.kitchenRecipe>=0&&st<5
  $('workshop').classList.toggle('firstBake',help)
  skip.hidden=!help
  focus(help?nextTarget(st):null)
  if(help){
   set('skipBakeCoach',tr('안내 끄기','Skip','Пропуск'))
   set('benchGuest',(guidedSignature()?tr('인증 수업','Signature','Печать'):tr('첫 수업','First bake','Урок'))+' '+(st+1)+'/5 · '+t('stage'+st))
   if(st===0){
    const need=kitchenNeeds(),i=need.findIndex((n,j)=>s.mix[j]<n)
    if(i>=0&&!s.mix.some((n,j)=>n>need[j]))
     set('kitchenStatus',tr('테두리가 있는 재료를 눌러요','Tap the outlined ingredients','Нажимайте продукты в рамке')+' · '+iname(i))
   }
   if(st===2&&s.kitchenHits>=shapeGoal())set('benchGuest',tr('3/5 · 발효와 예열','3/5 · Proof & preheat','3/5 · Расстойка и разогрев'))
  }
  if(st===1&&$('lesson').hidden){
   const label=bakerPath.motion()+(s.fest.batch.beats<2?tr(' · 초록 두 번 +1',' · 2 green beats +1',' · 2 такта на зелёном +1'):'')
   const status=$('kitchenStatus'),count=status.querySelector('.gestureCount')
   if(count)status.replaceChildren(document.createTextNode(label+' '),count)
  }
 }
 let earlyOven
 function waitForHeat(now){
  const cue=festival.cue(now)
  if(cue?.st!==3||cue.ready||cue.done)return
  earlyOven=s.job
  paint(cue)
 }
 function paint(c){
  if(!prompt)return
  if(c?.st===3&&s.fest.heat===1){
   prompt.dataset.mode='miss'
   set('breadSignal',tr('불 조절을 놓쳤어요 · 토핑으로 살려요','Missed heat · save it with topping','Нагрев упущен · поможет декор'))
   prompt.hidden=false
   return
  }
  if(c&&c.st!==1&&active()){
   // Let the player wait without a blinking invitation to press early.
   focus(c.ready?$('workArt'):c.st===2&&c.done?$('specialBakeButton'):null)
  }
  const mode=c&&!c.done?(c.ready?'now':active()||c.st===3&&earlyOven===s.job?'wait':''):''
  if(!mode){prompt.hidden=true;return}
  if(prompt.dataset.mode!==mode)prompt.dataset.mode=mode
  const word=mode==='now'?tr('지금이야!','Now!','Сейчас!'):c.st===1?(s.fest.batch.beats?tr('한 번 더! 다음 초록을 기다려요','One more! Wait for green','Ещё раз! Ждите зелёного'):tr('초록색에 맞춰 밀어요','Roll on green','Катайте на зелёном')):tr('초록까지 기다려요','Wait for green','Ждите зелёного')
  set('breadSignal',word)
  const hint=mode==='now'?(c.st===1?bakerPath.motion():action()):''
  if(prompt.dataset.hint!==hint)prompt.dataset.hint=hint
  prompt.hidden=false
  if(c.ready)$('bakerCue').hidden=true
 }
 function begin(e){
  if(!e.isPrimary||e.button!==0)return
  const time=Date.now(),c=festival.cue(time)
  if(!c||c.done)return
  const target=e.currentTarget,board=target.id==='workArt'
  if(!board&&target.id!==(c.st===3?'workProgress':'timingMeter'))return
  const r=target.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
  // The wood and the tan ends of the bar are not scoring surfaces.
  if(board?Math.hypot(x-.5,y-.5)>.34:x<c.lo||x>c.hi)return
  press={id:e.pointerId,batch:s.fest.batch,st:c.st,hits:s.kitchenHits,x:e.clientX,y:e.clientY,time,ready:c.ready}
  target.setPointerCapture(e.pointerId)
 }
 function end(e){
  const a=press
  if(!a||a.id!==e.pointerId)return
  press=null
  if(a.batch!==s.fest.batch||a.st!==s.kitchenStage||a.hits!==s.kitchenHits||
   Math.hypot(e.clientX-a.x,e.clientY-a.y)>14||Date.now()-a.time>550)return
  if(!a.ready){
   if(a.st===3)waitForHeat(Date.now())
   return
  }
  act(()=>{
   if(a.batch!==s.fest.batch||a.st!==s.kitchenStage||!festival.cue(a.time)?.ready)return
   if(a.st===3)festival.controlHeat(a.time)
   else kitchenAction(a.time)
  })
 }
 function connect(art){
  prompt=node('span','')
  prompt.id='breadSignal';prompt.hidden=true;prompt.setAttribute('role','status')
  art.append(prompt)
  skip=node('button','quiet');skip.type='button';skip.id='skipBakeCoach';skip.hidden=true
  skip.onclick=()=>{focus(null);if(firstDay.enabled())firstDay.change("off");s.memories.counter.coachDone=true;save();render.prev='';render()}
  $('benchHead').append(skip)
  for(const target of [art,$('timingMeter'),$('workProgress')]){
   target.addEventListener('pointerdown',begin)
   target.addEventListener('pointermove',e=>{
    if(e.pointerId===press?.id&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>14)press=null
   })
   target.addEventListener('pointerup',end)
   for(const event of ['lostpointercapture','pointercancel'])target.addEventListener(event,e=>{
    if(e.pointerId===press?.id)press=null
   })
  }
  const board=$('workshop')
  let contact
  board.addEventListener('pointerdown',e=>{
   if(e.isPrimary)contact={el:e.target.closest('button,#workArt,#timingMeter,#workProgress'),id:e.pointerId}
   else if(contact?.el?.hasPointerCapture(contact.id))contact.el.releasePointerCapture(contact.id)
  },true)
  board.addEventListener('touchstart',e=>{if(e.touches.length>1)press=null},{passive:true})
  board.addEventListener('gesturestart',e=>{
   if(e.target.closest('#workArt,#timingZone,#workProgress,#ingredientButtons,#finishChoices,button'))e.preventDefault()
  },{passive:false})
 }
 return {active,step,paint,waitForHeat,connect}
})()
