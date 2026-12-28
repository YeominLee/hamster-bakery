// A bake is stored as a short recipe, never a screenshot or translated HTML.
const bakebook=(()=>{
 const tr=(...a)=>a[li()]
 const src=id=>'assets/renewal/'+id+'.webp'
 const chipArt=src('chocolate-chip'),chipThumb=src('chocolate-chip-mini')
 // Tori's tasting card and the chocolate variation share recipe 7 with the butter cookie.
 const chocolateChip=(i,card,flavor)=>i===7&&(card===1||flavor===5)
 const clamp=(n,l,h)=>Math.max(l,Math.min(h,Math.round(n)))
 const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)?
  [clamp(p[0],70,290),clamp(p[1],62,284)]:null
 const cleanMarks=marks=>Array.isArray(marks)?marks.slice(0,10).map(point).filter(Boolean):[]
 const slot=r=>r.card>=7?r.card+3:r.i
 const count=bits=>[1,2,4,8].filter(bit=>bits&bit).length
 const steps=i=>[i===9||i===5?tr('반죽 섞기','Whisk','Взбивание'):t('stage1'),festival.restLabel(i),i===4?tr('뒤집기','Flip','Переворот'):tr('불 조절','Heat','Нагрев'),tr('토핑','Topping','Декор')]
 // The four recorded skills describe quality. The older grade still drives
 // perfect-bake progress and must never be used as an index into this list.
 const ranks=[
  ['일반','Standard','Обычная'],['양호','Good','Хорошая'],['우수','Excellent','Отличная'],
  ['최상급','Exceptional','Превосходная'],['장인의 걸작','Masterpiece','Шедевр мастера']
 ]
 const rank=n=>tr(...ranks[n])
 const skills=n=>tr('손기술 ','Skills ','Навыки ')+n+'/4'
 const quickNote=()=>tr('간편 제작 · 손기술 평가 없음','Quick bake · no skill rating','Быстрая выпечка · без оценки')
 const perfectRule=()=>tr('완벽 제빵 보너스 · 불 조절과 토핑 모두 성공','Perfect bake bonus · get heat and topping right','Бонус за идеальную выпечку · точный нагрев и декор')
 function challenges(i,freeChoice){
  const tips=[
   bakerPath.preparation(i)==='whisk'?tr('초록 구간에서 두 번 휘저어요','Whisk on two green beats.','Дважды взбейте в зелёной зоне.'):tr('초록 구간에서 두 번 밀어요','Swipe on two green beats.','Дважды проведите в зелёной зоне.'),
   tr('성형 후 초록 구간에 다음 단계로','Move on in green after shaping.','Продолжите в зелёной зоне после формовки.'),
   i===4?tr('초록색에 도넛을 뒤집어요','Flip in green.','Переверните в зелёной зоне.'):tr('오븐 바가 초록일 때 불 조절','Set heat when the oven bar reaches green.','Настройте жар в зелёной зоне.'),
   freeChoice?tr('토리의 편지에는 어떤 토핑이든 좋아요','For Tori’s letter, choose any topping.','Для Тори — любой декор.'):
    tr('시간 안에 표시된 토핑 고르기','Choose the shown topping before time runs out.','Успейте выбрать указанный декор.')
  ]
  return steps(i).map((label,j)=>[label,tips[j]])
 }
 function misses(r){
  return r.quick?[]:challenges(r.i,r.freeChoice).filter((_,j)=>!(r.bits&(1<<j)))
 }
 function qualityGuide(){
  const sheet=node('dialog','qualityGuide'),close=node('button','',tr('닫기','Close','Закрыть'))
  const heading=node('h3','',tr('손기술로 정해지는 빵의 품질','How skills set bake quality','Как навыки влияют на качество'))
  sheet.setAttribute('aria-label',heading.textContent)
  const scale=node('div','qualityScale')
  ranks.forEach((_,n)=>{
   const row=node('span',n===4?'mastered':'')
   row.append(node('b','',n+'/4'),node('span','',rank(n)))
   scale.append(row)
  })
  sheet.append(heading,scale,skillHints(challenges(s.kitchenRecipe,tori.active())),
   node('strong','',perfectRule()),node('p','',festival.feverRule()))
  if($('toriChoice')&&!$('toriChoice').hidden&&!tori.active())sheet.append(node('p','',quickNote()))
  sheet.append(close)
  close.onclick=()=>sheet.close()
  sheet.onclose=()=>sheet.remove()
  document.body.append(sheet);sheet.showModal();sheet.scrollTop=0
 }
 function skillHints(rows){
  const list=node('dl','skillHints')
  for(const [skill,tip] of rows)list.append(node('dt','',skill),node('dd','',tip))
  return list
 }
 function qualityText(r){
  const n=count(r.bits)
  return r.quick?quickNote():[rank(n)+' · '+skills(n),...misses(r).map(([skill,tip])=>skill+' · '+tip)].join('\n')
 }
 function result(r,batch,miss){
  const section=node('div','qualityReport')
  if(r.quick){section.append(node('strong','',quickNote()));return section}
  const n=count(r.bits),mark=node('div','skillResult'+(n===4?' mastered':''))
  mark.append(node('strong','qualityName',rank(n)),' ',node('span','',skills(n)))
  if(batch?.extra)mark.append(' ',node('span','',tr('추가 빵 +','Extra pastries +','Доп. хлеб +')+batch.extra))
  if(batch?.postmark)mark.append(' ',node('span','',tr('오늘의 도장 획득','Stamp earned','Печать дня')))
  section.append(mark)
  if(n<4){
   const hints=skillHints(misses(r))
   let heading=tr('놓친 기술 · 다음엔 이렇게','Missed skills · try this next time','Что улучшить в следующий раз')
   if(miss){
    const wanted=finishName(r.i,miss.target)
    const reason=miss.late?tr('토핑 시간 초과','Topping too late','Время вышло'):
     tr('정답은 '+wanted,'Wanted '+wanted,'Нужен декор «'+wanted+'»')
    heading=reason+' · '+tr('놓친 보너스 ','Missed bonus ','Упущено ')+fmt(miss.total)+'\u00a0G'
    const parts=node('div','missedParts')
    for(const [label,value] of miss.parts)parts.append(node('span','',label+' '+fmt(value)+'\u00a0G'))
    hints.prepend(parts)
   }
   if(batch){
    const more=node('details','skillHelp')
    more.append(node('summary','',heading),hints)
    section.append(more)
   }else{
    hints.prepend(node('strong','',heading))
    section.append(hints)
   }
  }
  return section
 }
 function restore(rows){
  const book={}
  for(let k=0;k<14;k++){
   const a=rows?.[k]
   if(!a||!Number.isInteger(a.i)||a.i<0||a.i>=10||!Number.isInteger(a.card)||a.card< -1||a.card>10||
     slot(a)!==k||typeof a.date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(a.date))continue
   book[k]={hand:a.hand===true,ribbon:a.ribbon===true,i:a.i,card:a.card,date:a.date,baker:int(a.baker,0,15),top:int(a.top,-1,2),
    flavor:int(a.flavor,-1,7),grade:int(a.grade,0,2),marks:cleanMarks(a.marks),drop:point(a.drop),
    bits:int(a.bits,0,15),best:int(a.best,0,4),times:int(a.times,1,99999)}
   if(a.quick===true)book[k].quick=true
   if(a.freeChoice===true)book[k].freeChoice=true
  }
  return book
 }
 // Live badges and the final receipt must use the very same four checks.
 function skillBits(d=s.fest.batch){
  return (d.beats===2?1:0)|(d.proof?2:0)|(s.fest.heat===2?4:0)|(d.onTime?8:0)
 }
 function current(){
  const d=s.fest.batch
  return {hand:(d.hand||0)>=shapeGoal(),i:s.kitchenRecipe,card:s.tasting.batch,flavor:s.kitchenRecipe===7&&d.secret?5:s.path.flavor,top:d.topping??-1,baker:growth.worker(),date:day(),
   ...(d.quick&&{quick:true}),...(d.freeChoice&&{freeChoice:true}),
   marks:cleanMarks(d.marks),drop:point(d.drop),grade:d.grade,bits:skillBits(d)}
 }
 function record(){
  if(activeSignature())return
  const r=current(),k=slot(r),old=s.memories.book[k]
  keepsake.record(r)
  r.ribbon=r.hand||!!old?.ribbon
  r.best=Math.max(old?.best||0,count(r.bits))
  r.times=Math.min(99999,(old?.times||0)+1)
  s.memories.book[k]=r
 }
 // Preserve the original sugar / berry / chocolate indices in saves and order scoring.
 const finishes=[
  [["아몬드 슈거","Almond sugar","Миндаль и пудра"],["딸기 커스터드","Berry custard","Клубника и крем"],["초코 디핑","Choc dip","Шоколад"]],
  [["슈거 버터","Sugar butter","Сахар и масло"],["딸기 크림","Berry cream","Клубника и крем"],["초코 너트","Choc nuts","Шоколад и орехи"]],
  [["시나몬 슈거","Cinnamon sugar","Коричный сахар"],["딸기 아이싱","Berry icing","Клубничная глазурь"],["초코 코팅","Choc glaze","Шокоглазурь"]],
  [["아몬드 슈거","Almond sugar","Миндаль и пудра"],["딸기 마블","Berry swirl","Клубника"],["초코 마블","Choc swirl","Шоколад"]],
  [["슈거 펄","Sugar pearls","Жемчужины"],["딸기 크림","Berry cream","Клубника и крем"],["초코 드리즐","Choc drizzle","Шоколад"]],
  [["바닐라 슈거","Vanilla sugar","Ванильный сахар"],["딸기 버터크림","Berry frosting","Клубничный крем"],["초코 무스","Choc mousse","Шоколадный мусс"]],
  [["시나몬 슈거","Cinnamon sugar","Коричный сахар"],["딸기 치즈","Berry cheese","Клубника и сыр"],["초코 치즈","Choc cheese","Шоколад и сыр"]],
  [["슈거 글레이즈","Sugar glaze","Глазурь"],["딸기 크런치","Berry crunch","Клубничный хруст"],["더블 초코","Double choc","Двойной шоколад"]],
  [["카라멜 슈거","Caramel sugar","Карамель"],["딸기 샹티","Berry Chantilly","Клубника и сливки"],["초코 헤이즐넛","Choc hazelnut","Шоколад и фундук"]],
  [["슈거 샹티","Sugar Chantilly","Сладкие сливки"],["딸기 로즈","Berry rose","Клубничная роза"],["초코 가나슈","Choc ganache","Шоколадный ганаш"]]
 ]
 function finishName(i,top){return tr(...finishes[i][top])}
 function garnish(i){return 'assets/finish/'+({5:'cream',7:'chip',9:'berry'}[i])+'.webp'}
 function finishSrc(i,top){return 'assets/finish/'+i+'-'+top+'.webp'}
 function base(r){
  if(chocolateChip(r.i,r.card,r.flavor))return chipArt
  if(r.i===7&&r.marks.length)return src('cookie')
  if(r.i===9&&r.marks.length)return src('shortcake')
  return r.i===0&&r.flavor===5?src('choco'):BREAD_ART[r.i]
 }
 function print(r,product){
  const frame=node('span','keptPastry')
  const finished=!product&&r.top>=0&&r.top<3&&finishes[r.i]
  const image=artImage(finished?finishSrc(r.i,r.top):product||base(r))
  image.className='keptBase'
  image.onerror=()=>{
   image.onerror=null
   const fallback=product||base(r)
   if(image.getAttribute('src')!==fallback)image.src=fallback
   else if(fallback===chipArt)image.src=chipThumb
  }
  frame.append(image)
  if(finished){
   frame.classList.add('artisanFinish')
   frame.dataset.finish=String(r.top)
   frame.setAttribute('role','img')
   frame.setAttribute('aria-label',title(r)+' · '+finishName(r.i,r.top))
   return frame
  }
  if(!product&&[5,7,9].includes(r.i))for(const [x,y] of r.marks){
   const scale=360/({5:273,7:266,9:308}[r.i])
   const img=artImage(garnish(r.i))
   img.className='keptMark';img.onerror=()=>img.remove()
   Object.assign(img.style,{left:(180+(x-180)*scale)/3.6+'%',top:(180+(y-180)*scale)/3.6+'%',width:({5:57,7:36,9:63}[r.i])*scale/3.6+'%'})
   frame.append(img)
  }
  return frame
 }
 function plate(st){
  const art=$('workArt'),prior=art.querySelector('.keptPastry')
  const pin=$('workshop').querySelector('.pinBake')
  const packing=validKitchenOrder()
  if(st!==5||packing||!$('lesson').hidden)pin?.remove()
  if(st<4||cakeStudio.pending()||donutGlaze.pending()){prior?.remove();return}
  const r=current(),product=activeSignature()?$('finishedPic').getAttribute('href'):''
  const key=JSON.stringify([r,product])
  if(st===5&&!packing&&!product&&$('lesson').hidden){
   const saved=s.memories.book[slot(r)]
   if(saved&&(!pin||pin.dataset.key!==key)){
    pin?.remove()
    const choice=pinButton(saved);choice.dataset.key=key
    $('repeatBake').before(choice)
   }
  }
  if(prior?.dataset.key===key)return
  const frame=print(r,product)
  frame.dataset.key=key
  prior?.remove();art.append(frame)
 }
 function scorecard(r){
  const el=node('div','craftScore')
  steps(r.i).forEach((label,i)=>{
   const earned=r.bits&(1<<i)
   const chip=node('span',earned?'earned':'',(earned?'✓ ':'× ')+label)
   el.append(chip)
  })
  return el
 }
 const title=r=>chocolateChip(r.i,r.card,r.flavor)?bakerPath.secretName(7):tastingMenu.label(r.card)||((r.flavor>=0?iname(r.flavor)+' ':'')+name(RECIPES[r.i]))
 function pinButton(r,close){
  const b=node('button','pinBake')
  function update(){
   const chosen=s.memories.display===slot(r)
   b.textContent=chosen?tr('기본 진열로 돌아가기','Restore original display','Вернуть витрину'):tr('내 빵집에 진열하기','Display in my bakery','Поставить на витрину')
   b.setAttribute('aria-pressed',String(chosen))
  }
  b.onclick=()=>{
   if(s.memories.book[slot(r)]!==r)return
   act(()=>{s.memories.display=s.memories.display===slot(r)?-1:slot(r)})
   close?.();home.navigate('bakery')
  }
  update();return b
 }
 function showcase(root){
  const selected=s.memories.book[s.memories.display],stand=root.querySelector('.displayBake')
  const key=JSON.stringify([selected,lang])
  if(stand.dataset.recipe===key)return
  stand.dataset.recipe=key
  stand.hidden=!selected
  stand.replaceChildren()
  if(selected){
   stand.append(print(selected))
   stand.ariaLabel=title(selected)+' · '+tr('앨범 보기','Open album','Открыть альбом')
   stand.onclick=()=>home.navigate('collect',6)
  }
 }
 function album(host){
  const rows=Object.values(s.memories.book).sort((a,b)=>b.date.localeCompare(a.date))
  host.classList.toggle('goldFrame',s.memories.studio.stamps.length>=7)
  const shelf=node('section','bakeShelf')
  const h=node('h3','',tr('함께 구운 빵','Our bakes','Мы испекли')+' · '+rows.length+'/14')
  const grid=node('div','bakeGrid')
  for(const r of rows){
   const b=node('button','bakePrint'),best=r.best??count(r.bits)
   b.classList.toggle('mastered',best===4)
   b.append(print(r),node('b','',title(r)),node('small','',tr('최고 ','Best ','Рекорд ')+best+'/4 · '+rank(best)))
   b.onclick=()=>{
    const viewer=node('dialog','bakeViewer'),close=node('button','quiet',tr('닫기','Close','Закрыть'))
    const label=node('h3','',title(r))
    const byline=growth.nickname(r.baker)+' · '+r.date+' · ×'+r.times
    viewer.setAttribute('aria-label',title(r))
    viewer.append(label,node('small','',byline),print(r),result(r))
    if(!r.quick)viewer.append(scorecard(r))
    viewer.append(pinButton(r,()=>viewer.close()),close)
    close.onclick=()=>viewer.close()
    viewer.onclose=()=>viewer.remove()
    document.body.append(viewer);viewer.showModal();viewer.scrollTop=0
   }
   if(s.memories.display===slot(r))b.append(node('strong','onDisplay',tr('진열 중','On display','На витрине')))
   if(r.ribbon)b.append(node('small','ribbon',tr('손맛 인증','Hand-shaped','Вручную')))
   grid.append(b)
  }
  const missing=node('details','missingBakes')
  missing.append(node('summary','',tr('아직 안 구운 빵','Still to bake','Ещё не испекли')+' · '+(14-rows.length)))
  for(let k=0;k<14;k++)if(!s.memories.book[k])missing.append(node('span','',k<10?name(RECIPES[k]):tastingMenu.label(k-3)))
  shelf.append(h,grid);if(rows.length<14)shelf.append(missing);host.append(shelf)
 }
 function clearReceipt(){
  $('celebrate').classList.remove('breadReceipt')
  $('celebrate').querySelectorAll('.receiptBody,.receiptNext,.receiptHome,.receiptWay,.tourOffer,.tourSpace').forEach(e=>e.remove())
 }
 // Only the amount actually credited belongs here. Do not re-quote after
 // a level, combo, daily gift or weekly reward has changed the player's state.
 function payLabels(tasting){
  return {
   base:tr('기본','Base','Заказ'),hand:tasting?tr('시식 수제 수당','Tasting pay','За дегустацию'):tr('수제 수당','Handmade','Вручную'),
   starter:tr('새내기 수당','New baker bonus','Бонус новичка'),
   topping:tr('토핑','Topping','Декор'),premium:tr('성장·특기','Mastery & skills','Мастерство'),
   skill:tr('완벽 제빵','Perfect bake','Идеал'),fever:tr('피버','Fever','Жар'),
   cake:tr('레어 케이크','Rare cake','Редкий торт'),combo:tr('연속 납품','Streak','Серия'),
   speed:tr('빠른 납품','Speed','Скорость'),tip:tr('VIP 팁','VIP tip','Чаевые VIP')
  }
 }
 function missedBonus(miss,payout){
  if(!miss)return
  // Only show the difference that would actually fit at the gold limit.
  const parts=[]
  let left=miss.room-payout.earned,total=0
  for(const [key,label] of Object.entries(payLabels(false))){
   const amount=Math.min(left,(miss.ideal[key]||0)-(payout[key]||0))
   if(amount<=0)continue
   parts.push([label,amount])
   total+=amount;left-=amount
  }
  return total?{...miss,parts,total}:null
 }
 function breakdown(payout,tasting){
  const split=node('div','receiptSplit')
  const labels=payLabels(tasting)
  let left=payout.earned,capped=false
  for(const [key,label] of Object.entries(labels)){
   const value=payout[key]||0
   const amount=Math.min(left,value)
   if(value>amount)capped=true
   if(!amount)continue
   const part=node('span','')
   part.append(node('small','',label),node('b','',fmt(amount)+' G'))
   split.append(part)
   left-=amount
  }
  if(capped)split.append(node('small','capNote',tr('골드 보유 한도 적용','Gold limit reached','Достигнут лимит золота')))
  return split
 }
 function receipt(o,payout,details){
  const {earned}=payout
  if(!$('lesson').hidden)return
  const modal=$('celebrate'),active=current(),saved=s.memories.book[slot(active)],r=saved||active
  modal.classList.add('breadReceipt')
  // The topping finishes on pointerup. WebKit/Chrome can target the new dialog
  // with the corresponding click. A new pointerdown or keyboard input is always valid.
  const cancel=()=>{
   modal.removeEventListener('click',guard,true)
   window.removeEventListener('pointerdown',cancel,true)
  }
  const guard=e=>{
   cancel()
   if(e.detail){e.preventDefault();e.stopImmediatePropagation()}
  }
  modal.addEventListener('click',guard,true)
  window.addEventListener('pointerdown',cancel,true)
  setTimeout(cancel,700)
  if(modal.dataset.effect!=='fever'){
   if(count(r.bits)===4)set('celebrateTitle',tr('네 기술 모두 성공!','All four mastered!','Все 4 навыка освоены!'))
   else if(r.grade===2)set('celebrateTitle',tr('불 조절과 토핑 성공!','Heat & topping mastered!','Нагрев и декор удались!'))
  }
  $('celebrateIcon').append(print(r))
  const line=$('celebrateText')
  line.replaceChildren()
  const guest=storefront.visitor(o)
  const words=(o.story||guest.name+' · '+tr('잘 먹을게요!','Thank you!','Спасибо!')).split('\n')
  line.append(node('b','',words.shift()))
  for(const [j,word] of words.entries())line.append(node('span',j?'returnLine':'',word))
  const body=node('div','receiptBody')
  const summary=node('div','payLine')
  summary.append(node('b','',bakerPath.dish(o)+' × '+o.qty),node('strong','','+'+fmt(earned)+' G'))
  body.append(summary)
  const batch=s.fest.batch
  const report=result(r,batch,missedBonus(o.missedStarter,payout))
  body.append(report)
  // Keep amounts visible and share one expandable area for tips and rewards.
  const breakdownHost=report
  if(counter.note(o,true))breakdownHost.append(node('strong','revivalResult',counter.note(o,true)))
  const ledger=breakdown(payout,o.tasting)
  breakdownHost.append(ledger)
  // Explain the actual multipliers separately from the per-gold ledger.
  if(payout.fever||payout.cake){
   const factors=[payout.fever&&tr('피버 ×3','Fever ×3','Жар ×3'),payout.cake&&tr('케이크 ×3','Cake ×3','Торт ×3')].filter(Boolean)
   const base=payout.hand+payout.topping+payout.premium+payout.skill
   const final=base+payout.fever+payout.cake
   const exact=base*(payout.fever?3:1)*(payout.cake?3:1)===final&&!ledger.querySelector('.capNote')
   const math=exact?fmt(base)+' G · '+factors.join(' · ')+' = '+fmt(final)+' G':factors.join(' · ')
   breakdownHost.append(node('small','craftFactors',math))
  }
  const note=node('details','receiptDetails')
  note.append(node('summary','',tr('제빵 기록과 보상 보기','Bake details & rewards','Выпечка и награды')))
  if(counter.note(o))note.append(node('small','friendNote',counter.note(o)))
  const milestone=memories.milestone(s.orders)
  if(milestone)note.append(node('strong','receiptGift',milestone))
  const goal=memories.goal()
  note.append(node('small','nextMilestone',tr('다음 목표','Next goal','Дальше')+' · '+goal.title+' · '+goal.progress))
  const label=saved?.times===1?tr('앨범에 저장','In album','В альбоме'):
   tr('최고 ','Best ','Рекорд ')+(saved?.best??count(r.bits))+'/4'
  const notes=[r.i===9&&cakeStudio.rare(),r.hand&&tr('손맛 인증','Hand-shaped','Вручную'),s.fest.batch.postmark&&tr('오늘의 도장 획득','Daily stamp earned','Печать дня'),label].filter(Boolean)
  note.append(node('small','craftNotes',notes.join(' · ')))
  if(!s.fest.batch.quick){
   note.append(scorecard(r),node('small','perfectRule',perfectRule()))
   const bonus=r.bits&2?tr('타이밍 보너스 성공','Timing bonus earned','Бонус за точность получен'):
    tr('추가 빵 보너스 없음','No extra pastry bonus','Без дополнительной выпечки')
   note.append(node('div','riseResult',steps(r.i)[1]+' · '+bonus))
  }
  note.append(node('div','',[...details,$('feverLabel').textContent].filter(Boolean).join('\n')))
  if(home.guest&&s.orders===1)note.append(pocket.button())
  breakdownHost.append(note);tori.reward(body);line.after(body)
  const next=node('button','receiptNext',tr('다음 손님 만나기','Next guest','К следующему гостю'))
  next.onclick=()=>{$('celebrateClose').click();home.navigate('bakery')}
  $('keepBakery').before(next)
  set('celebrateClose',tr('완성한 빵 보기','See my bake','Моя выпечка'))
  cozyNav.receipt()
  const card=modal.querySelector('.celebrate-card')
  // On short screens separate the missing gold from the longer technique tips.
  const help=body.querySelector('.skillHelp')
  if(help){
   const summary=note.querySelector('summary')
   const parts=help.querySelector('.missedParts')
   // Give one practical tip without making the player open a second panel.
   const tip=help.querySelector('dd')?.textContent
   summary.textContent=tip&&!parts?tr('다음엔 · ','Next time · ','Совет · ')+tip:
    tr('제빵 팁과 보상 보기','Baking tips & rewards','Советы и награды')
   summary.after(help.querySelector('.skillHints'))
   if(parts)help.append(parts)
   else help.remove()
  }
  card.scrollTop=0
  next.focus({preventScroll:true})
 }
 return {title,chipArt,chipThumb,chocolateChip,print,current,skillBits,garnish,finishSrc,finishName,restore,record,plate,receipt,showcase,album,cleanMarks,point,clearReceipt,src,qualityGuide,qualityText,result}
})()
