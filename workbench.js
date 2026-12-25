// The board renders the existing kitchen state. Only kitchenAction advances a batch.
const workbench=(()=>{
 const tr=(...labels)=>labels[li()]
 const quiet=matchMedia('(prefers-reduced-motion: reduce)')
 const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
 let canvas,ctx,frame,lastPaint=0,hand,stageKey,previousHits,change=0,stamped=false
 const images=new Map(),tau=Math.PI*2
 function picture(src){
  if(!images.has(src)){
   const img=new Image()
   img.onload=wake;img.onerror=wake
   img.src=src;images.set(src,img)
  }
  return images.get(src)
 }
 function drawImg(src,x,y,w){
  const img=picture(src)
  if(!img.naturalWidth)return
  const h=w*img.naturalHeight/img.naturalWidth
  ctx.drawImage(img,x-w/2,y-h/2,w,h)
 }
 function gradient(g,colors){
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
  return g
 }
 function dot(x,y,rx,ry,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,tau);ctx.fill()
 }
 function backdrop(id){
  const img=picture(bakebook.src(id))
  if(img.naturalWidth)ctx.drawImage(img,0,0,360,360)
  else ctx.clearRect(0,0,360,360)
 }
 function shadow(size=8){
  ctx.shadowColor='#5c210866';ctx.shadowBlur=size*2;ctx.shadowOffsetY=size*1.4
 }
 function bun(x,y,w,h,angle=0){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(w/100,h/100)
  shadow()
  const crust=gradient(ctx.createRadialGradient(-25,-36,3,0,-6,111),['#fff9e7','#ffeac2','#fbd393','#b66226'])
  dot(0,0,100,100,crust)
  ctx.shadowColor='transparent'
  for(let j=0;j<460;j++){
   const r=Math.sqrt((j*71%461)/461)*96,px=Math.sin(j*13)*r,py=Math.cos(j*13)*r
   dot(px,py,.36+j%5*.17,.55,j%3?'#fff6d251':'#87472028')
  }
  ctx.restore()
 }
 function roll(p){
  ctx.save();shadow(8)
  if(p>=1){
   drawImg(bakebook.src('laminated'),180,180,250)
  }else{
   // The tail stays on the board. The rolled edge advances toward the tip.
   const edge=284-p*135
   const start=picture(bakebook.src('starter'))
   if(start.naturalWidth)ctx.drawImage(start,48,43,264,edge+24-43)
   if(p>.04){
    ctx.save();ctx.translate(180,edge)
    ctx.scale(1,p*.63+.14)
    drawImg(bakebook.src('laminated'),0,-8,217+25*p)
    ctx.restore()
   }
   if(s.path.flavor===5)drawImg(window.v50Files['ingredients/5'],180,edge-51,45)
  }
  ctx.restore()
 }
 function decorate(i){
  for(const [x,y] of s.fest.batch.marks||[]){
   ctx.save();shadow(3)
   if(i===7)drawImg(window.v50Files['ingredients/5'],x,y,34)
   if(i===9)drawImg(window.v50Files['ingredients/4'],x,y,54)
   if(i===5)for(let k=0;k<4;k++)bun(x,y-k*6,21-k*4,11-k*1.5,-.12)
   ctx.restore()
  }
 }
 function shape(i,p,n){
  if(i===0)return roll(p)
  if(i===7||i===9||i===5){
   ctx.save();shadow(9)
   if(i===7)drawImg(bakebook.src('cookie'),180,180,266)
   if(i===9)drawImg(bakebook.src('shortcake'),180,180,308)
   if(i===5)drawImg(BREAD_ART[i],180,183,273)
   ctx.restore()
   return decorate(i)
  }
  if(i===3){
   ctx.save();shadow(9)
   if(p>=1)drawImg(bakebook.src('milk-pan'),180,180,288)
   else for(let j=-1;j<=1;j++){
    ctx.save();ctx.translate(180+j*(94-p*20),178+Math.abs(j)*(1-p)*14)
    ctx.rotate(j*(1-p)*.22);ctx.scale(.65+.12*p,1.2-p*.26)
    drawImg(bakebook.src('dough'),0,0,144)
    ctx.restore()
   }
   ctx.restore()
   return
  }
  if(i===4||i===6||i===2){
   ctx.save();shadow(5)
   if(i===2){
    // Cross the two arms in opposite directions with the player's swipe.
    const t=hand?Math.min(1,Math.abs(hand.x-hand.ox)/145):0
    ctx.translate(180,180);ctx.rotate((1-p)*.18*(n%2?1:-1)+t*(n%2?-.16:.16))
    ctx.scale(.84+.16*p,1-.11*t);drawImg(BREAD_ART[2],0,0,270)
   }else if(i===4){
    drawImg(BREAD_ART[4],180,180,280)
    studio.icing(ctx,p)
   }else if(p>=1)drawImg(BREAD_ART[6],180,180,265)
   else{
    ctx.translate(180,180);ctx.rotate(n*Math.PI/2)
    ctx.scale(1+p*.12,1-p*.08)
    ctx.beginPath();ctx.rect(-160,-160,320,320);ctx.moveTo(10+p*43,0);ctx.arc(0,0,10+p*43,0,tau)
    ctx.clip('evenodd');drawImg(bakebook.src('dough'),0,0,243)
   }
   ctx.restore();return
  }
  ctx.save();shadow(7)
  if(i===8)drawImg(bakebook.src('orchard'),180,180,265)
  else{
   ctx.translate(180,180);ctx.rotate(-.26);ctx.scale(1,.4)
   drawImg(bakebook.src('dough'),0,0,286)
  }
  ctx.restore()
  for(let j=0;j<n;j++){
   const [[x,y],[u,v]]=studio.line(i,j)
   if(i===1){
    ctx.save();ctx.translate((x+u)/2,(y+v)/2);ctx.rotate(.55)
    dot(1,2,7,31,'#ffecc4');dot(0,0,5,29,'#97501e');ctx.restore()
   }else bun((x+u)/2,(y+v)/2,10,97,j%2?0:Math.PI/2)
  }
 }
 function wake(){
  if(!frame&&canvas&&!document.hidden)frame=requestAnimationFrame(paint)
 }
 function paint(now){
  frame=0
  if(!canvas.offsetWidth||document.hidden)return
  const st=s.kitchenStage,i=s.kitchenRecipe,hits=s.kitchenHits
  if(i<0||st<1||st>3)return
  if(st===3&&now-lastPaint<(quiet.matches?300:40)){wake();return}
  lastPaint=now
  const material=st===1?'dough':st===2?({6:'dough',0:hits>=shapeGoal()?'laminated':'starter',1:'dough',3:hits>=shapeGoal()?'milk-pan':'dough',7:'cookie',8:'orchard',9:'shortcake'})[i]:null
  const necessary=[bakebook.src(st===3?'oven':'bench')]
  if(st===2&&[2,4,6].includes(i))necessary.push(BREAD_ART[i])
  if(material)necessary.push(bakebook.src(material))
  if(st===3&&i===0)necessary.push(bakebook.src('laminated'))
  if(st===3)necessary.push(!activeSignature()&&[7,9].includes(i)?bakebook.src(i===7?'cookie':'shortcake'):$('finishedPic').getAttribute('href'))
  const missing=necessary.some(src=>{const img=picture(src);return img.complete&&!img.naturalWidth})
  $('workArt').classList.toggle('artUnavailable',missing)
  if(missing)return
  backdrop(st===3?'oven':'bench')
  const kick=quiet.matches?0:clamp(1-(now-change)/350)
  const dx=hand?clamp((hand.x-hand.ox)/120,-1,1):0
  const turn=hand?(i===4?Math.min(1,Math.abs(hand.turn||0)/3.5):Math.min(1,Math.hypot(hand.x-hand.ox,hand.y-hand.oy)/100)):0
  const p=st===3?1:clamp((hits+turn*.94)/shapeGoal())
  if(st===1){
   // Compression and lateral travel follow the pointer. Elastic recovery
   // and a short flour burst happen only after an accepted action.
   const yieldX=Math.abs(dx),scale=1+Math.min(hits,7)*.013
   const spring=kick*Math.sin(kick*Math.PI*1.55)
   ctx.save()
   ctx.translate(180+dx*31,182+spring*6);ctx.rotate(-dx*.17+hits*.12)
   ctx.scale(scale*(1+yieldX*.23+spring*.12),(.93-yieldX*.16-spring*.09)/scale)
   shadow(10)
   drawImg(bakebook.src('dough'),0,0,221)
   ctx.restore()
   if(hand){
    const x=clamp(hand.x,121,239),y=clamp(hand.y,130,210)
    const dent=gradient(ctx.createRadialGradient(x,y,0,x,y,36),['#8847115c','#ba743128','#fff9ec00'])
    dot(x,y,36,33,dent)
   }
  }else if(st===2){
   const puff=s.fest.batch.rise?clamp((Date.now()-s.fest.batch.rise)/3000):0
   ctx.save();ctx.translate(180,180);ctx.scale(1+.05*puff,1+.09*puff);ctx.translate(-180,-180)
   shape(i,p,hits)
   ctx.restore()
   if(hand&&i===5&&hits<shapeGoal()){
    const size=12+clamp((now-hand.time)/350)*22
    bun(hand.x,hand.y,size,size*.85);if(size<34)wake()
   }
   studio.guide(ctx,i,hits,hand,now)
   if(puff<1&&s.fest.batch.rise&&!quiet.matches)wake()
  }else if(s.job){
   const ratio=clamp((Date.now()-s.job.start)/(s.job.end-s.job.start))
   const size=quiet.matches?206:166+ratio*58
   ctx.save()
   ctx.translate(180,218);ctx.scale(size/270,size/270);ctx.translate(-180,-180)
   dot(180,256,136,24,gradient(ctx.createRadialGradient(180,256,0,180,256,136),['#501700c0','#541c0900']))
   ctx.save();shadow(12)
   const product=$('finishedPic').getAttribute('href')||BREAD_ART[i]
   if(i===0){
    const brown=clamp((ratio-.2)/.68)
    if(brown<1)drawImg(bakebook.src('laminated'),180,180,250)
    if(brown>0){ctx.globalAlpha=brown;drawImg(product,180,180,270)}
   }else if((i===7||i===9)&&!activeSignature())shape(i,1,shapeGoal())
   else if(i===4&&!activeSignature())shape(i,1,shapeGoal())
   else drawImg(product,180,180,270)
   ctx.restore();ctx.restore()
   ctx.fillStyle=gradient(ctx.createLinearGradient(0,0,0,360),['#ffb44130','#ff8b1c00','#ff9b240e'])
   ctx.fillRect(0,0,360,360)
   if(!quiet.matches)for(let j=0;j<10;j++){
    const t=(ratio*1.6+j*.43)%1
    dot(53+(j*53)%246+Math.sin(t*5+j)*6,247-t*168,1,1.5,'rgba(255,228,152,'+Math.sin(t*Math.PI)*.78+')')
   }
   if(ratio<1)wake()
  }
  if(kick){
   for(let j=0;j<36;j++)dot(180+Math.cos(j*4)*(94+52*(1-kick)),178+Math.sin(j*4)*(84+32*(1-kick)),kick*2,kick*2,'#fff9e8')
   wake()
  }
 }
 function point(e){
  const box=$('workArt').getBoundingClientRect()
  return {x:(e.clientX-box.left)*360/box.width,y:(e.clientY-box.top)*360/box.height}
 }
 // The drag path and the tap path share the same one-shot finish callback.
 function topping(button,index){
  const art=$('workArt'),src=window.v50Files['ingredients/'+[7,4,5][index]]
  const icon=new Image();icon.alt='';icon.className='icingIcon';icon.src=src;button.prepend(icon)
  let drag
  function cancel(){
   drag?.img.remove();drag=null;art.classList.remove('icingTarget')
  }
  function finish(point){
   if(s.kitchenStage!==4||!button.isConnected)return
   button.onclick({drop:point?[point.x,point.y]:null})
  }
  button.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return
   cancel()
   const img=icon.cloneNode();img.className='ingredientFlight'
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,img}
   button.setPointerCapture(e.pointerId)
  })
  button.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<12)return
   if(!drag.img.isConnected)document.body.append(drag.img)
   drag.img.style.transform='translate('+(e.clientX-24)+'px,'+(e.clientY-24)+'px)'
   art.classList.add('icingTarget')
  })
  button.addEventListener('pointercancel',cancel)
  button.addEventListener('lostpointercapture',cancel)
  button.addEventListener('pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return
   const moved=drag.img.isConnected,{x,y}=point(e)
   cancel()
   if(!moved||x>0&&x<360&&y>0&&y<360)finish(moved?{x,y}:null)
  })
  button.addEventListener('click',e=>{
   e.preventDefault();e.stopImmediatePropagation()
   if(!e.detail)finish(null)
  },true)
 }
 let messageTimer
 function feedback(text,good=false){
  const bubble=$('bakerCue')
  if(!bubble||!$('lesson').hidden)return
  bubble.classList.toggle('success',good)
  bubble.textContent=text;bubble.hidden=false
  clearTimeout(messageTimer)
  messageTimer=setTimeout(()=>bubble.hidden=true,1050)
 }
 function hint(technique){
  if(s.kitchenStage===1)return feedback(tr('손을 떼지 말고 좌우로 밀어 보세요','Slide back and forth in one touch','Водите пальцем туда и обратно'))
  if(s.kitchenStage===2)return feedback(studio.task())
  const hints={
   dot:['가볍게 한 번 톡!','Tap lightly once','Коснитесь один раз'],
   hold:['조금 더 꾹 눌러 주세요','Hold a little longer','Удерживайте чуть дольше'],
   circle:['큰 원을 그려 보세요','Draw a wider circle','Нарисуйте большой круг']
  }
  feedback(hints[technique]?tr(...hints[technique]):tr('이쪽으로 밀어요 ','Swipe this way ','Проведите ')+(trainingBatch()?'↔':bakerPath.cue()))
 }
 function pantry(art){
  const tray=$('ingredientButtons')
  let drag,lastDrag=0
  const xy=e=>({x:e.clientX,y:e.clientY})
  function stop(){
   drag?.fly?.remove();drag=null
   art.classList.remove('mixTarget')
  }
  tray.addEventListener('pointerdown',e=>{
   const b=e.target.closest('button')
   if(!b||b.disabled||!e.isPrimary||e.button!==0||s.kitchenStage!==0||!$('lesson').hidden)return
   stop()
   lastDrag=0;drag={...xy(e),b,id:e.pointerId,batch:s.fest.batch}
   b.setPointerCapture(e.pointerId)
  })
  tray.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return
   if(!drag.fly&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<12)return
   if(!drag.fly){
    drag.fly=drag.b.querySelector('img')?.cloneNode()
    if(!drag.fly)return
    drag.fly.className='ingredientFlight';document.body.append(drag.fly)
    art.classList.add('mixTarget')
   }
   drag.fly.style.transform='translate('+(e.clientX-24)+'px,'+(e.clientY-36)+'px)'
  })
  for(const type of ['pointercancel','lostpointercapture'])tray.addEventListener(type,stop)
  tray.addEventListener('pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return
   const {b,batch,fly}=drag
   stop()
   if(batch!==s.fest.batch||s.kitchenStage!==0||b.disabled||!b.isConnected)return
   const r=art.getBoundingClientRect()
   if(fly){
    lastDrag=Date.now()
    if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)b.onclick()
    return
   }
   const img=b.querySelector('img')
   if(!img||quiet.matches||!r.width)return
   const a=img.getBoundingClientRect(),icon=img.cloneNode()
   icon.className='ingredientFlight';icon.alt='';document.body.append(icon)
   const x=a.left+a.width/2-24,y=a.top+a.height/2-24
   icon.animate([{transform:'translate('+x+'px,'+y+'px)'},{transform:'translate('+(r.left+r.width/2-24)+'px,'+(r.top+r.height*.65)+'px) rotate(35deg) scale(.7)',opacity:.05}],{duration:350,easing:'ease-in'}).onfinish=()=>icon.remove()
  })
  tray.addEventListener('click',e=>{
   if(e.detail&&Date.now()-lastDrag<400){lastDrag=0;e.preventDefault();e.stopImmediatePropagation()}
  },true)
 }
 function connect(){
  const art=$('workArt')
  canvas=document.createElement('canvas');canvas.width=canvas.height=900
  canvas.id='pastryBoard';canvas.setAttribute('aria-hidden','true');art.append(canvas)
  ctx=canvas.getContext('2d');ctx.scale(2.5,2.5)
  $('leaveBench').onclick=()=>home.navigate('bakery')
  art.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||![1,2].includes(s.kitchenStage))return
   const {x,y}=point(e)
   hand={x,y,ox:x,oy:y,time:performance.now()};wake()
  })
  art.addEventListener('pointermove',e=>{if(hand&&e.isPrimary){
   const next=point(e)
   const angle=v=>Math.atan2(v.y-180,v.x-180)
   const delta=angle(next)-angle(hand)
   hand.turn=(hand.turn||0)+Math.atan2(Math.sin(delta),Math.cos(delta))
   Object.assign(hand,next);wake()
  }})
  for(const key of ['pointercancel','pointerup'])art.addEventListener(key,e=>{
   if(e.isPrimary){hand=null;wake()}
  })
  const bubble=node('div','')
  bubble.id='bakerCue';bubble.hidden=true;bubble.setAttribute('role','status');art.append(bubble)
  pantry(art)
  window.addEventListener('online',()=>{
   for(const [src,img] of images)if(img.complete&&!img.naturalWidth)images.delete(src)
   wake()
  })
  new ResizeObserver(wake).observe(art)
  document.addEventListener('visibilitychange',wake)
 }
 function clock(now){
  const k=s.activeOrder,el=$('benchTimer')
  el.hidden=k<0||s.calm[k]||s.orderState[k]!=='ACCEPTED'
  if(el.hidden)return
  const sec=Math.ceil(Math.max(0,s.orderDue[k]-now)/1000)
  set('benchTimer',tr('남은 시간 ','Time left ','Осталось ')+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'))
 }
 function stamp(e){
  if(s.kitchenStage!==2||![5,7,9].includes(s.kitchenRecipe))return
  const {x,y}=point(e),cake=s.kitchenRecipe===9
  const cy=cake?146:180
  const r=Math.max(1,Math.hypot((x-180)/(cake?72:94),(y-cy)/(cake?55:72)))
  s.fest.batch.marks.push([Math.round(180+(x-180)/r),Math.round(cy+(y-cy)/r)])
  stamped=true
 }
 function placeByButton(){
  if(stamped){stamped=false;return}
  if(![5,7,9].includes(s.kitchenRecipe))return
  const j=s.fest.batch.marks.length,a=j*2.4,r=32+j*5
  s.fest.batch.marks.push([Math.round(180+r*Math.cos(a)),Math.round((s.kitchenRecipe===9?146:180)+r*Math.sin(a)*.76)])
 }
 let lastBatch,beats,prevHeat
 function guide(st){
  if(lastBatch!==s.fest.batch){
   lastBatch=s.fest.batch;beats=lastBatch.beats;prevHeat=0
   $('bakerCue').hidden=true
  }
  if(!$('lesson').hidden)return
  if(st===0){
   const need=kitchenNeeds(),bad=s.mix.findIndex((n,i)=>n>need[i])
   for(const [i,b] of Array.from($('ingredientButtons').children).entries()){
    const count=need[i]
    b.classList.toggle('wanted',s.mix[i]<count)
    b.lastChild.textContent=count?s.mix[i]+'/'+count:s.mix[i]||''
    b.ariaLabel=iname(i)+' '+s.mix[i]+'/'+count
   }
   if(bad>=0)set('kitchenStatus',iname(bad)+tr(' 초과! 되돌리기로 빼세요.',' · Extra! Tap Undo.',' · Лишнее! Нажмите «Отменить».'))
   else if(!sameMix(s.mix,need))set('kitchenStatus',tr('재료를 누르거나 볼에 끌어 놓아요.','Tap ingredients or drag them to the bowl.','Нажмите на продукты или перетащите в миску.'))
   else set('specialBakeButton',tr('반죽 시작','Start kneading','Замесить тесто'))
  }
  if(st===1)set('specialBakeButton',tr('반죽하기','Knead','Месить')+' '+s.kitchenHits+'/'+kneadGoal())
  if(st===1)set('kitchenStatus',tr('손을 떼지 않고 좌우로 밀어 보세요.','Slide back and forth without lifting.','Водите пальцем из стороны в сторону.'))
  if(st===2&&s.kitchenHits>=shapeGoal())set('kitchenStatus',tr('반죽이 부풀고 있어요.','Watch the dough rise.','Тесто поднимается.'))
  if(st===2&&s.kitchenHits<shapeGoal())set('kitchenStatus',studio.task())
  if(st===3&&prevHeat!==s.fest.heat&&s.fest.heat===2)feedback(tr('노릇노릇, 딱 좋아요!','Golden and delicious!','Румяная корочка!'),true)
  if(st===1&&beats<lastBatch.beats)feedback(tr('좋은 박자! ','On beat! ','В такт! ')+lastBatch.beats+'/2',true)
  beats=lastBatch.beats;prevHeat=s.fest.heat
 }
 function draw(){
  if(!canvas)connect()
  const i=s.kitchenRecipe,st=s.kitchenStage
  $('workshop').classList.toggle('hasBatch',i>=0)
  $('workshop').classList.toggle('kneadingNow',st===1&&$('lesson').hidden)
  canvas.hidden=i<0||st<1||st>3
  if(i<0){bakebook.plate(-1);return}
  const key=[i,st,s.kitchenOrderId,s.fest.batch.start].join(':')
  if(key!==stageKey){
   $('bakerCue').hidden=true
   if(st===3&&s.fest.batch.proof&&lastBatch===s.fest.batch)feedback(tr('발효 성공!','Perfect proof!','Тесто подошло!'),true)
   stageKey=key;stamped=false;hand=null;previousHits=0
   if(st===0||st===1){
    picture(bakebook.src('bench'));picture(bakebook.src('dough'))
   }
   if(st<=2){
    if(i===0)picture(bakebook.src('starter'))
    const id={0:'laminated',3:'milk-pan',7:'cookie',8:'orchard',9:'shortcake'}[i]
    if(id)picture(bakebook.src(id))
    if(i===7||i===9)picture(window.v50Files['ingredients/'+(i===7?5:4)])
   }
   if(st===2){if([2,4,6].includes(i))picture(BREAD_ART[i]);picture(bakebook.src('oven'));picture($('finishedPic').getAttribute('href'))}
   if(document.body.classList.contains('bakingPage')&&$('lesson').hidden)scrollTo(0,0)
  }
  if(s.kitchenHits!==previousHits){change=performance.now();previousHits=s.kitchenHits}
  const o=s.activeOrder>=0?order(s.activeOrder):null,v=o&&storefront.visitor(o)
  set('leaveBench',tr('‹ 빵집','‹ Home','‹ Домой'))
  set('benchRecipe',st===5?$('plateLabel').querySelector('span').textContent:o?bakerPath.dish(o)+' × '+o.qty:$('activeOrderTitle').textContent)
  const daily=keepsake.challenge()
  const focus=[2,2,3,4][daily[0]]
  set('benchGuest',st===focus&&!s.memories.studio.stamps.includes(day())?
   tr('오늘의 도장 · ','Daily stamp · ','Печать дня · ')+daily[1]:v?v.name+' · '+t('stage'+Math.min(4,st)):growth.nickname(growth.worker()))
  const src=window.v50Files[v?'customers/'+v.id:'hamsters/'+growth.worker()+'/idle']
  if($('benchPortrait').getAttribute('src')!==src)$('benchPortrait').src=src
  bakebook.plate(st);tori.panel()
  guide(st)
  if(st===4&&$('lesson').hidden)set('kitchenStatus',tr('토핑을 빵 위에 끌어 놓거나 눌러요.','Drag a topping onto the bread or tap it.','Перетащите декор на выпечку или нажмите.'))
  if(!canvas.hidden)wake()
 }
 return {draw,stamp,topping,clock,placeByButton,hint}
})()
