// A single clock and scoring model for rehearsals and ranked rounds.
// Only complete strokes and heat checkpoints persist. Never persist a live pointer.
const championship=(()=>{
 const tr=(...a)=>a[li()],recipe=c=>COMPETITIONS[c.i][12],tier=c=>COMPETITIONS[c.i][4]
 const practice=()=>tr('무료 연습','Free practice','Тренировка')
 const title=c=>name(RECIPES[recipe(c)])
 const jobs=c=>[tr('계량','Weigh','Меры'),recipe(c)===9?tr('휘핑','Whisk','Взбить'):tr('반죽','Mix','Замес'),tr('성형','Shape','Форма'),recipe(c)===4?tr('튀김','Fry','Жарка'):tr('굽기','Bake','Печь'),tr('장식','Finish','Декор')]
 function restore(c){
  return {icing:int(c.icing,-1,2),piped:int(c.piped,0,4),practice:c.practice===true,heat:int(c.heat,0,2),loss:int(c.loss,0,350),
   mixLoss:int(c.mixLoss,0,600),shapingLoss:int(c.shapingLoss,0,600),beatAt:int(c.beatAt||c.start,c.start,c.due),early:c.early===true}
 }
 // Draw the same guide after a reload. Mix the high bits to avoid alternating answers.
 function side(c){
  let seed=(c.start|0)^Math.imul(c.hits+7,0x9e3779b1)^c.i
  seed=Math.imul(seed^(seed>>>16),0x85ebca6b)
  return (seed^(seed>>>13))&1
 }
 function rhythm(c,now){
  const period=1940-tier(c)*36
  const phase=((now-(c.beatAt||c.start))%period+period)%period/period
  const goal=[.47,.66,.35,.55,.39,.62][(c.hits+c.i)%6],half=.195-tier(c)*.005
  return {x:1-Math.abs(phase*2-1),goal,half}
 }
 function checkpoints(c){
  // Time scaled like the normal kitchen. Cake layers bake undisturbed.
  const i=recipe(c)
  if(i===4)return [[.48,tr('도넛 뒤집기','Turn the donut','Перевернуть')]]
  if(i===1)return [[.37,tr('증기 빼기','Vent steam','Выпустить пар')]]
  if(i===8)return [[.55,tr('가장자리 덮기','Shield crust','Прикрыть края')]]
  if(i===9)return [...(tier(c)>=15?[[.34,tr('윗불 낮추기','Lower top heat','Убавить жар')]]:[]),[.71,tr('시트 탄력 확인','Test spring','Проверить корж')]]
  return []
 }
 function target(c){
  const cue=checkpoints(c)[c.heat||0],duration=contestOvenMs(c.i)
  return {at:Math.round((cue?.[0]||1)*duration),span:Math.round(contestWindow(c.i)*(cue?1.55:1)),end:duration+700,
   text:cue?.[1]||(recipe(c)===4?tr('기름에서 건지기','Lift out','Вынуть пончик'):t('contestPull')),last:!cue}
 }
 function fire(c,now){
  const cue=target(c),delta=now-c.ovenAt-cue.at,miss=Math.max(0,Math.abs(delta)-cue.span/2)
  if(!cue.last){
   c.heat=(c.heat||0)+1
   c.loss=Math.min(350,(c.loss||0)+Math.min(160,Math.round(miss*.6)))
  }else{
   c.early=delta<0
   c.ovenScore=Math.max(0,350-(c.loss||0)-Math.round(miss*.85))
   c.stage=4
  }
 }
 function judge(c,topping){
  const ok=topping===COMPETITIONS[c.i][14]
  const heatLoss=Math.max(0,375-5*c.ovenScore)
  const orderLoss=ok?0:Math.floor(tier(c)/3)*20
  const raw=500-c.penalty+c.ovenScore+(ok?150:0)
  return {points:int(raw-heatLoss-orderLoss,0,1000),heatLoss,orderLoss}
 }
 function score(c,topping){return judge(c,topping).points}
 function report(c,top,points,stars,reward,rep){
  const r=COMPETITIONS[c.i],ok=top===r[14],medal=t(['contestNoMedal','contestBronze','contestSilver','contestGoldMedal'][stars])
  const tip=c.ovenScore<75?(c.loss>=150?tr('중간 불 조절을 놓쳤어요','Missed heat checks','Пропущены этапы нагрева'):t(c.early?'contestEarly':'contestLate')):
   !ok?t('contestDecoration')+' · '+bakebook.finishName(recipe(c),r[14]):c.mixLoss?tr('레시피 수량을 확인해요','Check ingredient quantities','Проверьте количество продуктов'):
   c.shapingLoss?tr('점에서 화살표 끝까지 밀어요','Follow the arrow from the dot','Ведите от точки по стрелке'):
   c.penalty&&recipe(c)===9?tr('초록색에 휘핑을 시작해요','Start whisking in green','Начинайте взбивать в зелёной зоне'):
   c.penalty?tr('초록색에 맞춰 밀기 시작해요','Start your stroke in green','Начинайте в зелёной зоне'):
   c.ovenScore<350?tr('초록색 중앙을 노려요','Aim for the green center','Цельтесь в центр зоны'):tr('정확한 손길이에요!','Flawless technique!','Идеальная техника!')
  const gap=stars===3?'':tr('다음 메달까지 ','Next medal +','До медали ')+(r[9+stars]-points)+tr('점',' pts',' очк.')
  const {heatLoss,orderLoss}=judge(c,top)
  const faults=[c.penalty>500?tr('추가 감점','Extra faults','Доп. штраф')+' −'+(c.penalty-500):'',heatLoss?tr('가열 감점','Heat penalty','Штраф за нагрев')+' −'+heatLoss:'',orderLoss?tr('주문 불일치','Wrong order','Не по заказу')+' −'+orderLoss:''].filter(Boolean).join(' · ')
  const breakdown=tr('손기술 ','Technique ','Техника ')+Math.max(0,500-c.penalty)+'/500 · '+jobs(c)[3]+' '+c.ovenScore+'/350 · '+jobs(c)[4]+' '+(ok?150:0)+'/150'
  const pay=c.practice?tr('연습 · 보상과 기록 없음','Practice · no rewards or records','Тренировка · без наград и рекордов'):'+'+formatGold(reward)+rep
  showCelebrate([RECIPES[recipe(c)][0],'🥉','🥈','🥇'][stars],title(c)+' · '+medal,[points+'/1000 · '+pay,breakdown,faults,tip,gap].filter(Boolean).join('\n'),['practice','bronze','silver','gold'][stars])
  if(!$('celebrate').hidden){
   const icon=$('celebrateIcon')
   icon.replaceChildren(img(bakebook.finishSrc(recipe(c),top),'cupPlate'),node('span','cupAward',['', '🥉','🥈','🥇'][stars]))
   const detail=$('celebrateText')
   const head=node('b','cupTotal',points+'/1000')
   detail.replaceChildren(head,node('span','cupPay',pay),node('span','cupBreakdown',breakdown+(faults?'\n'+faults:'')),node('span','cupAdvice',[tip,gap].filter(Boolean).join(' · ')))
  }
 }
 function button(cls,label,fn){
  const b=node('button',cls,label)
  b.type='button';b.onclick=fn
  return b
 }
 // Restore the inline arena when leaving the fixed landscape layout.
 const compactArena=matchMedia('(orientation: landscape) and (max-height: 540px)')
 compactArena.addEventListener('change',()=>{
  if(!compactArena.matches)requestAnimationFrame(()=>{
   const arena=$('contestArena')
   if(!compactArena.matches&&tab==='contest'&&arena?.getClientRects().length)
    arena.scrollIntoView({block:'start',behavior:'instant'})
  })
 })
 function start(i){
  let ok=false
  act(()=>{ok=enterCompetition(i,Date.now(),true)})
  if(ok)$('contestArena').scrollIntoView({block:'start',behavior:'instant'})
 }
 function offer(card,i){
  const b=button('cupTry',practice()+' · '+name(RECIPES[COMPETITIONS[i][12]]),()=>start(i))
  b.disabled=!!s.empire.contest
  if(i===0)card.querySelector('#cupRoute,button')?.after(b)
  else card.append(b)
 }
 const img=(src,cls)=>{const a=node('img',cls);a.src=src;a.alt='';a.draggable=false;return a}
 let lastFire=-Infinity,signature='',active=null,raf=0,tracking=null,board,marker,meter,tip,feedback,hit,tipUntil=0
 function clock(){
  if(!raf&&active&&s.empire.contest===active&&tab==='contest')raf=requestAnimationFrame(frame)
 }
 function frame(){
  raf=0
  const c=active
  if(!c||s.empire.contest!==c||tab!=='contest'||$('contestArena').hidden)return
  const now=Date.now(),left=Math.max(0,c.due-now)
  set('arenaTimer',(left/1000).toFixed(1)+'s')
  $('arenaTimer').classList.toggle('lastCall',left<6000)
  $('arenaTimeBar').style.transform='scaleX('+left/(c.due-c.start)+')'
  if(now>=tipUntil&&feedback)feedback.hidden=true
  if(meter){
   const cue=c.stage===3?target(c):null
   const {x,goal,half}=cue?{x:Math.min(1,(now-c.ovenAt)/cue.end),goal:cue.at/cue.end,half:cue.span/(2*cue.end)}:rhythm(c,now)
   marker.style.left=100*x+'%'
   const inZone=Math.abs(x-goal)<=half
   meter.classList.toggle('sweet',inZone)
   hit.hidden=!inZone
   if(cue){
    const k=Math.min(1,x*cue.end/contestOvenMs(c.i))
    board.style.setProperty('--brown',k)
    board.classList.toggle('overdone',x>(cue.end-350)/cue.end)
   }
  }
  if(left)clock()
 }
 function notice(text,good=false){
  if(!feedback)return
  feedback.textContent=text
  feedback.classList.toggle('loss',!good)
  feedback.hidden=false;tipUntil=Date.now()+500
 }
 function addMeter(c,body){
  meter=node('div','cupTrack')
  const zone=node('i'),cue=c.stage===3?target(c):null
  const {goal,half}=cue?{goal:cue.at/cue.end,half:cue.span/(2*cue.end)}:rhythm(c,Date.now())
  zone.style.left=(goal-half)*100+'%'
  zone.style.width=half*200+'%'
  marker=node('b')
  meter.append(zone,marker)
  hit=node('strong','cupNow',tr('지금!','Now!','Сейчас!'));hit.hidden=true
  board.append(hit)
  body.append(meter)
 }
 function mix(c,body){
  tip.textContent=tr('레시피와 같은 수만큼 재료를 담아요','Measure to match the recipe','Соберите продукты по рецепту')
  const need=contestNeeds(c.i),grid=node('div','cupBins'),strip=node('div','cupRecipe')
  need.forEach((n,i)=>{
   if(n)strip.append(node('span',c.mix[i]===n?'full':c.mix[i]>n?'extra':'',iname(i)+' ×'+n))
   const b=button('cupBin'+(c.mix[i]>n?' extra':c.mix[i]?' full':''),'',()=>move(()=>contestAdd(i)))
   const art=itemArt('ingredients',i)
   art.loading='eager'
   b.append(art,node('span','',iname(i)),node('b','',c.mix[i]))
   grid.append(b)
  })
  const row=node('div','cupActions'),reset=button('quiet',tr('비우기 −55','Clear −55','Сброс −55'),()=>move(contestClear))
  reset.disabled=!c.mix.some(Boolean)
  const next=button('buy',t('nextStage'),()=>move(()=>contestAction()))
  next.disabled=!c.mix.some(Boolean)
  row.append(reset,next)
  body.append(strip,grid,row)
 }
 // Coordinates in a normalized, square pastry board. Each step has a physical start and finish.
 function stroke(c){
  const n=contestShapes(c.i),j=c.hits,x=(j+.5)/n,reverse=side(c),i=recipe(c)
  let a,b,label
  if(i===0){
   a=[50,79-31*j/n];b=[50,46-32*j/n];label=tr('넓은 쪽부터 위로 말아요','Roll from the wide end up','Сверните снизу вверх')
  }else if(i===1){
   a=[18+58*x,62];b=[a[0]+6,39];label=tr('비스듬히 칼집을 내요','Score at a slant','Сделайте косые надрезы')
  }else if(i===4){
   const pt=k=>[50+28*Math.cos(Math.PI*(2*k/n-.5)),50+28*Math.sin(Math.PI*(2*k/n-.5))]
   a=pt(j);b=pt(j+1);label=tr('커터를 돌려 링을 떠요','Trace the ring cutter','Вырежьте кольцо')
  }else if(i===8){
   const across=j<Math.ceil(n/2),d=30+20*(j%Math.ceil(n/2))
   a=across?[24,d]:[d,24];b=across?[76,d]:[d,76]
   label=across?tr('가로로 반죽을 놓아요','Lay strips across','Положите полоски поперёк'):tr('세로로 엮어요','Weave strips down','Переплетите полоски вдоль')
  }else{
   const d=30+40*x
   a=[25,d];b=[75,d];label=tr('팬에 반죽을 고르게 펴요','Level batter in the pan','Разровняйте тесто в форме')
  }
  if(reverse&&i!==0&&i!==4&&i!==1)[a,b]=[b,a]
  return {a,b,label}
 }
 function arrow(c){
  const {a,b}=stroke(c),length=Math.hypot(b[0]-a[0],b[1]-a[1])
  const line=node('div','cupPath')
  const degree=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI
  Object.assign(line.style,{left:a[0]+'%',top:a[1]+'%',width:length+'%',transform:'rotate('+degree+'deg)'})
  line.append(node('i'),node('b'))
  board.append(line)
 }
 function paint(c){
  const i=recipe(c),j=c.hits,stage=c.stage,steps=contestShapes(c.i)
  const base=bakebook.src('dough'),pan='assets/cake/pan.webp',ring='assets/glaze/bare.webp'
  const raw=i===9?pan:i===4?'assets/glaze/ring.webp':i===8?'assets/finish/lattice.webp':i===0?bakebook.src('laminated'):base
  if(stage===1||stage===2&&[0,4,8].includes(i)){
   const layer=node('canvas','cupSurface')
   layer.width=layer.height=720
   board.append(layer)
   workbench.drawCup(layer,c)
   if(stage===1&&i===9)board.append(node('span','cupWhisk','↻'))
   if(stage===2&&j<steps)arrow(c)
   return
  }
  if(stage===2){
   board.append(img(raw,'cupDough'))
   if(i===1)for(let k=0;k<Math.min(steps,j);k++){
    const cut=node('i','cupCut')
    cut.style.left=stroke({...c,hits:k}).a[0]+3+'%'
    board.append(cut)
   }
   if(i===9){
    const peaks=node('div','cupPeaks')
    for(let k=j;k<steps;k++){
     const peak=node('i')
     peak.style.top=(30+40*(k+.5)/steps)+'%'
     peaks.append(peak)
    }
    board.append(peaks)
    const glaze=node('i','cupLevel')
    glaze.style.clipPath='inset(0 0 '+(100-100*j/steps)+'% 0)'
    board.append(glaze)
   }
   if(j<steps)arrow(c)
  }
  if(stage===3){
   board.classList.add(i===4?'cupFry':'cupOven')
   if(i===4&&c.heat)board.classList.add('turned')
   board.append(img(raw,'cupDough cupRaw'),img(i===9?'assets/cake/baked.webp':i===4?ring:BREAD_ART[i],'cupDough cupBaked'))
  }
 }
 // Do not replace a work surface for a passive state redraw, or a held finger loses its stroke.
 function move(fn){
  const c=active,key=signature
  act(()=>{if(c&&c===s.empire.contest&&signature===key)fn()})
 }
 function work(c,stamp,valid){
  if(c!==active||s.empire.contest!==c||c.stage!==1&&c.stage!==2)return
  const phase=c.stage,penalty=c.penalty
  if(phase===2&&!valid){
   move(()=>contestAction(Date.now(),1-side(c)))
   notice(tr('점에서 화살표로','Dot to arrow','От точки к стрелке')+' −'+(c.penalty-penalty))
   return
  }
  const {x,goal,half}=rhythm(c,stamp)
  const miss=Math.max(0,Math.abs(x-goal)-half)
  const loss=phase===1&&miss>0?Math.min(55+Math.round(tier(c)*3.5),Math.ceil(miss*(miss<.15?195:195+Math.min(110,(miss-.15)*500)))):0
  move(()=>{
   c.penalty=Math.min(600,c.penalty+loss)
   contestAction(Date.now(),side(c))
  })
  notice(loss?tr('박자 ','Beat ','Такт ')+'−'+loss:tr('좋아요!','Nice!','Отлично!'),!loss)
 }
 function bind(c){
  const el=board,phase=c.stage,n=c.hits,canvas=el.querySelector('canvas')
  const current=()=>el===board&&c===active&&s.empire.contest===c&&phase===c.stage&&n===c.hits
  const point=e=>{
   const r=el.getBoundingClientRect()
   return [(e.clientX-r.left)*100/r.width,(e.clientY-r.top)*100/r.height]
  }
  el.onpointerdown=e=>{
   if(!current()||!e.isPrimary||e.button!==0)return
   e.preventDefault()
   el.setPointerCapture(e.pointerId)
   const [x,y]=point(e)
   if(phase===1&&Math.hypot(x-50,y-50)>46)return notice(tr('반죽 위에서 시작해요','Start on the dough','Начните на тесте'))
   tracking={start:[x,y],id:e.pointerId,time:Date.now(),arc:0,path:0,prev:[x,y],samples:0,angle:Math.atan2(y-50,x-50)}
   el.classList.add('press')
  }
  el.onpointermove=e=>{
   if(!current()||e.pointerId!==tracking?.id)return
   const [x,y]=point(e),[a,b]=tracking.start
   if(phase===1&&canvas){
    if(recipe(c)===9){
     const angle=Math.atan2(y-50,x-50)
     tracking.path+=Math.hypot(x-tracking.prev[0],y-tracking.prev[1])
     tracking.prev=[x,y];tracking.samples++
     if(Math.hypot(x-50,y-50)>9)tracking.arc+=Math.atan2(Math.sin(angle-tracking.angle),Math.cos(angle-tracking.angle))
     tracking.angle=angle
    }
    workbench.drawCup(canvas,c,{x:x*3.6,y:y*3.6,ox:a*3.6,oy:b*3.6})
   }
   if(phase===2){
    const {a:p,b:q}=stroke(c),progress=Math.hypot(x-a,y-b)/Math.hypot(q[0]-p[0],q[1]-p[1])
    el.style.setProperty('--progress',Math.min(100,progress*100)+'%')
    const sweep=el.querySelector('.cupPeaks i')
    if(sweep)sweep.style.opacity=String(1-Math.min(1,progress))
    if(canvas)workbench.drawCup(canvas,c,null,Math.min(1,Math.max(0,((x-a)*(q[0]-p[0])+(y-b)*(q[1]-p[1]))/Math.hypot(q[0]-p[0],q[1]-p[1])**2)))
   }
  }
  const reset=()=>{if(tracking&&canvas&&el===board)workbench.drawCup(canvas,c);el.querySelector('.cupPeaks i')?.style.removeProperty('opacity');tracking=null;el.classList.remove('press');el.style.removeProperty('--shift');el.style.removeProperty('--progress')}
  el.onpointercancel=reset
  el.onlostpointercapture=reset
  el.onpointerup=e=>{
   if(!current()||e.pointerId!==tracking?.id)return
   const {start:[x,y],time,arc,path,samples}=tracking,[u,v]=point(e)
   reset()
   if(phase===1){
    if(recipe(c)===9&&(samples<3||Math.abs(arc)<1.9||path<Math.max(31,1.1*Math.hypot(u-x,v-y))))return notice(tr('거품기로 반원을 그려요','Whisk a half-circle','Опишите полукруг'))
    if(recipe(c)!==9&&Math.abs(u-x)<16)return notice(tr('조금 더 길게 밀어요','Slide a little farther','Ведите дальше'))
    work(c,time,true)
   }else{
    const {a,b}=stroke(c),r=22-tier(c)*.48
    const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),advance=((u-x)*dx+(v-y)*dy)/len
    const error=Math.abs((u-x)*dy-(v-y)*dx)/len
    if(Math.hypot(u-x,v-y)<8)return notice(tr('점을 잡고 밀어요','Slide from the dot','Тяните от точки'))
    work(c,time,Math.hypot(x-a[0],y-a[1])<=r&&advance>=len*.62&&error<=r)
   }
  }
  el.tabIndex=0;el.setAttribute('role','button')
  el.setAttribute('aria-label',tip.textContent)
  el.onkeydown=e=>{
   if(!current()||e.repeat)return
   if(phase===1&&[' ','Enter','ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault();work(c,Date.now(),true)
   }else if(phase===2&&e.key.startsWith('Arrow')){
    e.preventDefault()
    const {a,b}=stroke(c),dx=b[0]-a[0],dy=b[1]-a[1]
    work(c,Date.now(),e.key==='Arrow'+(Math.abs(dx)>Math.abs(dy)?dx>0?'Right':'Left':dy>0?'Down':'Up'))
   }
  }
 }
 function kitchen(c,body){
  const phase=c.stage,heat=c.heat,ready=phase===2&&c.hits>=contestShapes(c.i)
  const area=node('div','cupArea')
  board=node('div','cupBoard')
  board.dataset.recipe=recipe(c);board.dataset.stage=phase
  area.append(board);body.append(area)
  paint(c)
  if(phase===1){
   tip.textContent=recipe(c)===9?tr('초록색에 거품기로 반원을 그려요','Whisk a half-circle on green','На зелёном опишите полукруг'):tr('초록일 때 반죽을 좌우로 밀어요','Start a swipe in green','В зелёной зоне ведите вбок')
   addMeter(c,body)
   bind(c)
  }else if(phase===2&&!ready){
   tip.textContent=stroke(c).label+' · '+tr('점부터','Start at dot','От точки')
   bind(c)
  }else{
   const cue=ready?null:target(c)
   tip.textContent=ready?tr('성형 완료! 초록 구간마다 눌러요','Shaped! Tap in each green zone','Готово! Нажимайте в каждой зелёной зоне'):
    tr('초록색에 눌러요','Tap in green','Нажмите в зелёной зоне')+' · '+(heat+1)+'/'+(checkpoints(c).length+1)
   const start=recipe(c)===4?tr('기름에 넣기','Start frying','Во фритюр'):t('contestOven')
   if(cue)addMeter(c,body)
   const label=cue?.text||start
   if(ready){
    const preview=node('div','cupSchedule')
    const steps=[...checkpoints(c).map(step=>step[1]),recipe(c)===4?tr('건지기','Lift out','Вынуть'):tr('꺼내기','Take out','Достать')]
    preview.textContent=steps.join(' → ')
    body.append(preview)
   }
   const trigger=()=>{
    if(c!==active||phase!==c.stage||heat!==c.heat||s.empire.contest!==c)return
    if(cue&&(Date.now()-c.ovenAt<200||performance.now()-lastFire<200))return
    lastFire=performance.now()
    const loss=c.loss
    move(()=>contestAction())
    if(cue&&!cue.last)notice(c.loss===loss?tr('정확해요!','On target!','Точно!'):'−'+(c.loss-loss),loss===c.loss)
   }
   const b=button('buy cupFire',label,e=>{if(!e.detail)trigger()})
   body.append(b)
   // Pointer-down is the judging instant, independent of synthetic click delay after a swipe.
   for(const el of cue?[b,board,meter]:[b])el.onpointerdown=e=>{
    if(e.isPrimary&&e.button===0){e.preventDefault();b.focus({preventScroll:true});trigger()}
   }
  }
 }
 function finish(c,body){
  const i=recipe(c),order=COMPETITIONS[c.i][14],rack=node('div','cupFinishes'),area=node('div','cupArea')
  // Each mark uncovers the corresponding piece of the judged illustration.
  // Its position therefore survives the final reveal, the receipt and a reload.
  const dots=i!==9?[]:c.i===5?[[49,21],[31,34],[68,34],[50,43]]:[[33,29],[67,29],[50,42]]
  const chosen=c.icing??-1,placed=Math.min(c.piped||0,dots.length)
  const request=t('contestDecoration')+' · '+bakebook.finishName(i,order)
  tip.textContent=request
  board=node('div','cupBoard');area.append(board)
  const base=img(i===9?'assets/cake/spread.webp':i===4?'assets/glaze/bare.webp':BREAD_ART[i],'cupDough')
  board.append(base)
  function pipe(){
   const done=placed===dots.length
   serve.disabled=!done
   tip.textContent=done?request:tr('동그라미에 장식해요','Decorate the circles','Украсьте по меткам')+' · '+placed+'/'+dots.length
   if(done){
    base.src=bakebook.finishSrc(i,chosen)
    if(dots.length)base.classList.add('cupComplete')
    board.replaceChildren(base)
    if(dots.length)serve.focus({preventScroll:true})
    return
   }
   for(const [x,y] of dots.slice(0,placed)){
    const decor=img(bakebook.finishSrc(i,chosen),'cupDough cupDrop')
    const mask='radial-gradient(circle at '+((x-9)/.82)+'% '+((y-9)/.82)+'%,#000 14%, transparent 25%)'
    decor.style.webkitMaskImage=mask
    decor.style.maskImage=mask
    board.append(decor)
   }
   const [x,y]=dots[placed]
   const mark=button('cupPipe',String(placed+1),()=>{
    if(mark.parentElement!==board||active!==c)return
    move(()=>{c.piped=placed+1;sound('tap')})
   })
   mark.setAttribute('aria-label',tip.textContent+' '+(placed+1))
   mark.style.left=x+'%';mark.style.top=y+'%'
   board.append(mark)
   mark.focus({preventScroll:true})
  }
  const serve=button('buy cupServe',tr('심사대에 올리기','Serve the judges','Подать жюри'),()=>{
   if(chosen>=0&&placed===dots.length&&c===active&&c.stage===4)move(()=>finishContest(chosen))
  })
  serve.disabled=true
  for(let n=0;n<3;n++){
   const k=(n+c.start%3)%3
   const b=button('cupFinish',bakebook.finishName(i,k),()=>{
    if(c!==active||board.parentNode!==area||chosen===k)return
    move(()=>{c.icing=k;c.piped=0})
   })
   b.setAttribute('aria-pressed',String(chosen===k))
   b.prepend(img(bakebook.finishSrc(i,k),''))
   rack.append(b)
  }
  body.append(area,rack,serve)
  if(chosen>=0)pipe()
 }
 function render(){
  const c=s.empire.contest,res=s.empire.contestLast,arena=$('contestArena'),result=$('contestResult')
  arena.hidden=!c;result.hidden=!res||!!c
  if(res&&!c){
   const key=JSON.stringify([res,lang])
   if(result.dataset.key!==key){
    result.dataset.key=key
    result.textContent=(res.practice?practice()+' · ':'')+name(COMPETITIONS[res.i])+' · '+(res.failed?t('contestFail'):res.score+'/1000 · '+t(['contestNoMedal','contestBronze','contestSilver','contestGoldMedal'][res.stars])+(res.practice?'':' · +'+formatGold(res.reward)))
    result.append(button('cupTry',tr('다시 연습하기','Practice again','Тренироваться ещё'),()=>start(res.i)))
    if(active)result.scrollIntoView({block:'nearest'})
   }
  }
  if(!c){active=null;signature='';tracking=null;return}
  const key=JSON.stringify([lang,c])
  if(c===active&&key===signature){clock();return}
  const focused=active===c&&$('arenaBody').contains(document.activeElement)
  const bin=[...$('arenaBody').querySelectorAll('.cupBin')].indexOf(document.activeElement)
  const prev=active===c?Number(arena.dataset.penalty):c.penalty
  active=c;signature=key;tracking=board=meter=feedback=hit=null
  arena.dataset.penalty=c.penalty
  const body=$('arenaBody'),steps=$('cupSteps')
  body.replaceChildren();steps.replaceChildren()
  set('arenaTitle',(c.practice?tr('연습','Trial','Проба')+' · ':'')+title(c))
  for(const [n,job] of jobs(c).entries())steps.append(node('span',n===c.stage?'current':n<c.stage?'passed':'',job))
  const quit=$('arenaQuit')
  quit.textContent='×';quit.setAttribute('aria-label',tr('대회 나가기','Exit round','Выйти'))
  quit.onclick=()=>{if(c.practice||confirm(t('contestQuit')))move(quitContest)}
  tip=node('div','cupTip');tip.setAttribute('aria-live','polite')
  const info=node('div','cupInfo')
  const count=c.stage===1?contestKneads(c.i):c.stage===2?contestShapes(c.i):0
  const progress=count?Math.min(c.hits,count)+'/'+count:c.stage===4?c.ovenScore+'/350':''
  const status=node('strong','cupStatus',[progress,c.penalty?'−'+c.penalty:''].filter(Boolean).join(' · '))
  info.append(tip,status);body.append(info)
  if(!c.stage)mix(c,body)
  else if(c.stage===4)finish(c,body)
  else kitchen(c,body)
  feedback=node('span','cupFlash');feedback.hidden=true;body.append(feedback)
  if(focused){
   const next=body.querySelectorAll('.cupBin')[bin]||body.querySelector('.cupPipe,.cupServe:not(:disabled)')||
    body.querySelector('.cupBoard[role=button],.cupFire,.cupFinish,.cupBin')
   next?.focus({preventScroll:true})
  }
  if(c.penalty>prev)notice((!c.stage?tr('계량 ','Measure ','Дозировка '):'')+'−'+(c.penalty-prev))
  clock()
 }
 return {restore,side,rhythm,target,fire,score,report,offer,render,clock,stroke}
})()
