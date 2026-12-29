// Local rewards live in the active save, including when switching accounts.
const festival=(()=>{
 const tr=(...a)=>a[li()]
 const titles=[
  ['불꽃 제빵사','Fire baker','Мастер огня'],['베이커리 단장','Team captain','Капитан пекарни'],
  ['배달의 달인','Delivery ace','Мастер доставки'],['오븐 명장','Oven master','Мастер печи'],
  ['거리의 랜드마크','Local legend','Легенда города'],['레시피 수집가','Recipe collector','Знаток рецептов'],
  ['황금 손길','Golden touch','Золотые руки'],['새벽의 단골','Early bird','Ранняя пташка'],
  ['일곱 빛깔 파티셰','Seven-star pâtissier','Кондитер семи звёзд'],['햄찌의 단짝','Baker’s best friend','Лучший друг']
 ]
 const batch=()=>({marks:[],start:0,beats:0,cycle:-1,rise:0,proof:false,secret:false,temp:0,grade:-1,extra:0,found:false})
 const fresh=()=>({tickets:0,festivalDay:false,title:-1,trim:false,gift:0,heat:0,chain:0,fever:0,batch:batch()})
 function restore(a,b){
  const v=a.fest||{}
  b.fest={tickets:int(v.tickets,0,15),festivalDay:v.festivalDay===true,title:Number.isInteger(v.title)?int(v.title,-1,9):-1,trim:v.trim===true,gift:int(v.gift),heat:int(v.heat,0,2),chain:int(v.chain,0,2),fever:int(v.fever,0,2)}
  if(!owns(b,b.fest.title))b.fest.title=-1
  const q=v.batch||{},d=b.fest.batch=batch()
  d.baker=q.baker
  // In-progress introductory cakes baked before build 60 keep the quoted rate.
  // Never carry that exception into a retry, another ticket or a new batch.
  if(b.kitchenRecipe===9&&b.activeOrder>=0&&b.tasting.batch===2&&b.kitchenStage<5)
   d.tastingRate=q.tastingRate===true
  d.quick=b.kitchenRecipe!==9&&q.quick===true&&[2,3].includes(b.kitchenStage)&&b.activeOrder>=0&&b.calm[b.activeOrder]&&b.tasting.batch<7&&b.tasting.regulars[b.activeOrder]<0&&!!b.memories.book[b.kitchenRecipe]
  if(b.kitchenRecipe>=0){
   d.secret=q.secret===true&&b.activeOrder===-1&&!b.signatureTarget&&b.path.mastery[b.kitchenRecipe]>0
   if(b.kitchenStage>=1){
    d.start=int(q.start,0,Date.now())
    d.beats=int(q.beats,0,2)
    d.cycle=Number.isInteger(q.cycle)?int(q.cycle,-1,1e8):-1
   }
   if(b.kitchenStage>=2){d.rise=int(q.rise,0,Date.now());d.hand=int(q.hand,0,6);d.marks=bakebook.cleanMarks(q.marks)}
   cakeStudio.restore(q,b,d)
   donutGlaze.restore(q,b,d)
   counterHall.restore(q,b,d)
   if(d.front&&[0,1,2].includes(q.preference))d.preference=q.preference
   if(b.kitchenStage>=3){d.proof=q.proof===true;d.temp=int(q.temp,0,300)}
   if(b.kitchenStage===5&&Number.isInteger(q.grade)){
    d.topping=Number.isInteger(q.topping)?int(q.topping,-1,2):-1;d.grade=int(q.grade,-1,2);d.extra=int(q.extra,0,4);d.found=q.found===true
    d.earnedXP=int(q.earnedXP,0,11)
    d.onTime=q.onTime===true;d.drop=bakebook.point(q.drop)
    if(q.quick===true&&b.kitchenRecipe!==9)d.quick=true
    if(q.freeChoice===true)d.freeChoice=true
   }
  }
  return b
 }
 function owns(a,i){return i===9?a.path.step>=6:i===8?a.fest.festivalDay:a.claimedAchievements.includes(i)}
 const label=i=>titles[i][li()]
 const day7=()=>tr('7일마다 햄찌 해금 50% 할인권과 금빛 테두리·칭호를 받아요. 도전과제 완료 후 사용할 수 있어요.','Every 7 days: 50% off one baker after completing their goal, a gold frame and a title.','Каждые 7 дней — скидка 50% на хомячка после выполнения цели, рамка и титул.')
 const cash=()=>Math.max(10000,ROOM_COST[s.room-1]||0)
 function checkIn(now=new Date(),roll=Math.random()){
  const date=day(now)
  if(s.checkDate>=date||!markOnce('attendance',date))return false
  const y=new Date(now);y.setDate(y.getDate()-1)
  s.streak=s.checkDate===day(y)?s.streak+1:1
  s.checkDate=date
  s.v4.lastCheckGold=gold(20+Math.min(s.streak-1,6)*10)
  const f=s.fest,week=s.streak%7===0
  friendAlbum.earn(s)
  let extra=0,prize=''
  if(week){
   if(!f.festivalDay){f.title=8;f.trim=true}
   f.festivalDay=true
   if(s.unlockedSkins.length+f.tickets<FRIENDS.length){
    f.tickets++
    prize=tr('햄찌 해금 50% 할인권 · 출석 화면에서 사용','50% baker voucher · Redeem at check-in','Скидка 50% · календарь')
   }else extra=cash()
  }
  const surprise=Math.max(10,Math.round(10*s.room*s.room*[1,2,5][Math.min(2,Math.floor(roll*3))]))
  f.gift=gold(extra+surprise)
  const stamp=journal.checkIn()
  xp(10);msg('reward')
  const milestone=stamp?'\n'+tr('도장 30개','30 stamps','30 отметок')+' · +'+fmt(stamp)+' G':''
  showCelebrate(week?'👑':'🎁',tr('연속 출석 ','Day ','День ')+s.streak,tr('기본 ','Base ','База ')+fmt(s.v4.lastCheckGold)+' G · '+tr('깜짝 보상 ','Surprise ','Сюрприз ')+fmt(f.gift)+' G '+prize+milestone)
  return true
 }
 function redeem(id){
  const f=s.fest
  if(!f.tickets)return false
  if(s.unlockedSkins.length===FRIENDS.length){
   if(s.gold>LIMIT-cash())return false
   gold(cash())
  }else{
   if(!Number.isInteger(id)||!FRIENDS[id]||s.unlockedSkins.includes(id))return false
   const offer=friendAlbum.offer(id)
   if(!offer?.eligible||!spend(offer.price))return false
   s.unlockedSkins.push(id);growth.recruit(id);s.skin=id
  }
  f.tickets--;sound('reward');return true
 }
 function calendar(){
  const f=s.fest,root=$('v4Calendar'),today=s.checkDate===day(),y=new Date()
  y.setDate(y.getDate()-1)
  const completed=today?(s.streak-1)%7+1:s.checkDate===day(y)?s.streak%7:0
  root.replaceChildren()
  for(let i=1;i<=7;i++){
   const c=node('span','v4-day'+(i<=completed?' done':''))
   c.append(node('small','',tr(i+'일차','Day '+i,'День '+i)),node('b','',i<=completed?'✓':i===7?'★':'?'))
   root.append(c)
  }
  const box=$('giftChoices')
  journal.calendar(root)
  set('daySeven',day7()+' '+tr('모두 해금하면 추가 ','All unlocked? Extra ','Если открыты все, бонус ')+fmt(cash())+' G')
  box.replaceChildren()
  if(today&&f.gift)box.append(node('strong','',tr('오늘의 깜짝 보상 ','Today’s surprise ','Сюрприз дня ')+fmt(f.gift)+' G'))
  if(!f.tickets)return
  const sel=node('select','wide'),btn=node('button','buy wide')
  sel.setAttribute('aria-label',t('staffAlbum'))
  FRIENDS.forEach((r,i)=>{if(!s.unlockedSkins.includes(i))sel.add(new Option(name(r),String(i)))})
  const all=!sel.options.length
  box.append(node('h3','',tr('해금 할인권 × ','Vouchers × ','Купоны × ')+f.tickets))
  if(!all)box.append(sel)
  const update=()=>{
   if(all){btn.textContent='+'+fmt(cash())+' G';return}
   const deal=friendAlbum.offer(Number(sel.value))
   btn.textContent=(deal.eligible?tr('50% 할인 해금','Unlock −50%','Открыть −50%'):tr('목표 필요 · ','Goal required · ','Нужна цель · ')+deal.goal)+' · '+fmt(deal.price)+' G'
   btn.disabled=!deal.eligible
  }
  sel.onchange=update;update()
  btn.onclick=()=>{
   if(f!==s.fest)return
   const id=Number(sel.value)
   if(!all&&s.gold<friendAlbum.offer(id).price){alert(tr('골드가 부족해요.','Not enough gold.','Не хватает золота.'));return}
   if(all||confirm(name(FRIENDS[id])+' · '+btn.textContent+'?'))act(()=>redeem(id))
  }
  box.append(btn)
 }
 function display(){
  const f=s.fest
  $('scene').classList.toggle('festivalFrame',f.festivalDay&&f.trim)
  const badge=$('wornTitle')
  const personal=growth.named(s.skin)
  badge.toggleAttribute('hidden',!personal&&f.title<0)
  if(!badge.hidden)set('wornTitle',personal?growth.title(s.skin):label(f.title))
 }
 function wardrobe(){
  const box=$('titleShelf'),f=s.fest
  box.replaceChildren(node('h3','',tr('칭호와 장식','Titles & trim','Титулы и декор')))
  const sel=node('select','wide')
  sel.setAttribute('aria-label',box.firstChild.textContent)
  sel.add(new Option(tr('칭호 숨기기','No title','Без титула'),'-1'))
  titles.forEach((_,i)=>{if(owns(s,i))sel.add(new Option(label(i),String(i)))})
  sel.value=String(f.title)
  sel.onchange=()=>act(()=>{const i=Number(sel.value);if(i===-1||owns(s,i)){
   f.title=i
   if(s.crew[s.skin])s.crew[s.skin].title=false
  }})
  box.append(sel)
  if(f.festivalDay){
   const toggle=node('button','quiet wide',tr('금빛 테두리','Gold frame','Золотая рамка')+(f.trim?' ✓':''))
   toggle.setAttribute('aria-pressed',String(f.trim))
   toggle.onclick=()=>act(()=>{f.trim=!f.trim})
   box.append(toggle)
  }
 }
 const target=()=>s.fest.batch.preference>=0?s.fest.batch.preference:((s.kitchenRecipe+Math.floor(s.kitchenReadyAt/1000))%3)
 const beginnerSeconds=4
 const windowMs=(grant=bakerPath.activeStarter())=>s.kitchenRecipe===9?5000:
  (grant?beginnerSeconds*1000:Math.max(1200,2200-s.kitchenRecipe*100))+growth.workPower(2)*150
 // The regular knead/oven controls always advance. A well-timed action adds
 // stock at the single finishWork settlement, never from an animation.
 function rhythm(now){
  const elapsed=Math.max(0,now-s.fest.batch.start)
  const period=1400-s.kitchenRecipe*30
  return {cycle:Math.floor(elapsed/period),ratio:(elapsed%period)/period}
 }
 const beatZone=[.36,.70]
 function knead(now){
  const d=s.fest.batch
  if(!d.start)d.start=now
  const {cycle,ratio}=rhythm(now)
  if(d.beats<2&&cycle!==d.cycle&&ratio>=beatZone[0]&&ratio<=beatZone[1]){
   d.cycle=cycle;d.beats++
   if(d.beats===2)sound('reward')
  }
 }
 // Keep one saved clock for all recipes. Only yeast dough expands here.
 const restKind=i=>i===6?'boil':i===5||i===9?'preheat':i===7||i===8?'chill':'proof'
 const fryTitle=()=>tr('도넛 튀기는 중','Frying doughnut','Жарим пончик')
 function restLabel(i,short=false){
  switch(restKind(i)){
   case 'boil':return tr('데치기','Boil','Варка')
   case 'preheat':return tr('예열','Preheat','Разогрев')
   case 'chill':return short?tr('냉장','Chill','Холод'):tr('냉장 숙성','Chill','Охлаждение')
   default:return short?tr('발효','Rise','Рост'):tr('발효','Proof','Расстойка')
  }
 }
 const riseRatio=now=>(now-s.fest.batch.rise)/(3000+s.kitchenRecipe*100)
 function riseZone(){
  const margin=growth.workPower(7)*.02
  return [.53-margin,.84+margin]
 }
 function proof(now){
  const d=s.fest.batch,r=riseRatio(now),[lo,hi]=riseZone()
  d.proof=!!d.rise&&r>=lo&&r<=hi
 }
 function bonusBread(correct){
  const d=s.fest.batch
  return Number(d.beats===2)+Number(d.proof)+(d.secret&&correct?2:0)
 }
 function assess(correct,skilled,capacity){
  const d=s.fest.batch
  const heat=s.fest.heat===2
  // Remember the story exception before the delivery advances Tori's chapter.
  if(tori.active())d.freeChoice=true
  d.grade=skilled?2:correct||heat||d.beats===2||d.proof?1:0
  d.extra=Math.min(bonusBread(correct),Math.max(0,capacity))
  d.found=skilled&&!bakerPath.variant(s.kitchenRecipe)
  return d.extra
 }
 function progressNote(){
  const d=s.fest.batch
  const unlock=d.found&&tr('새 레시피 · ','New recipe · ','Новый рецепт · ')+bakerPath.secretName(s.kitchenRecipe)
  const baker=growth.worker()
  const experience=d.earnedXP&&growth.nickname(baker)+' Lv.'+growth.level(baker)+' · +'+d.earnedXP+' XP'
  return [unlock,experience].filter(Boolean).join('\n')
 }
 function quality(){
  const d=s.fest.batch
  if(d.grade<0)return ''
  return [bakebook.qualityText(bakebook.current()),d.extra>0&&tr('추가 빵 +','Extra pastries +','Ещё булочек +')+d.extra,progressNote()].filter(Boolean).join('\n')
 }
 function deliverySummary(o,payout,perfect,skilled,hot){
  const {earned,tip}=payout
  const title=hot?tr('피버! 수제 수당 ×3','FEVER! Handmade ×3','ЖАР! Доплата ×3'):
   skilled?tr('완벽한 납품','Perfect delivery','Идеальный заказ'):t('orderDone')
  const lines=[
   o.story,memories.milestone(s.orders),
   bakerPath.dish(o)+' × '+o.qty+' · +'+fmt(earned)+' G',
   tr('기본 ','Base ','База ')+fmt(o.reward)+tr(' + 보너스 ',' + bonus ',' + бонус ')+fmt(earned-o.reward)+' G',
   tip&&tr('VIP 팁 포함 ','Includes VIP tip ','Включая чаевые VIP ')+fmt(tip)+' G',
   quality()
  ]
  showCelebrate(perfect?'🏆':'🥐',title,lines.filter(Boolean).join('\n'),hot?'fever':skilled?'perfect':'')
   if(!$('celebrate').hidden){
    const portrait=artImage(counter.portrait(o,true))
    portrait.loading='eager'
    portrait.className='deliveryGuest'
    $('celebrateIcon').replaceChildren(portrait)
    drawChain()
    bakebook.receipt(o,payout,[skilled&&bakerPath.badge(o.i),progressNote()])
    home.offerInstall()
   }
 }
 // The overlay, touch targets and score use the same windows, including worker bonuses.
 function cue(now){
  const st=s.kitchenStage,d=s.fest.batch
  if(s.kitchenRecipe<0||d.quick)return null
  let progress,zone,done
  if(st===1){
   const {cycle,ratio}=rhythm(now)
   progress=ratio;zone=beatZone;done=d.beats>=2
   if(!done&&cycle===d.cycle)return {st,progress,lo:zone[0],hi:zone[1],ready:false,done}
  }else if(st===2&&s.kitchenHits>=shapeGoal()){
   progress=riseRatio(now);zone=riseZone()
   done=!d.rise||progress>zone[1]
  }else if(st===3&&s.job?.mode==='special'){
   progress=ovenRatio(s.job,now);zone=heatZone(s.job)
   done=!!s.fest.heat||progress>zone[1]
  }else return null
  const [lo,hi]=zone
  return {st,progress,lo,hi,done,ready:!done&&progress>=lo&&progress<=hi}
 }
 function timing(c){
  const box=$('timingZone'),d=s.fest.batch
  box.hidden=!c||c.st===3||!$('lesson').hidden
  if(box.hidden)return
  const {progress,lo,hi,done,ready}=c,beat=c.st===1
  if(box.dataset.phase!==(beat?'beat':'rise')||box.dataset.lo!==String(lo)){
   box.dataset.lo=lo
   box.style.setProperty('--start',lo*100+'%')
   box.style.setProperty('--stop',hi*100+'%')
  }
  box.classList.toggle('onBeat',ready)
  box.dataset.phase=beat?'beat':'rise'
  $('timingMeter').hidden=beat&&done
  $('timingMeter').classList.toggle('elapsed',!beat&&done)
  $('timingNeedle').style.left=(done?100:Math.max(0,Math.min(1,progress))*100)+'%'
  if(beat){
   const hint=tr('초록에 반죽 · 두 박자 +1','Knead in green · 2 beats +1','Месите на зелёном · 2 такта +1')+' ('+d.beats+'/2)'
   set('timingHint',done?tr('리듬 성공 · 빵 +1','On beat · +1 pastry','В такт · +1'):hint)
   return !done
  }
  const phase=restLabel(s.kitchenRecipe)
  const fry=s.kitchenRecipe===4
  const hint=done?fry?tr('보너스 종료 · 바로 튀겨요','Bonus over · fry anytime','Бонус окончен · можно жарить'):tr('보너스 종료 · 그대로 구워요','Bonus over · bake anytime','Бонус окончен · можно печь'):
   ready?fry?tr('지금 튀기면 도넛 +1개!','Fry now for +1 doughnut!','Жарьте сейчас за +1 шт.!'):tr('지금 구우면 빵 +1개!','Bake now for +1 pastry!','В печь сейчас за +1 шт.!'):
   tr('초록에서 빵이나 바를 톡! +1개','Tap bread or bar in green · +1','На зелёном нажмите хлеб или шкалу · +1')
  set('timingHint',phase+' · '+hint)
  return !done
 }
 function results(){
  const d=s.fest.batch,i=s.kitchenRecipe,box=$('batchNote')
  let guide=$('qualityHelp')
  if(!guide){
   guide=node('button','quiet')
   guide.id='qualityHelp'
   guide.setAttribute('aria-haspopup','dialog')
   guide.onclick=bakebook.qualityGuide
   $('clearMix').after(guide)
  }
  guide.hidden=i<0||s.kitchenStage!==0||!$('lesson').hidden
  if(!guide.hidden)set('qualityHelp',tr('품질 기준','Quality guide','Качество'))
  const done=s.kitchenStage===5&&d.grade>=0
  box.hidden=!done
  if(done){
   const r=bakebook.current()
   const notes=[progressNote(),!d.quick&&bakerPath.badge(i)].filter(Boolean).join(' · ')
   const key=JSON.stringify([lang,r.i,r.bits,d.quick,d.freeChoice,d.extra,d.postmark,notes])
   if(box.dataset.key!==key){
    box.dataset.key=key
    box.replaceChildren(bakebook.result(r,d),node('div','',notes))
   }
  }
  const b=$('secretMix')
  b.hidden=i<0||s.kitchenStage!==0||s.activeOrder>=0||!!activeSignature()||!bakerPath.variant(i)
  if(!b.hidden){
   b.disabled=s.mix.some(Boolean)||!!s.job
   b.setAttribute('aria-pressed',String(d.secret))
   set('secretMix',(d.secret?'✓ ':'')+bakerPath.secretName(i)+' · '+tr('토핑 정답 +2','Right topping +2','Верный декор +2'))
  }
 }
 function toggleSecret(){
  if(s.kitchenStage!==0||s.job||s.activeOrder>=0||activeSignature()||s.mix.some(Boolean)||!bakerPath.variant(s.kitchenRecipe))return false
  s.fest.batch.secret=!s.fest.batch.secret
  return true
 }
 // Cake and doughnut have their own decorating steps. Only a direct oven
 // handoff needs a pause. The saved oven deadline still determines the target.
 const toppingDelay=()=>s.fest.batch.quick||[4,9].includes(s.kitchenRecipe)?0:500
 const toppingDeadline=grant=>s.kitchenReadyAt+toppingDelay()+windowMs(grant)
 // Only full hand-baked customer orders. Free bakes, the first lesson,
 // express jobs and story choices stay forgiving. A late correct pick still saves it.
 function atRisk(now=Date.now()){
  return s.kitchenStage===4&&s.fest.heat!==2&&!!s.fest.batch.front&&!s.fest.batch.quick&&
   validKitchenOrder(now)&&!trainingBatch()&&!tori.active()&&!activeSignature()
 }
 function finishPanel(){
  const panel=$('finishChoices'),ready=s.kitchenReadyAt
  panel.hidden=s.kitchenStage!==4||cakeStudio.pending()||donutGlaze.pending()
  const result=$('ovenResult')
  $('workshop').classList.toggle('directFinish',(s.kitchenStage===3||s.kitchenStage===4)&&!!toppingDelay())
  result.hidden=panel.hidden||!toppingDelay()
  if(!result.hidden)set('ovenResult',s.fest.heat===2
   ?tr('불 조절 성공 · 빵 +1개','Perfect heat · +1 pastry','Точный нагрев · +1 к выпечке')
   :atRisk()?tr('불 조절을 놓쳤어요','Heat missed','Нагрев упущен'):tr('빵이 다 구워졌어요!','Fresh from the oven!','Выпечка готова!'))
  const key=lang+':'+ready+':'+s.kitchenRecipe
  if(!panel.hidden&&panel.dataset.key===key&&panel.childElementCount)return
  panel.dataset.key=key
  panel.replaceChildren()
  if(panel.hidden)return
  ;[0,1,2].forEach(i=>{
   const b=node('button','quiet',bakebook.finishName(s.kitchenRecipe,i))
   b.onclick=e=>{if(!b.disabled&&b.isConnected&&s.kitchenReadyAt===ready)act(()=>finishWork(Date.now(),i,e?.drop))}
   workbench.topping(b,i)
   panel.append(b)
  })
  workbench.armFinish(toppingDelay())
 }
 // Give the first guided, untimed bake a short, visible pause at the
 // centre of the green band. Move both timestamps together so the normal
 // oven, art, save and scoring clocks agree. Never pause offline progress.
 let lessonJob,lessonUntil
 function holdLesson(now){
  const j=s.job
  if(j?.mode!=='special'||s.kitchenStage!==3||s.fest.heat||!s.calm[s.activeOrder]||
    s.fest.batch.quick||!bakeCoach.active()||document.hidden||!document.body.classList.contains('bakingPage')||
    now>=j.end||now-s.lastUpdated>600)return
  const middle=j.start+Math.round((j.end-j.start)*.75)
  if(now<middle)return
  if(lessonJob!==j){lessonJob=j;lessonUntil=middle+2800}
  const shift=Math.min(now,lessonUntil)-middle
  if(shift>0){j.start+=shift;j.end+=shift}
 }
 function ovenRatio(j,now){
  const r=(now-j.start)/(j.end-j.start)
  return j===lessonJob&&now<lessonUntil&&!s.fest.heat&&bakeCoach.active()?Math.min(.75,r):r
 }
 function heatZone(j) {
  const portion=Math.min(.5,Math.min(.48,Math.max(.18,650/(j.end-j.start)))+.04*growth.workPower(12))
  return [.75-portion/2,.75+portion/2]
 }
 const ovenTarget=i=>[195,230,215,180,175,170,210,165,190,160][i]
 const degrees=(j,r)=>Math.round(ovenTarget(j.i)+(r-.75)*100)
 function controlHeat(now=Date.now()){
  const j=s.job
  if(s.fest.batch.quick||s.kitchenStage!==3||j?.mode!=='special'||s.fest.heat||now<j.start||now>=j.end)return false
  const [start,end]=heatZone(j),ratio=ovenRatio(j,now)
  s.fest.batch.temp=degrees(j,ratio)
  s.fest.heat=ratio>=start&&ratio<=end?2:1
  sound(s.fest.heat===2?'reward':'tap')
  return true
 }
 // Count completed batches rather than wall time so reading orders costs no fever.
 function finishChain(skill,preview=false){
  const f=s.fest
  if(preview)return skill&&(f.fever>0||f.chain>=2)
  if(!skill){f.chain=f.fever=0;return false}
  if(f.fever){f.fever--;return true}
  if(++f.chain<3)return false
  f.chain=0;f.fever=2
  return true
 }
 const feverRule=()=>tr('완벽 제빵 3연속부터 3회 동안 피버! 수제 수당 3배, 빵 +2개. 실패하면 초기화돼요.',
  'Fever starts on your third perfect bake in a row. Get triple handmade pay and 2 extra pastries for 3 batches. A miss resets it.',
  'С третьей идеальной выпечки подряд — жар на 3 партии. Доплата ×3 и +2 булочки. Ошибка сбрасывает серию.')
 function drawChain(){
  const {chain,fever}=s.fest,box=$('feverMeter')
  box.classList.toggle('hot',!!fever)
  set('feverLabel',fever?tr('피버 ×3 · 남은 횟수 ','FEVER ×3 · Batches left ','ЖАР ×3 · Осталось ')+fever:
   tr('완벽 제빵 ','Perfect bakes ','Идеальная выпечка ')+chain+' / 3')
  Array.from($('feverDots').children).forEach((dot,i)=>dot.classList.toggle('lit',i<(fever||chain)))
  set('feverRule',tr('초록에서 불 조절하고 제시간에 토핑을 맞히면 완벽 제빵! ',
   'A perfect bake needs green heat and the right topping on time. ',
   'Для идеальной выпечки нужны нагрев в зелёной зоне и верный декор вовремя. ')+feverRule())
 }
 // Refresh only the visible timing cues between the 150 ms simulation ticks.
 // Tap scoring and save restoration use the same absolute timestamps.
 let frame=0,lastFrame=0
 function refreshCue(timestamp){
  frame=0
  if(document.hidden||!home.active||!document.body.classList.contains('bakingPage'))return
  if(timestamp-lastFrame<32){frame=requestAnimationFrame(refreshCue);return}
  lastFrame=timestamp
  timer(Date.now())
 }
 function timer(now){
  const stage=s.kitchenStage
  const signal=cue(now),moving=timing(signal)
  bakeCoach.paint(signal)
  const heat=$('heatControl'),meter=$('workProgress')
  if(!frame&&document.body.classList.contains('bakingPage')&&!document.hidden&&
    (stage===3||moving))frame=requestAnimationFrame(refreshCue)
  heat.hidden=stage!==3||!!s.fest.batch.quick
  meter.classList.toggle('timedBake',stage===3)
  if(stage===3&&s.job?.mode==='special'){
   const [start,end]=heatZone(s.job)
   meter.style.setProperty('--from',start*100+'%')
   meter.style.setProperty('--to',end*100+'%')
   heat.disabled=!!s.fest.heat
   const j=s.job,ratio=ovenRatio(j,now)
   $('workBar').style.width=Math.max(0,Math.min(100,ratio*100))+'%'
   const temp=s.fest.batch.temp||degrees(j,ratio)
   const range=degrees(j,start)+'–'+degrees(j,end)+'°C'
   heat.classList.toggle('idealHeat',!!signal?.ready)
   const flip=j.i===4
   const success=flip?tr('뒤집기 성공 · 도넛 +1','Perfect flip · +1','Точный переворот · +1'):tr('불 조절 성공 · 빵 +1','Perfect heat · +1 pastry','Верный жар · +1')
   const action=flip?tr('뒤집기 ','Flip ','Перевернуть '):tr('불 조절 ','Set heat ','Нагрев ')
   set('heatControl',temp+'°C · '+(s.fest.heat===2?success:s.fest.heat?tr('구간을 놓쳤어요','Missed the zone','Мимо зоны'):action+range))
  }
  const box=$('freshTiming')
  box.hidden=stage!==4||!!s.fest.batch.quick||cakeStudio.pending()||donutGlaze.pending()
  const risk=!box.hidden&&atRisk(now)
  box.classList.toggle('atRisk',risk)
  if(box.hidden)return
  if(tori.active()){set('freshTiming',tr('정답은 없어요 · 토핑에 따라 편지가 달라져요','Any topping · your choice changes the letter','Любой декор изменит письмо'));return}
  const pick=target(),grant=bakerPath.activeStarter()
  const left=Math.max(0,toppingDeadline(grant)-now)
  const time=(Math.min(left,windowMs(grant))/1000).toFixed(1)+tr('초','s',' с')
  const bonus=grant&&left?' · +'+grant+' G · '+time:''
  if(risk){
   const topping=bakebook.finishName(s.kitchenRecipe,pick)
   const loss=shopRep.loss()
   const rescue=grant&&!left
    ?tr('보너스 종료 · '+topping+'로 살려요','Bonus expired · '+topping+' still saves it','Бонус истёк · спасёт декор «'+topping+'»')
    :tr(topping+' 토핑으로 살려요','Save it with '+topping,'Спасите выпечку · '+topping)+bonus
   set('freshTiming',rescue+'\n'+
    tr('다른 선택은 실패 · 0 G','Other choices fail · 0 G','Иначе провал · 0 G')+(loss?tr(' · 평판 −',' · Rep −',' · реп. −')+loss:''))
   return
  }
  const wanted=left&&s.fest.batch.preference>=0?sundown.clue(pick):bakebook.finishName(s.kitchenRecipe,pick)
  if(grant){
   const expired=tr('시간 초과 · 새내기 수당 없음','Too late for the new baker bonus','Время вышло · без бонуса новичка')
   set('freshTiming',left?wanted+bonus:expired+' · '+wanted)
  }else set('freshTiming',tr('토핑 선택 · ','Topping · ','Добавка · ')+wanted+' · '+(left?time:t('freshMiss')))
 }
 const effects={
  timeout:[4,'·','#97776b'],
  practice:[7,'✧','#a97642'],
  bronze:[12,'✦','#bb5829'],
  silver:[18,'✧✦','#497ca3'],
  gold:[28,'✦✧★','#d88909'],
  perfect:[24,'✧✦','#b46c15'],
  fever:[22,'✦✧','#ee5112']
 }
 function burst(root,kind){
  const [count,marks,color]=effects[kind]
  const card=root.parentElement
  card.style.setProperty('--accent',color)
  card.querySelector('.sparkles').textContent=kind==='timeout'?'· · ·':marks[0]+'  '+marks[marks.length-1]+'  '+marks[0]
  root.replaceChildren()
  for(let i=0;i<count;i++){
   const a=node('b','',marks[i%marks.length])
   const angle=(i/count)*Math.PI*2
   a.style.setProperty('--x',Math.round(Math.cos(angle)*(32+i%3*5))+'%')
   a.style.setProperty('--y',Math.round(Math.sin(angle)*60)+'px')
   a.style.animationDelay=(i%7)*.07+'s'
   a.style.fontSize=(12+i%4*3)+'px'
   root.append(a)
  }
 }
 return {restKind,restLabel,fryTitle,ovenTarget,holdLesson,ovenRatio,atRisk,batch,cue,knead,proof,bonusBread,assess,quality,deliverySummary,results,toggleSecret,burst,finishChain,drawChain,feverRule,controlHeat,fresh,restore,checkIn,redeem,calendar,wardrobe,display,label,target,finishPanel,timer,windowMs,beginnerSeconds,toppingDeadline,tr}
})()
