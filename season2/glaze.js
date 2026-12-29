// Strawberry doughnut. Save only coverage in the kitchen batch, never pixels.
const donutGlaze=(()=>{
 const tr=(...a)=>a[li()]
 const file=id=>'assets/glaze/'+id+'.webp'
 const steps=30,full=(1<<steps)-1,step=Math.PI*2/steps
 const bit=n=>1<<((n+steps)%steps)
 const pending=()=>s.kitchenRecipe===4&&s.kitchenStage===4&&!s.fest.batch.quick&&!activeSignature()&&s.fest.batch.glaze!==full
 const count=bits=>{let n=0;for(;bits;bits&=bits-1)n++;return n}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let drag=null
 const idle=()=>!drag||drag.batch!==s.fest.batch
 const current=()=>idle()?s.fest.batch.glaze||0:drag.bits
 const percent=()=>Math.round(100*count(current())/steps)
 function restore(q,b,d){
  if(b.kitchenRecipe!==4)return
  // Pre-glaze saves that already reached the topping tray keep it open.
  d.glaze=b.kitchenStage<4?0:q.glaze==null?full:int(q.glaze,0,full)
  // A partially shaped old doughnut already had a hole, but no proof timer.
  if(b.kitchenStage===2&&q.glaze==null&&b.kitchenHits>0){
   b.kitchenHits=1
   if(!d.rise)d.rise=Date.now()
  }
 }
 function status(){
  const n=percent()
  const hint=n===100?tr('손을 떼면 토핑을 고를 수 있어요','Lift to choose a topping','Отпустите, чтобы выбрать декор'):
   n?tr('갈색으로 남은 곳을 쓸어 주세요','Swipe over the golden patches','Проведите по золотистым участкам'):
   tr('분홍 점에서 출발해 한 바퀴 쓸어요','Swipe around the ring from the pink dot','От розовой точки проведите по кольцу')
  set('benchGuest',tr('딸기 글레이즈','Strawberry glaze','Клубничная глазурь')+' · '+n+'%')
  set('kitchenStatus',hint)
  const art=$('workArt')
  const label=hint+' · '+n+'% · '+tr('Enter로 이어 바르기','Enter to spread','Enter — нанести глазурь')
  if(art.getAttribute('aria-label')!==label)art.setAttribute('aria-label',label)
  $('workBar').style.width=n+'%'
 }
 // Both illustrations use the same perspective. Measure around the hole on
 // the top face, not around the centre of the square or the bottom crust.
 const cx=169,cy=148,aspect=.73
 function sector({x,y}){
  const u=x-cx,v=(y-cy)/aspect,r=Math.hypot(u,v)
  if(r<35||r>165||y>273||y<45||x<33||x>333)return -1
  return (Math.round((Math.atan2(v,u)+Math.PI/2)/step)+steps)%steps
 }
 function spread(bits,k,last){
  if(k<0)return bits
  // Bridge sparse move events along the short arc only. A jump across
  // the hole or a second gesture must never paint the intervening arc.
  const gap=last<0?0:(last-k+steps*1.5)%steps-steps/2
  if(Math.abs(gap)<=5)for(let i=1;i<Math.abs(gap);i++)bits|=bit(k+i*Math.sign(gap))
  bits|=bit(k-1)|bit(k)|bit(k+1)
  return count(bits)>=steps-1?full:bits
 }
 function commit(batch,bits){
  if(!pending()||s.fest.batch!==batch||bits===batch.glaze)return
  act(()=>{
   if(!pending()||s.fest.batch!==batch)return
   batch.glaze=bits
   if(bits===full)s.kitchenReadyAt=Date.now()
  })
 }
 function keyboard(){
  if(!idle()||!pending())return
  let bits=current(),k=0
  while(bits&bit(k))k++
  for(let j=0;j<5;j++)bits|=bit(k+j)
  commit(s.fest.batch,bits)
 }
 function wire(art,point,wake){
  function sample(e){
   if(!drag||e.pointerId!==drag.id||!pending()||drag.batch!==s.fest.batch)return
   const k=sector(point(e)),bits=spread(drag.bits,k,drag.last)
   drag.last=k
   if(bits!==drag.bits){drag.bits=bits;status();wake()}
  }
  art.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||!pending())return
   e.preventDefault()
   drag={id:e.pointerId,batch:s.fest.batch,bits:s.fest.batch.glaze||0,last:-1}
   art.setPointerCapture(e.pointerId)
   sample(e)
  })
  art.addEventListener('pointermove',sample)
  function end(e){
   if(!drag||e&&e.pointerId!==drag.id)return
   if(e?.type==='pointerup')sample(e)
   const {bits,batch}=drag
   drag=null
   commit(batch,bits);wake()
  }
  for(const key of ['pointerup','pointercancel','lostpointercapture'])art.addEventListener(key,end)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)end()})
 }
 function paint(ctx,drawImg,now,wake){
  const bits=current()
  ctx.save()
  ctx.shadowColor='#66320a66';ctx.shadowBlur=21;ctx.shadowOffsetY=15
  drawImg(file('bare'),180,180,300)
  ctx.restore()
  if(bits){
   ctx.save()
   if(bits!==full){
    // Clip the finished illustration to continuous arcs with rounded ends.
    // A single clip avoids hairline gaps between neighbouring sectors.
    ctx.beginPath()
    for(let j=0;j<steps;j++){
     if(!(bits&bit(j))||bits&bit(j-1))continue
     let end=j+1
     while(bits&bit(end))end++
     const a=(j-.5)*step-Math.PI/2,b=(end-.5)*step-Math.PI/2
     // Curved wet edges follow the domed surface and taper near the hole.
     const at=(angle,r,offset=0)=>[cx+r*Math.cos(angle)-offset*Math.sin(angle),
      cy+aspect*(r*Math.sin(angle)+offset*Math.cos(angle))]
     ctx.moveTo(cx,cy)
     ctx.lineTo(...at(a,26))
     ctx.bezierCurveTo(...at(a,47),...at(a,51,-21),...at(a,84,-18))
     ctx.bezierCurveTo(...at(a,108,-15),...at(a,134,-34),...at(a,164))
     ctx.ellipse(cx,cy,230,230*aspect,0,a,b)
     ctx.lineTo(...at(b,164))
     ctx.bezierCurveTo(...at(b,142,30),...at(b,120,9),...at(b,91,18))
     ctx.bezierCurveTo(...at(b,50,29),...at(b,51),...at(b,26))
     ctx.closePath()
    }
    ctx.clip()
   }
   drawImg(BREAD_ART[4],180,180,300)
   ctx.restore()
  }
  if(!idle()||bits===full)return
  // A small moving starting point. A new stroke may start anywhere.
  let k=0,longest=0
  if(bits)for(let j=0;j<steps;j++){
   if(bits&bit(j)||!(bits&bit(j-1)))continue
   let n=1
   while(!(bits&bit(j+n)))n++
   if(n>longest){longest=n;k=j+(n-1)/2}
  }
  const t=reduced.matches?0:(now%2100)/2100
  const a=k*step-Math.PI/2
  ctx.save()
  ctx.translate(cx+93*Math.cos(a),cy+68*Math.sin(a))
  ctx.rotate(Math.atan2(68*Math.cos(a),-93*Math.sin(a)))
  ctx.shadowColor='#7b3027aa';ctx.shadowBlur=6
  ctx.fillStyle='#d94365';ctx.strokeStyle='#fffaf1';ctx.lineWidth=2.5
  ctx.beginPath();ctx.arc(0,0,10+2*Math.sin(t*Math.PI),0,Math.PI*2);ctx.fill();ctx.stroke()
  if(!bits){
   ctx.lineCap='round';ctx.lineJoin='round'
   const sweep=reduced.matches ? .88 : .56+.78*Math.sin(t*Math.PI)**2
   ctx.beginPath();ctx.ellipse(0,68,93,68,0,-Math.PI/2+.2,-Math.PI/2+sweep)
   ctx.translate(93*Math.sin(sweep),68*(1-Math.cos(sweep)))
   ctx.rotate(Math.atan2(68*Math.sin(sweep),93*Math.cos(sweep)))
   ctx.moveTo(-9,-7);ctx.lineTo(0,0);ctx.lineTo(-9,7);ctx.stroke()
  }
  ctx.restore()
  if(!reduced.matches)wake()
 }
 return {file,pending,restore,status,keyboard,wire,paint,idle}
})()
