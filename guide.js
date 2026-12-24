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
  if(tab!==id||(stage===0&&page!=='bakery:0')){
   const words=[
    tr('빵집으로 돌아가세요.','Go to Bakery.','В пекарню.'),
    tr('주문에서 손님의 빵을 만들어 봐요.','Open Orders to bake for a customer.','Откройте заказы.'),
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
   if(s.restUntil>Date.now()||s.energy<10)return point('#rest',tr('체력을 회복하세요.','Recover energy.','Восстановите силы.'))
   return point('#bake',tr('햄찌를 눌러 빵을 한 번 구워요.','Tap your hamster to bake.','Нажмите на хомячка.'))
  }
  if(stage===1){
   if(page!=='orders:1'){
    if(s.kitchenStage===4||s.job?.mode==='special'||s.activeOrder>=0&&s.kitchenStage<5)return point('#forwardDot',tr('작업대로 이동해요.','Go to the workbench.','Перейдите к тесту.'))
    if(!s.orderState.includes('ACCEPTED'))return point('#orderList .acceptOrder',tr('여유롭게 받으면 시간 제한이 없어요.','Choose No timer to take your time.','Выберите «Без таймера».'))
    return point('#orderList .quiet:not(.acceptOrder):not(:disabled)',tr('첫 주문을 선택해요. 수제 납품은 추가 골드를 줘요.','Select an order for extra handmade pay.','Выберите заказ. За ручную работу платят больше.'))
   }
   if(s.kitchenRecipe<0||s.kitchenStage===5)return point('#backDot',tr('주문을 골라 볼까요?','Choose an order.','Выберите заказ.'))
   if(s.kitchenStage===0){
    const need=kitchenNeeds(),i=need.findIndex((n,j)=>s.mix[j]<n)
    if(s.mix.some((n,j)=>n>need[j]))return point('#undoMix',s.mixHistory.length?tr('마지막 재료를 하나 빼요.','Undo the last ingredient.','Отмените последний ингредиент.'):tr('초과 재료를 하나 빼요.','Remove an extra ingredient.','Уберите лишний ингредиент.'))
    if(i>=0)return point($('ingredientButtons').children[i],iname(i)+' × '+(need[i]-s.mix[i])+tr(' 더 넣어요.',' more.',' ещё.'))
    return point('#specialBakeButton',tr('재료가 맞아요! 다음 단계로.','Mix ready. Continue.','Смесь готова. Дальше.'))
   }
   if(s.kitchenStage===1)return point('#specialBakeButton',tr('반죽 버튼을 여러 번 눌러요.','Tap repeatedly to knead.','Нажимайте, чтобы замесить.'))
   if(s.kitchenStage===2){
    if(s.energy<SPECIAL_ENERGY)return point('#kitchenRest',tr('체력을 회복하세요.','Rest to restore energy.','Отдохните.'))
    return point('#specialBakeButton',tr('모양을 잡은 뒤 오븐에 넣어요.','Shape the dough, then bake.','Придайте форму и выпекайте.'))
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
