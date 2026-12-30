// One chapter per shop day. A choice is committed only on paid delivery.
const tori=(()=>{
 const tr=(...a)=>a[li()]
 const today=(now=Date.now())=>day(new Date(now))
 const titles=[
 ['언니의 첫 야근','Her first night shift','Первая ночная смена'],
 ['언니의 답장','A reply from my sister','Ответ сестры'],
 ['창가의 화분','A pot on the sill','Горшочек на окне'],
 ['이름 없는 봉투','An unsigned bag','Пакет без имени'],
 ['새벽의 손님','Before sunrise','До рассвета'],
 ['두 개의 의자','Two chairs','Два стула'],
 ['함께 먹는 아침','Breakfast together','Завтрак вместе']
 ]
 const wishes=[
 ['밤새 꽃집에서 일한 봄이 언니는 우유에 빵을 찍어 먹어요. 뭐가 좋을까요?','Bomi spent the night at the flower shop. She loves dipping her breakfast in milk. What shall we bring?','Боми всю ночь работала в цветочной лавке. Она любит макать выпечку в молоко. Что ей взять?'],
 ['오늘은 가방에 쏙 넣을 간식이 필요해요.','Something that fits in her bag today?','Сегодня нужно что-то для перекуса в дороге.'],
 ['빈 봉투에 꽃을 그렸대요. 어떤 향이 어울릴까요?','She drew a flower on the bag. What would it smell like?','На пакете она нарисовала цветок. Чем бы он пах?'],
 ['현관에 빈 봉투가 하나 더 있어요. 누가 두고 갔을까요?','Another empty bag by the door. Who left it?','У двери ещё один пакет. Кто его оставил?'],
 ['언니랑 새벽에 누가 오는지 기다려 보려고요.','We’re staying up to meet our mystery guest.','Будем ждать таинственного гостя до рассвета.'],
 ['언니가 내일은 쉰대요. 둘이 나눠 먹고 싶어요.','She’s off tomorrow. Could we share something?','Завтра у неё выходной. Что разделить на двоих?'],
 ['오늘은 봄이 언니랑 같이 왔어요. 우리 첫 아침을 부탁해요.','Bomi came with me today! Will you make us breakfast?','Сегодня мы с Боми пришли вместе! Приготовишь нам завтрак?']
 ]
 const answers=[
 [['언니가 반쪽을 남겨 뒀어요. “토리 일어나면 같이 먹자.”','She saved half. “Let’s wait until Tori wakes up.”','Она оставила половину. «Подождём, пока Тори проснётся».'],['언니가 봉투에 해를 그렸어요. 밤에도 아침을 만났대요.','She drew a sun on the bag. She found morning in the night.','Она нарисовала солнце. В темноте наступило утро.']],
 [['주머니 속 부스러기를 참새들이 따라왔어요.','Sparrows followed the crumbs in her pocket.','Воробьи полетели за крошками из кармана.'],['달콤한 냄새에 동료가 제 이름을 물어봤대요.','A colleague caught the sweet scent and asked my name.','Коллега услышал сладкий аромат и спросил моё имя.']],
 [['언니가 들꽃 한 포기를 심었어요. 창가에 놓아 주세요.','She planted a wildflower for your window.','Она посадила полевой цветок для вашего окна.'],['그림이 진짜 튤립이 됐어요! 이 화분을 받아 주세요.','Her drawing became a tulip! This pot is yours.','Рисунок стал тюльпаном! Примите этот горшок.']],
 [['봉투 안에 작은 발자국이 있어요. 밀가루가 묻었네요.','Tiny floury paw prints inside the bag!','В пакете маленькие мучные следы!'],['봉투 귀퉁이에 작은 리본이 묶여 있었어요.','There was a little bow on one corner of the bag.','К уголку пакета привязали бантик.']],
 [['새벽 청소부 아주머니였어요. 언니가 늘 빵을 나눠 드렸대요.','It was the dawn cleaner. My sister shares breakfast with her.','Это была уборщица. Сестра делится с ней завтраком.'],['문 앞에 청소부 아주머니가 서 계셨어요. 답례로 리본을 주셨어요!','The cleaner came to our door with a thank-you bow!','Уборщица принесла бантик в подарок!']],
 [['창가에 의자 두 개를 붙였어요. 하나는 제 거예요.','We pushed two chairs together. One is mine.','Мы сдвинули два стула. Один мой.'],['둘이 앉을 자리에 꽃잎으로 작은 길을 만들었어요.','I made a trail of petals to our two seats.','Я проложила дорожку из лепестков к нашим стульям.']],
 [['반쪽을 건네고 나니 아침이 두 배가 됐어요. 다음엔 네 자리도 비워 둘게요.','Half a loaf gave us twice the morning. We’ll save you a seat.','Полбуханки подарили нам два утра. Оставим место и тебе.'],['언니가 봉투에 우리 셋을 그렸어요. 저랑 언니랑, 빵을 만든 너요.','She drew the three of us on the bag. My sister, me, and you.','Она нарисовала нас троих. Сестру, меня и тебя.']]
 ]
 const pairs=[[0,1],[3,5],[2,4],[0,3],[1,6],[4,5],[0,2]]
 const recipes=[0,7,9,3,4,8,5]
 const dish=r=>r.i===7?tr('초코칩 쿠키','Chocolate chip cookie','Печенье с шоколадом'):name(RECIPES[r.i])
 const topping=k=>k===-1?tr('토핑 없이','No topping','Без посыпки'):t(['toppingSugar','toppingBerry','toppingChoc'][k])
 function clean(m){
  const v=m?.tori||{},rows=[]
  for(const r of (Array.isArray(v.rows)?v.rows:Array.isArray(m?.visits?.[0])?m.visits[0]:[])){
   if(rows.length===7||!/^\d{4}-\d\d-\d\d$/.test(r?.date)||!Number.isInteger(r.i)||!RECIPES[r.i]||
      (r.shopDay?(!Number.isInteger(r.shopDay)||r.shopDay<1||r.shopDay<=(rows.at(-1)?.shopDay||0)):rows.at(-1)?.date>=r.date))break
   rows.push({date:r.date,shopDay:r.shopDay||0,i:r.i,top:[0,1,2].includes(r.top)?r.top:-1})
  }
  const endings={}
  for(const key of ['a','b']){
   const p=v.endings?.[key]
   if(p?.[7]===key&&[1,2,3,4,5].every(i=>['a','b'].includes(p[i])))endings[key]={1:p[1],2:p[2],3:p[3],4:p[4],5:p[5],7:key}
  }
  const pinned=['a','b'].includes(v.pinned)&&endings[v.pinned]?v.pinned:Object.keys(endings)[0]||''
  return {rows,endings,pinned,breakfastSeen:v.breakfastSeen===true,date:typeof v.date==='string'&&/^\d{4}-\d\d-\d\d$/.test(v.date)?v.date:'',count:int(v.count,0,3),
   gift:[0,1].includes(v.gift)?v.gift:-1,show:v.show!==false}
 }
 const data=()=>s.memories.tori
 function due(now=Date.now()){
  const a=data().rows
  return a.length<7&&(!a.length||data().rows.at(-1)?.shopDay!==bakeryDays.week().day)
 }
 const chapter=o=>!!o&&!o.arrival&&o.neighbor==null&&o.familiar==null&&(o.regular===0||o.id===0&&o.card===0&&o.regular<0)
 function active(){
  const k=s.activeOrder
  return k>=0&&s.calm[k]&&s.orderIds[k]===s.kitchenOrderId&&chapter(order(k))&&due()&&$('lesson').hidden
 }
 function branch(row){
  const bright=[7,9,4,5].includes(row.i)
  return Number(row.top===1?bright:row.top===2)
 }
 // These are memories of the actual delivered recipe and topping. Old
 // letters keep their branch, including the gift, with no new save fields.
 const breakfast={
  0:[
   ['아몬드가 사각! 그 소리에 언니가 졸음이 다 달아났대요.','The almonds went crunch! That woke her right up.','Миндаль так хрустнул, что сестра сразу проснулась.'],
   ['우유 위에 뜬 딸기 크림이 꼭 꽃잎 같았대요.','She said the strawberry cream floated like petals on her milk.','Клубничный крем на молоке напомнил ей лепестки.'],
   ['초코 쪽부터 찍어 먹더니 제 잔에도 초코 우유를 만들어 줬어요.','She dipped the chocolate end first and made chocolate milk in my cup too.','Она обмакнула шоколадный кончик и мне тоже сделала шоколадное молоко.']],
  7:[
   ['반으로 나누니 설탕이 눈처럼 내렸어요. 큰 쪽은 제 거였어요!','When we split it, sugar fell like snow. I got the bigger half!','Мы разломили печенье, и сахар посыпался как снег. Мне досталась большая половинка!'],
   ['딸기 맛이 날 때마다 언니가 봉투에 딸기를 하나씩 그렸어요.','With every strawberry crunch she drew another berry on the bag.','С каждым хрустом сестра рисовала на пакете ещё одну клубничку.'],
   ['언니 코에 초코가 묻어서 둘이 한참 웃었어요.','She got chocolate on her nose. We couldn’t stop laughing.','У неё на носу остался шоколад. Мы так смеялись!']]
 }
 const echoes=[
  ['손끝에 남은 설탕까지 꼭꼭 맛봤어요.','We tasted the last sugar crystals on our paws.','Даже сахар на лапках не пропал.'],
  ['딸기 향이 나서 잠깐 봄인 줄 알았대요.','The scent of berries made her think of spring.','Запах клубники напомнил ей весну.'],
  ['초코가 녹을까 봐 두 손을 활짝 폈대요.','She kept her paws wide open so the chocolate wouldn’t melt.','Она раскрыла лапки, чтобы шоколад не растаял.']
 ]
 function reply(j){
  const r=data().rows[j]
  if(!r)return ''
  const detail=(j===0&&breakfast[r.i]?.[r.top])||echoes[r.top]
  return dish(r)+' · '+(r.top>=0?bakebook.finishName(r.i,r.top):topping(-1))+'\n'+[tr(...answers[j][branch(r)]),detail&&tr(...detail)].filter(Boolean).join(' ')
 }
 function invitation(o){
  if(!chapter(o)||!due())return ''
  const n=data().rows.length
  return n?tr('답장이 왔어요','A letter arrived','Вам письмо')+' · '+(n+1)+'/7':tr('언니가 밤새 일했어요.','She worked all night.','Сестра работала всю ночь.')
 }
 function settle(o,pick,now){
  const d=data()
  if(!chapter(o)||!due(now))return ''
  const date=today(now)
  const shopDay=bakeryDays.week().day
  const j=d.rows.length
  d.rows.push({date,shopDay,i:o.i,top:[0,1,2].includes(pick)?pick:-1})
  if(j===2){d.gift=branch(d.rows[j]);d.show=true}
  const intro=tr('토리 · ','Tori · ','Тори · ')+(j+1)+'/7'
  const next=j<6?tr('다음 영업일 · ','Next shop day · ','На следующий день · ')+tr(...titles[j+1]):tr('일곱 아침을 앨범에 담았어요.','Seven mornings in your album.','Семь утр в вашем альбоме.')
  return [intro,j===6?tr(...answers[j][branch(d.rows[j])]):tr('언니에게 꼭 전할게요.','I’ll bring it straight to her.','Передам сестре.'),next].join('\n')
 }
 function delivery(now){
  const d=data(),date=today(now)
  if(d.date!==date){d.date=date;d.count=0}
  if(d.count>=3)return
  if(++d.count===3){d.gift=d.gift===1?0:1;d.show=true}
 }
 function todayCount(){return data().date===today()?data().count:0}
 const autoAt=3
 let panelBatch
 function familiar(){
  const k=s.activeOrder
  if(k<0||!s.calm[k]||!validKitchenOrder()||s.kitchenStage!==0||s.job||s.mix.some(Boolean)||!$('lesson').hidden)return false
  if(trainingBatch()||s.memories.counter.rep<10||shopRep.mission())return false
  const o=order(k),book=s.memories.book[o.i]
  if(!book||o.i===9||o.card>=7||o.regular>=0||chapter(o)||s.stock[o.i]>=LIMIT)return false
  // Ticket zero without a tasting card predates the story. Later Tori visits stay personal.
  if(counter.key(o)===0&&(o.id!==0||o.card>=0))return false
  return s.path.mastery[o.i]>0||book.hand||book.ribbon||book.times>=2
 }
 function quick(){
  if(!familiar())return
  if(s.restUntil>Date.now()||s.energy+1e-6<growth.cost()){msg('needRest');return}
  s.fest.batch.quick=true;s.kitchenStage=2;s.kitchenHits=0
  // Use the same one-shot oven start and energy cost as a final shaping gesture.
  if(s.path.mastery[s.kitchenRecipe]>=autoAt)kitchenAction()
  else sound('tap')
 }
 function panel(){
  let el=$('toriChoice')
  if(!el){el=node('section','');el.id='toriChoice';$('workArt').before(el)}
  const k=s.activeOrder,d=data(),n=d.rows.length,story=active()
  const offer=s.kitchenStage===0&&(story||familiar())
  el.hidden=!offer
  $('workshop').classList.toggle('storyPrep',!!offer)
  if(!offer)return
  const batch=s.fest.batch,level=s.path.mastery[s.kitchenRecipe]||0
  const grant=story?0:bakerPath.starterPay(order(k))
  const key=[lang,k,s.kitchenOrderId,s.kitchenRecipe,n,story,level,grant].join(':')
  if(panelBatch===batch&&el.dataset.key===key){for(const b of el.querySelectorAll('.toriBreads button'))b.disabled=s.mix.some(Boolean);return}
  panelBatch=batch;el.dataset.key=key;el.replaceChildren()
  if(!story){
   const instant=level>=autoAt
   const b=node('button','quiet')
   b.id='quickBake'
   b.append(node('strong','',instant?
    tr('간편 제작 · 바로 굽기','Quick bake · straight to oven','Быстрая выпечка · сразу в печь'):
    tr('간편 제작 · 성형 한 번','Quick bake · shape once','Быстрая выпечка · один жест')))
   const progress=level+'/'+autoAt
   b.append(node('small','',instant?
    tr('숙련도 '+level+'/10 · 자동 성형','Mastery '+level+'/10 · Shaped for you','Мастерство '+level+'/10 · Форма готова'):
    tr('완벽 제빵 '+progress+' · 달성하면 바로 굽기','Perfect bakes '+progress+' · then skip shaping','Идеально '+progress+' · затем сразу в печь')))
   const note=node('small','',tr('손기술 보너스와 숙련도 상승은 직접 만들 때만!','Only full bakes earn skill bonuses and mastery.','Бонусы за технику и рост мастерства — только вручную.'))
   if(grant)note.textContent=tr('간편 제작은 새내기 수당 '+grant+' G와 숙련도·손기술 보너스가 없어요.','Quick bake skips the '+grant+' G bonus, mastery and skill rewards.','Без бонуса '+grant+' G, роста мастерства и наград за технику.')
   if(s.room>=8&&s.tasting.cards[k]<0)note.textContent=tr('추가 수제 수당과 손기술 보너스는 직접 만들 때만 받아요.','Bake by hand for extra pay and skill bonuses.','Доплата и бонусы за технику — только при ручной выпечке.')
   note.id='quickTerms';b.setAttribute('aria-describedby',note.id)
   b.onclick=()=>{if(b.isConnected&&!b.disabled&&batch===s.fest.batch)act(quick)}
   el.append(b,note);return
  }
  if(n)el.append(node('p','reply',tr('언니의 답장 · ','Her reply · ','Ответ · ')+reply(n-1)))
  el.append(node('strong','',tr(...wishes[n])))
  const picks=node('div','toriBreads')
  const ticket=order(k)
  const source=s.tasting.source?.id===ticket.id?s.tasting.source:{id:ticket.id,i:ticket.i,card:ticket.card}
  const base=recipes.indexOf(source.i)
  const choices=pairs[n].includes(base)?pairs[n]:[base,pairs[n][0]]
  const options=choices.map(card=>{
   const i=card===base?source.i:recipes[card]
   const code=card===base?source.card:card
   return {i,card:code,extra:bakerPath.starterPay({...ticket,i,card:code})}
  })
  for(const {i,card,extra} of options){
   const b=node('button','quiet')
   const priceLine=node('span','',dish({i}))
   const basePay=orderBase(i,s.orderQty[k],s.orderKind[k])
   priceLine.append(node('small','',tr('기본 ','Base ','База ')+fmt(basePay)+' G'))
   priceLine.lastChild.style.display='block'
   if(options.some(opt=>opt.extra)){
    const tag=node('small','',tr('새내기 ','New baker ','Бонус ')+'+'+extra+' G')
    tag.style.display='block'
    priceLine.append(tag)
   }
   b.append(artImage(i===7?bakebook.chipThumb:BREAD_ART[i]),priceLine)
   b.disabled=s.mix.some(Boolean);b.setAttribute('aria-pressed',String(i===s.kitchenRecipe))
   b.onclick=()=>act(()=>{
    if(!active()||k!==s.activeOrder||s.mix.some(Boolean)||s.kitchenStage!==0||s.job||s.kitchenRecipe===i)return
    s.tasting.source=source
    s.tasting.regulars[k]=0;s.tasting.cards[k]=card;s.orderRecipe[k]=i
    const atCounter=s.fest.batch.front
    if(initKitchen(i,k)&&atCounter)s.fest.batch.front=true
   })
   picks.append(b)
  }
  el.append(picks)
 }
 // Shop days unlock the story. Daily attendance uses the device date.
 let reading
 function unlocked(){return bakeryDays.week().day>=7||data().rows.length===7||data().breakfastSeen}
 const timedOrder=()=>s.orderState.some((state,k)=>state==='ACCEPTED'&&!s.calm[k])
 function availability(button,blocked){
  if(!button||button.disabled===blocked)return
  button.disabled=blocked
  if(blocked){
   button.dataset.title=button.textContent
   button.textContent=tr('도전 주문을 마치고 이야기를 읽어요.','Finish your timed order to read the story.','Завершите заказ на время, чтобы прочитать историю.')
  }else button.textContent=button.dataset.title
 }
 function readBreakfast(button,resume){
  if(!home.active||!unlocked()||timedOrder())return false
  const player=s,d=data()
  const dialog=window.BakeryBreakfast?.show(li(),d.rows[6]?branch(d.rows[6]):null,button,bakeryDays.week().day,picks=>{
    if(player!==s||d!==data()||!home.active)return
    d.endings[picks[7]]=picks
    d.pinned=picks[7]
    save()
   })
  if(!dialog)return false
  if(!button)bakeryDays.storyDay()
  reading={player,dialog}
  dialog.addEventListener('close',()=>{
   if(reading?.dialog!==dialog)return
   reading=null
   if(player===s&&home.active&&document.body.classList.contains('shopFront')&&
    !$('serviceFloor')&&!document.querySelector('dialog[open]'))resume?.()
   if(player===s&&d===data()&&home.active&&d.pinned){if(tab==='collect')memories.album();render()}
  },{once:true})
  if(!d.breakfastSeen){d.breakfastSeen=true;save()}
  return true
 }
 let lastTimed
 function syncReader(){
  if(tab==='collect'&&home.active&&lastTimed!==timedOrder()){
   lastTimed=timedOrder()
   document.querySelectorAll('.breakfastOpen').forEach(b=>availability(b,lastTimed))
  }
  if(reading&&(reading.player!==s||!home.active)){
   reading.dialog.close()
   reading=null
  }
 }
 function morning(resume){
  const w=bakeryDays.week()
  if(w.day>=7&&!data().breakfastSeen&&home.active)window.BakeryBreakfast?.warmCover()
  if(w.day<7||data().breakfastSeen||w.report?.unread||!home.active||document.hidden||document.querySelector('main').hidden||
    !document.body.classList.contains('shopFront')||$('serviceFloor')||
    !$('bakeryLoad').hidden||!$('celebrate').hidden||!$('lesson').hidden||!$('tutorialModal').hidden||
    menuTour.running()||s.job||s.fest.batch.parcel||s.kitchenRecipe>=0&&s.kitchenStage<5||
    s.orderState.includes('ACCEPTED'))return false
  return readBreakfast(null,resume)
 }
 function printImage(info){
  const img=node('img','')
  img.style.background='url("'+info.preview+'") center/cover'
  img.onerror=()=>{img.onerror=null;img.src=info.preview}
  img.alt=info.title;img.loading='lazy';img.src=info.url
  return img
 }
 function display(button){
  const d=data(),key=d.pinned
  button.hidden=!key
  const stamp=key?key+':'+li():''
  if(button.dataset.memory===stamp)return
  button.dataset.memory=stamp
  button.replaceChildren()
  if(!key)return
  const info=BakeryBreakfast.memory(li(),key,d.endings[key])
  button.append(printImage(info))
  button.setAttribute('aria-label',info.title+' · '+tr('앨범','Album','Альбом'))
  button.onclick=()=>{
   home.navigate('collect',6)
   requestAnimationFrame(()=>$('pages')?.querySelector('.morningPrint')?.scrollIntoView({block:'center'}))
  }
 }
 function remembered(){
  if(s.skin!==0||!data().pinned||bakeryDays.week().visits!==0)return ''
  return data().pinned==='a'?tr('볼이 홀쭉해지면 열자!','We open when my cheeks are empty!','Откроем, когда щёчки опустеют!'):
   tr('오늘도 의자 하나 더 꺼낼까?','Another chair today?','Добавим ещё один стул?')
 }
 function prints(el,d){
  if(el.id!=='pages')return
  for(const key of Object.keys(d.endings)){
   const info=BakeryBreakfast.memory(li(),key,d.endings[key])
   const card=node('section','morningPrint'),img=printImage(info)
   const pin=node('button','quiet',key===d.pinned?tr('빵집에 걸어 두었어요','Hanging in the bakery','Висит в пекарне'):tr('빵집에 걸기','Hang in bakery','Повесить в пекарне'))
   pin.disabled=key===d.pinned
   pin.onclick=()=>{if(d===data()){d.pinned=key;save();memories.album();render()}}
   card.append(img,node('b','',info.title),node('p','',info.words),node('small','',info.note),pin)
   el.append(card)
  }
  const preview=node('details','postBook morningNext')
  preview.append(node('summary','',tr('다음 이야기 예고 · 준비 중','Coming stories · In development','Будущие истории · В разработке')))
  for(const [day,...title] of [[14,'봄이의 빵집 지도','Bomi’s bakery map','Карта пекарен Боми'],[21,'달빛 아래 소풍','Moonlight picnic','Пикник под луной'],[30,'빵집의 첫 생일','The bakery’s first birthday','Первый день рождения пекарни']]){
   preview.append(node('p','',tr('영업 '+day+'일째','Shop day '+day,'День работы '+day)+' · '+tr(...title)))
  }
  el.append(preview)
 }
 function archive(el){
  const d=data(),n=d.rows.length
  const box=node('details','postBook toriLog')
  box.append(node('summary','',tr('토리의 일곱 아침','Seven mornings with Tori','Семь утр с Тори')+' · '+n+'/7 · '+tr('영업일','Shop days','Дни работы')))
  const day=bakeryDays.week().day
  // Keep the original album entitlement for players with all seven letters.
  if(unlocked()){
   const entry=window.BakeryBreakfast?.addToAlbum(el,li(),null,button=>{
    if(button.isConnected&&d===data())readBreakfast(button)
   })
   availability(entry,timedOrder())
   if(el.id==='pages'&&tab==='collect'&&entry&&!entry.disabled&&!reading)BakeryBreakfast.warmCover()
   prints(el,d)
  }
  else{
   const invite=node('div','sub breakfastHint')
   const text=node('div',''),stamps=node('div','morningStamps')
   stamps.setAttribute('aria-hidden','true')
   for(let k=1;k<=7;k++)stamps.append(node('span',k<day?'done':k===day?'today':'',k<day?'✓':String(k)))
   text.append(node('b','',tr('보리의 아침 초대장','Breakfast with Barley','Завтрак с Колоском')),
    node('small','',tr('영업 '+day+'일째 · 7일째에 열려요','Shop day '+day+' · Opens on day 7','День работы '+day+' · Откроется на 7-й день')),stamps)
   const portrait=artImage('assets/guests/0-joy.webp?v=bori2')
   portrait.alt=''
   invite.append(portrait,text)
   el.append(invite)
  }
  if(n>0&&n<7){
   const due=data().rows.at(-1)?.shopDay!==bakeryDays.week().day
   const when=due?tr('도착한 답장','Reply received','Ответ получен'):tr('내일의 편지','Tomorrow’s letter','Письмо завтра')
   box.querySelector('summary').append(node('small','replyPreview',when+' · '+tr(...titles[n])))
  }
  if(!n)box.append(node('p','',tr('토리에게 빵을 구워 주면 첫 편지가 도착해요.','Bake for Tori to start her story.','Испеките хлеб для Тори, чтобы начать историю.')))
  d.rows.forEach((r,i)=>{
   box.append(node('b','',(r.shopDay?tr('영업 ','Day ','День ')+r.shopDay:r.date)+' · '+tr(...titles[i])),node('p','',i+1<n||i===6||r.shopDay!==day?reply(i):tr('다음 영업일 아침에 답장이 와요.','Check back next shop morning.','Ответ придёт на следующее утро в пекарне.')))
  })
  el.append(box)
 }
 function reward(body){
  if(todayCount()!==3||!s.fest.batch.third)return
  const b=node('button','quiet dayGift',tr('세 손님 완료 · 선물 화분 보러 가기','Three guests · See your flower pot','Три гостя · Забрать цветы'))
  b.onclick=()=>{$('celebrateClose').click();home.navigate('attic')}
  body.append(b)
 }
 function room(area){
  const d=data(),prev=$('toriGiftButton')
  prev?.remove()
  area.parentElement.querySelector('#toriTomorrow')?.remove()
  if(d.gift<0)return
  const label=()=>d.show?tr('화분 치우기','Put pot away','Убрать цветы'):tr('선물 화분 놓기','Place flower pot','Поставить цветы')
  const b=node('button','quiet',label());b.id='toriGiftButton'
  $('studioRoom').after(b)
  if(todayCount()===3){
   const preview=node('p','')
   preview.id='toriTomorrow'
   const n=d.rows.length
   preview.textContent=tr('세 손님에게 빵을 건넸어요. ','Three guests served. ','Три гостя ушли с хлебом. ')+
    (n>0&&n<7?tr('다음 영업일 토리의 편지 · ','Next shop morning · ','Утреннее письмо · ')+tr(...titles[n]):tr('보리와 잠시 쉬어요.','Rest with Barley.','Отдохните с Колоском.'))
   $('roomItems').after(preview)
  }
  b.onclick=()=>act(()=>{d.show=!d.show})
  if(d.show){
   const pot=itemArt('furniture',d.gift);pot.className='toriPot'
   area.append(pot)
   area.querySelector('.pet')?.addEventListener('click',()=>{
    if(s.skin!==0)return
    const note=area.querySelector('.petNote')
    if(note)note.textContent=tr('같이 물 줄까?','Let’s water it!','Польём вместе?')
   })
  }
 }
 return {clean,active,chapter,due,invitation,request:i=>tr(...wishes[i]),reply,settle,delivery,todayCount,panel,archive,display,remembered,morning,syncReader,reward,room}
})()
