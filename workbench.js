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
 function pin(x,y,angle){
  ctx.save()
  ctx.translate(x,y);ctx.rotate(angle);shadow(5)
  for(const [width,length,colors] of [
   [16,279,['#763816','#c67835','#e29a54','#843d13']],
   [44,193,['#925129','#df9650','#ffe2a3','#ebac62','#b06837','#733b1b']]
  ]){
   ctx.beginPath();ctx.roundRect(-width/2,-length/2,width,length,8)
   ctx.fillStyle=gradient(ctx.createLinearGradient(-width/2,0,width/2,0),colors)
   ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle='#713612';ctx.stroke()
  }
  ctx.shadowColor='transparent'
  for(const side of [-1,1])for(const edge of [84,88,103,126]){
   const w=edge<100?21:7
   ctx.fillStyle=edge===84?'#fff2c890':'#76370f90'
   ctx.fillRect(-w,edge*side-1,w*2,2)
  }
  for(let j=0;j<14;j++){
   const t=j*29%37-18
   ctx.strokeStyle=j%2?'#fff1c732':'#94481d31';ctx.lineWidth=.85
   ctx.beginPath();ctx.moveTo(t,-76);ctx.bezierCurveTo(t+3,-48,t-4,37,t,76);ctx.stroke()
  }
  ctx.restore()
 }
 function prepare(i,hits,kick,total=kneadGoal(),pointer=hand){
  const kind=bakerPath.preparation(i),p=clamp(hits/total)
  const x=pointer?clamp(pointer.x,65,295):180,y=pointer?clamp(pointer.y,82,278):180
  const dx=pointer?clamp((x-pointer.ox)/120,-1,1):0,dy=pointer?clamp((y-pointer.oy)/120,-1,1):0
  const spring=kick*Math.sin(kick*Math.PI*1.55)
  ctx.save();shadow(9)
  if(kind==='whisk'){
   // The handle tracks the angle around the bowl. Keep the rim stationary.
   const angle=pointer?Math.atan2(y-180,x-180)+.85:0
   ctx.translate(180,180);ctx.rotate(pointer?angle:spring*.15)
   drawImg(cakeStudio.file('batter'),0,0,280)
   ctx.restore();return
  }
  const roll=kind==='roll',rope=kind==='rope',flat=kind==='press'
  const width=roll?180+p*106:rope?178+p*132:flat?170+p*104:219
  const stretch=roll?1:1+Math.abs(dx)*.16+spring*.09
  const height=rope?1-p*.78:roll?1-p*.13:flat?.93:.91
  ctx.translate(180+(roll?0:dx*23),182+spring*5)
  if(!roll&&!rope)ctx.rotate(-dx*.17+hits*.12)
  ctx.scale(stretch,height/stretch)
  drawImg(bakebook.src('dough'),0,0,width)
  ctx.restore()
  if(roll){
   const vertical=i===8&&Math.abs(dy)>Math.abs(dx)
   pin(pointer?vertical?180:x:hits%2?250:110,vertical?y:180,vertical?Math.PI/2:-.09+dx*.12)
  }else if(pointer){
   const u=clamp(x,117,243),v=clamp(y,148,209)
   dot(u,v,42,31,gradient(ctx.createRadialGradient(u,v,0,u,v,42),['#88471166','#ba743128','#fff9ec00']))
  }
 }
 // Build the knot from three continuous dough ropes. Each end crosses the
 // loop independently, so a partially shaped pretzel survives a reload.
 // Sample the centre of our own dough so a curved rope carries real flour
 // grain. Reuse the pattern instead of reading pixels on every pointer move.
 let grain
 function flour(){
  if(grain)return grain
  const img=picture(bakebook.src('dough'))
  if(!img.naturalWidth)return
  const sample=document.createElement('canvas')
  sample.width=sample.height=384
  const size=Math.min(img.naturalWidth,img.naturalHeight)*.49
  sample.getContext('2d').drawImage(img,(img.naturalWidth-size)/2,(img.naturalHeight-size)/2,size,size,0,0,384,384)
  grain=ctx.createPattern(sample,'repeat')
  return grain
 }
 function pretzel(n,turn){
  function rope(path){
   ctx.save()
   ctx.lineCap='round';ctx.lineJoin='round';shadow(6)
   for(const [width,color] of [[45,'#a96730'],[42,'#d39950'],[37,'#e7b76a'],[31,'#f6cf88'],[23,'#ffdf9e'],[12,'#ffe7b2'],[4,'#fff0c8']]){
    ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke(path)
    ctx.shadowColor='transparent';ctx.translate(-.8,-2)
   }
   ctx.translate(5.6,14)
   if(flour()){
    ctx.globalAlpha=.53;ctx.lineWidth=39;ctx.strokeStyle=grain;ctx.stroke(path)
    ctx.globalAlpha=.33;ctx.globalCompositeOperation='multiply';ctx.stroke(path)
   }
   ctx.restore()
  }
  rope(new Path2D('M73 147 C41 325 319 325 287 147'))
  for(const side of [1,-1]){
   const offset=side===1?0:1
   const passes=Math.ceil((shapeGoal()-offset)/2)
   const part=passes?clamp((Math.ceil((n-offset)/2)+(n%2===offset?turn:0))/passes):turn
   ctx.save();ctx.translate(180,0);ctx.scale(side,1)
   const arm=new Path2D()
   arm.moveTo(-107,147)
   arm.bezierCurveTo(-113,90,-76+part*12,55,-72+part*52,103)
   arm.bezierCurveTo(-63+part*75,130,-58+part*98,115+106*part,-59+part*124,97+145*part)
   rope(arm);ctx.restore()
  }
 }
 // Fill a paper case with batter. The frosting belongs on the cooled cake.
 function cupcake(fill,brown=0){
  ctx.save();shadow(7)
  const wrapper=new Path2D('M61 164 L89 263 C105 306 255 306 271 263 L299 164Z')
  ctx.fillStyle=gradient(ctx.createLinearGradient(60,0,300,0),['#713024','#c16454','#f4b294','#d58368','#93443b','#663021'])
  ctx.fill(wrapper);ctx.shadowColor='transparent'
  ctx.save();ctx.clip(wrapper)
  for(let k=-13;k<=13;k++){
   const x=Math.sin(k*.12)
   ctx.strokeStyle='#fff2d78a';ctx.lineWidth=4
   ctx.beginPath();ctx.moveTo(180+x*119,160);ctx.lineTo(180+x*88,299);ctx.stroke()
   ctx.translate(3,0);ctx.strokeStyle='#763c3166';ctx.lineWidth=2;ctx.stroke();ctx.translate(-3,0)
  }
  ctx.restore()
  dot(180,164,119,76,'#fff2de')
  dot(180,164,115,72,gradient(ctx.createLinearGradient(0,87,0,239),['#854334','#e1a68a','#f9e0bc']))
  const canRise=brown>0
  if(fill>0){
   const cy=187-25*fill,rx=42+71*fill,ry=rx*.63
   const blend=gradient(ctx.createRadialGradient(154,cy-24,4,180,cy,rx),['#fff6c8','#f7d28c','#b57432'])
   dot(180,cy,rx,ry,blend)
   if(canRise){
    ctx.globalAlpha=clamp(brown*1.25)
    dot(180,cy-brown*13,rx+2,ry+13*brown,gradient(ctx.createRadialGradient(148,cy-58,5,180,cy,127),['#ffdf89','#eca13d','#b35b18','#7b330d']))
   }
   const crumb=picture(cakeStudio.file(canRise?'baked':'pan'))
   if(crumb.naturalWidth){
    ctx.save()
    ctx.beginPath();ctx.ellipse(180,cy-13*brown,rx,ry+13*brown,0,0,tau);ctx.clip()
    const w=crumb.naturalWidth,h=crumb.naturalHeight
    ctx.globalAlpha=.64
    ctx.drawImage(crumb,w*.225,h*.185,w*.55,h*.355,180-rx,cy-ry-27*brown,rx*2,ry*2+28*brown)
    ctx.restore()
   }
   ctx.globalAlpha=.26
   for(let j=0;j<64;j++){
    const r=rx*Math.sqrt((j+.5)/67),x=180+Math.sin(j*2.4)*r,y=cy-13*brown+Math.cos(j*2.4)*r*.58
    dot(x,y,1+j%3,.8+j%2,j%2?'#af6723':'#fffbe9')
   }
  }
  ctx.restore()
 }
 function roll(p,chocolate=s.path.flavor===5){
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
   if(chocolate)drawImg(window.v50Files['ingredients/5'],180,edge-51,45)
  }
  ctx.restore()
 }
 function decorate(i){
  for(const [x,y] of s.fest.batch.marks||[]){
   ctx.save();shadow(3)
   drawImg(bakebook.garnish(i),x,y,i===7?36:i===9?63:57)
   ctx.restore()
  }
 }
 function shape(i,p,n,turn,total=shapeGoal()){
  if(i===0)return roll(p)
  if(i===2)return pretzel(n,turn)
  if(i===5)return cupcake(p)
  if(i===9){
   ctx.save();shadow(8)
   drawImg(cakeStudio.file('pan'),180,180,284)
   ctx.restore()
   for(let k=n;k<shapeGoal();k++){
    const [[x,y]]=studio.line(i,k)
    dot(x,y,10,9,gradient(ctx.createRadialGradient(x-3,y-4,0,x,y,11),['#fffdf0','#f6d08c','#b27a39']))
   }
   return
  }
  if(i===7){
   ctx.save();shadow(9)
   ctx.translate(180,180);ctx.scale(1,.87)
   drawImg(bakebook.src('dough'),0,0,254)
   ctx.restore()
   return decorate(i)
  }
  if(i===3){
   ctx.save();shadow(9)
   if(p>=1)drawImg(bakebook.src('milk-pan'),180,180,288)
   else for(let j=-1;j<=1;j++){
    const folded=clamp(n-j-1+(j===n%3-1?turn:0))
    ctx.save();ctx.translate(180+j*(94-folded*20),194-folded*20)
    ctx.rotate(j*(1-folded)*.22);ctx.scale(.65+.12*folded,1.2-folded*.26)
    drawImg(bakebook.src('dough'),0,0,144)
    ctx.restore()
   }
   ctx.restore()
   return
  }
  if(i===4||i===6){
   ctx.save();shadow(5)
   if(i===4){
    if(n>=shapeGoal())drawImg(donutGlaze.file('ring'),180,180,270)
    else{
     ctx.translate(180,180);ctx.scale(1,hand&&!quiet.matches ? .84 : .93)
     drawImg(bakebook.src('dough'),0,0,273)
    }
   }else{
    const a=n*Math.PI/2
    ctx.translate(180+Math.cos(a)*turn*17,180+Math.sin(a)*turn*17)
    ctx.scale(1+p*.12+(n%2?0:turn*.13),1-p*.08+(n%2?turn*.13:0))
    const hole=10+p*31
    ctx.beginPath();ctx.rect(-160,-160,320,320);ctx.moveTo(hole,0);ctx.arc(0,0,hole,0,tau)
    ctx.clip('evenodd');drawImg(bakebook.src('dough'),0,0,243)
    ctx.shadowColor='transparent'
    dot(0,0,hole+21,hole+21,gradient(ctx.createRadialGradient(0,0,hole,0,0,hole+21),['#7a351d99','#ffc46700']))
   }
   ctx.restore();return
  }
  if(i===8){
   // Lay parallel ribbons first, then weave the crossing strands. Clip only
   // along the gaps between ribbons, never across the middle of the pie.
   const layers=['assets/finish/ribbons.webp','assets/finish/lattice.webp']
   const goal=total,half=Math.max(1,Math.floor(goal/2))
   ctx.save();shadow(7)
   drawImg(bakebook.src('orchard'),180,180,265)
   ctx.restore()
   for(let j=0;j<2;j++){
    const fraction=goal===1?n:clamp(j?(n-half)/(goal-half):n/half)
    if(!fraction||!picture(layers[j]).naturalWidth)continue
    ctx.save()
    if(fraction<1){
     const gap=Math.round(7*fraction)*34-119
     ctx.translate(180,180);ctx.rotate(j?-Math.PI/4:Math.PI/4)
     ctx.beginPath();ctx.rect(-160,-160,160+gap,320);ctx.clip()
     ctx.rotate(j?Math.PI/4:-Math.PI/4);ctx.translate(-180,-180)
    }
    drawImg(layers[j],180,180,265)
    ctx.restore()
   }
   return
  }
  ctx.save();shadow(7)
  ctx.translate(180,180);ctx.rotate(-.26);ctx.scale(1,.4)
  drawImg(bakebook.src('dough'),0,0,286)
  ctx.restore()
  for(let j=0;j<n+(turn>0?1:0);j++){
   const [[x,y],[u,v]]=studio.line(i,j)
   if(i===1){
    const cut=j<n?1:turn
    ctx.save();ctx.translate(x+(u-x)*cut/2,y+(v-y)*cut/2);ctx.rotate(.55)
    dot(1,2,8,35*cut,'#ffeec2')
    dot(0,0,6,33*cut,gradient(ctx.createLinearGradient(-6,0,6,0),['#79371a','#b7702c','#f6ca7b']))
    ctx.restore()
   }
  }
 }
 // Reuse the regular rolling pin, bowl and pastry layers in competition.
 // The drawing is synchronous. An image load only redraws the still-current surface.
 function drawCup(surface,round,point=null,turn=0){
  const {i,stage,hits:n}=round,recipe=COMPETITIONS[i][12]
  const total=stage===1?contestKneads(i):contestShapes(i)
  const p=clamp((n+turn)/total),src=bakebook.src
  const urls=stage===1?[recipe===9?cakeStudio.file('batter'):src('dough')]:
   recipe===0?[src('laminated'),src('starter')]:
   recipe===8?[src('orchard'),'assets/finish/ribbons.webp','assets/finish/lattice.webp']:
   recipe===4?[src('dough'),donutGlaze.file('ring')]:[src('dough')]
  if(!surface.ready){
   surface.ready=true
   for(const url of urls){
    const frame=picture(url)
    if(!frame.complete)frame.addEventListener('load',()=>{
     if(surface.isConnected&&s.empire.contest===round)drawCup(surface,round)
    },{once:true})
   }
  }
  const previous=ctx
  try{
   ctx=surface.getContext('2d')
   ctx.setTransform(surface.width/360,0,0,surface.height/360,0,0)
   ctx.clearRect(0,0,360,360)
   if(stage===1)prepare(recipe,n,0,total,point)
   else if(recipe===0)roll(p,false)
   else if(recipe===8)shape(recipe,p,n+turn,0,total)
   else if(recipe===4){
    ctx.save();shadow(6)
    if(p===1)drawImg(donutGlaze.file('ring'),180,180,260)
    else{
     drawImg(src('dough'),180,180,268)
     ctx.beginPath();ctx.arc(180,180,95,-Math.PI/2,tau*p-Math.PI/2)
     ctx.strokeStyle='#ac642b';ctx.lineWidth=5;ctx.stroke()
    }
    ctx.restore()
   }
  }finally{ctx=previous}
 }
 function wake(){
  if(!frame&&canvas&&!document.hidden)frame=requestAnimationFrame(paint)
 }
 // The water bath and oil share a steel pan, but have different surface
 // tension, bubble patterns and colour. Draw the dough above the liquid.
 function pan(oil,now){
  ctx.save();shadow(6)
  const steel=['#39281e','#9f9388','#faf4de','#756050','#f9deaf','#675040']
  ctx.save();ctx.translate(180,178);ctx.rotate(-.77)
  ctx.fillStyle=gradient(ctx.createLinearGradient(0,-21,0,21),steel)
  ctx.beginPath();ctx.roundRect(128,-21,130,42,12);ctx.fill()
  ctx.fillStyle='#453328';ctx.beginPath();ctx.roundRect(167,-17,94,34,9);ctx.fill()
  dot(181,0,5,5,'#e4d5bc');ctx.restore()
  dot(180,184,159,150,'#452e20')
  dot(180,177,158,150,gradient(ctx.createLinearGradient(26,61,317,252),steel))
  ctx.shadowColor='transparent'
  dot(180,177,150,142,gradient(ctx.createLinearGradient(180,32,180,300),['#33221a','#9c8b78','#e5ddcd','#655444']))
  dot(180,181,146,134,gradient(ctx.createRadialGradient(137,122,24,180,181,145),oil?
   ['#ffdb6b','#d88a1e','#89440a','#582400']:['#edf8f3','#a7c9cd','#679095','#435a62']))
  for(let j=0;j<(oil?130:68);j++){
   const t=(j*.314+(quiet.matches?0:now/(oil?680:1450)))%1
   const a=j*2.4,r=90+(j*17%39)+t*14
   const x=180+Math.cos(a)*r,y=181+Math.sin(a)*r*.9
   const size=(oil?1.8:3.5)*(1+Math.sin(t*3.14)*1.1)
   ctx.globalAlpha=.42+.55*Math.sin(t*3.14)
   dot(x,y,size,size,oil?'#fff5c690':'#edfaff91')
   dot(x-1,y-1,size*.45,size*.45,'#ffffffcf')
  }
  ctx.restore()
 }
 let flipJob,flipTime
 function fry(now,brown){
  pan(true,now)
  if(flipJob!==s.job){flipJob=s.job;flipTime=s.fest.heat?0:null}
  if(s.fest.heat&&flipTime===null)flipTime=now
  const t=quiet.matches||flipTime===null||!flipTime?1:clamp((now-flipTime)/340)
  const lift=Math.sin(t*Math.PI)
  ctx.save();ctx.translate(180,181-lift*24)
  ctx.scale(1,1-lift*.82)
  shadow(8)
  if(brown<1)drawImg(donutGlaze.file('ring'),0,0,222)
  ctx.globalAlpha=brown
  drawImg(donutGlaze.file('bare'),0,0,222)
  ctx.restore()
 }
 // Build a pale crust once per product. Preserve its silhouette and crumb
 // texture while the oven darkens it, even on browsers without ctx.filter.
 let rawCrust,crustSource
 function bakeCrust(src,brown){
  const img=picture(src)
  if(!img.naturalWidth)return
  const h=270*img.naturalHeight/img.naturalWidth
  if(crustSource!==src){
   rawCrust=rawCrust||document.createElement('canvas')
   rawCrust.width=540;rawCrust.height=Math.round(h*2)
   const c=rawCrust.getContext('2d')
   c.drawImage(img,0,0,540,rawCrust.height)
   c.globalCompositeOperation='screen';c.fillStyle='#d7ae76';c.fillRect(0,0,540,rawCrust.height)
   c.globalCompositeOperation='destination-in';c.drawImage(img,0,0,540,rawCrust.height)
   crustSource=src
  }
  if(brown<1)ctx.drawImage(rawCrust,45,180-h/2,270,h)
  ctx.globalAlpha=brown;drawImg(src,180,180,270)
  ctx.globalAlpha=1
 }
 function ovenNote(i,ratio){
  const batch=s.fest.batch
  const state=$('ovenNote')
  const text=i===4?(s.fest.heat?tr('반대쪽도 익혀요','Frying the other side','Жарим с другой стороны'):
   tr('초록에서 도넛을 뒤집어요','Flip in green','Переверните на зелёном')):
   s.fest.heat===1?(batch.temp<festival.ovenTarget(i)?
   tr('옅은 빛깔','Pale crust','Светлая корочка'):tr('진한 빛깔','Deep brown','Тёмная корочка')):
   ratio<.35?i===7?tr('버터가 녹아요','Butter melts','Масло тает'):
   tr('오븐 열에 부풀어요','Rising in the oven','Тесто растёт'):
   ratio<.67?tr('표면이 익어 가요','Crust forming','Появляется корочка'):
   tr('노릇하게 익었어요','Golden brown','Золотистая корочка')
  if(state.textContent!==text)state.textContent=text
 }
 function paint(now){
  frame=0
  if(!canvas.offsetWidth||document.hidden)return
  const st=s.kitchenStage,i=s.kitchenRecipe,hits=s.kitchenHits
  if(i<0||st<1||st>3&&!cakeStudio.pending()&&!donutGlaze.pending())return
  if(st===4&&donutGlaze.pending()&&donutGlaze.idle()&&now-lastPaint<40){wake();return}
  if(st===3&&now-lastPaint<(quiet.matches?300:40)){wake();return}
  lastPaint=now
  const material=st===1?'dough':st===2?({4:'dough',6:'dough',0:hits>=shapeGoal()?'laminated':'starter',1:'dough',3:hits>=shapeGoal()?'milk-pan':'dough',7:'dough',8:'orchard'})[i]:null
  const back=st===3&&i!==4?'oven':'bench'
  const necessary=[bakebook.src(back)]
  if(i===4){
   if(st===2||st===3)necessary.push(donutGlaze.file('ring'))
   if(st===3||st===4)necessary.push(donutGlaze.file('bare'))
   if(st===4)necessary.push(BREAD_ART[4])
  }
  if(i===5&&st>=2&&st<4)picture(cakeStudio.file(st===2?'pan':'baked'))
  if(st===1&&bakerPath.preparation(i)==='whisk')necessary.push(cakeStudio.file('batter'))
  else if(i===9){
   if(st===2||st===3)necessary.push(cakeStudio.file('pan'))
   if(st===3)necessary.push(cakeStudio.file('baked'))
   if(st===4)necessary.push(cakeStudio.file('sheet'),cakeStudio.file('sandwich'),cakeStudio.file('spread'),bakebook.src('shortcake'),bakebook.garnish(9))
  }else if(material)necessary.push(bakebook.src(material))
  if(st===3&&i===0)necessary.push(bakebook.src('laminated'))
  if(st===3&&i!==9)necessary.push(!activeSignature()&&i===7?bakebook.src('cookie'):$('finishedPic').getAttribute('href'))
  const missing=necessary.some(src=>{const img=picture(src);return img.complete&&!img.naturalWidth})
  $('workArt').classList.toggle('artUnavailable',missing)
  if(missing)return
  backdrop(back)
  const kick=quiet.matches?0:clamp(1-(now-change)/350)
  const turn=hand&&st===2&&hits<shapeGoal()?i===5?clamp((now-hand.time)/350):clamp(Math.hypot(hand.x-hand.ox,hand.y-hand.oy)/(i===2?190:100)):0
  const p=st===3?1:clamp((hits+turn*.94)/shapeGoal())
  if(st===4){
   if(donutGlaze.pending())donutGlaze.paint(ctx,drawImg,now,wake)
   else cakeStudio.paint(ctx,drawImg)
  }else if(st===1){
   prepare(i,hits,kick)
  }else if(st===2){
   const proof=festival.restKind(i)==='proof'&&hits>=shapeGoal()
   const boil=i===6&&hits>=shapeGoal()
   if(boil)pan(false,now)
   const puff=proof?clamp(festival.cue(Date.now())?.progress||0):0
   ctx.save();ctx.translate(180,180)
   if(proof&&!quiet.matches)ctx.scale(.91+.15*puff,.87+.23*puff)
   if(boil)ctx.scale(.8,.82)
   ctx.translate(-180,-180)
   shape(i,p,hits,turn)
   ctx.restore()
   if(hand&&i===5&&hits<shapeGoal()){
    const x=clamp(hand.x,105,255),y=clamp(hand.y,130,210)
    dot(x,y,8+turn*23,6+turn*16,gradient(ctx.createRadialGradient(x-5,y-6,0,x,y,31),['#fff9cb','#ebb660','#a46419']))
    if(turn<1)wake()
   }
   studio.guide(ctx,i,hits,hand,now)
   if(proof&&puff<1&&s.fest.batch.rise&&!quiet.matches)wake()
   if(boil&&!quiet.matches&&Date.now()-s.fest.batch.rise<3800)wake()
  }else if(s.job){
   const ratio=clamp(festival.ovenRatio(s.job,Date.now()))
   const size=quiet.matches?206:165+clamp(ratio/.55)*(i===7?64:53)
   // The locked heat changes the colour only. Rewards still settle once.
   const miss=s.fest.heat===1?s.fest.batch.temp-festival.ovenTarget(i):0
   const brown=clamp((ratio-.18)/.64)*(miss<0?.66:1)
   ovenNote(i,ratio)
   if(i===4){
    fry(now,brown)
    if(ratio<1)wake()
    return
   }
   ctx.save()
   ctx.translate(180,218);ctx.scale(size/270,size/270);ctx.translate(-180,-180)
   dot(180,256,136,24,gradient(ctx.createRadialGradient(180,256,0,180,256,136),['#501700c0','#541c0900']))
   ctx.save();shadow(12)
   const product=$('finishedPic').getAttribute('href')||BREAD_ART[i]
   if(i===5&&!activeSignature()){
    cupcake(1,brown)
   }else if(i===9){
    drawImg(cakeStudio.file('pan'),180,180,266)
    ctx.globalAlpha=brown
    drawImg(cakeStudio.file('baked'),180,180,266)
   }else if(i===8&&!activeSignature()&&picture('assets/finish/lattice.webp').naturalWidth){
    if(brown<1)drawImg('assets/finish/lattice.webp',180,180,265)
    if(brown>0){ctx.globalAlpha=brown;drawImg(product,180,180,270)}
   }else if(i===0){
    if(brown<1)drawImg(bakebook.src('laminated'),180,180,250)
    if(brown>0){ctx.globalAlpha=brown;drawImg(product,180,180,270)}
   }else if(i===7&&!activeSignature()){
    bakeCrust(bakebook.src('cookie'),brown)
    decorate(i)
   }
   else bakeCrust(product,brown)
   ctx.restore();ctx.restore()
   if(miss>0)dot(180,218,145,116,gradient(ctx.createRadialGradient(180,218,24,180,218,132),['#7c290755','#7c290700']))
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
 // Keep the oven press and any touches that started during the transition
 // out of both finish paths. Repainting or translating must not restart it.
 let gateBatch,unlockTimer,locked=false
 const held=new Set()
 function lockFinish(value){
  locked=value
  for(const b of $('finishChoices').children)b.disabled=value
  $('plainFinish').disabled=value
 }
 function unlockFinish(){
  if(locked&&!unlockTimer&&!held.size&&gateBatch===s.fest.batch)lockFinish(false)
 }
 function armFinish(delay){
  if(gateBatch===s.fest.batch){lockFinish(locked);return}
  clearTimeout(unlockTimer)
  gateBatch=s.fest.batch
  lockFinish(delay>0)
  if(locked)unlockTimer=setTimeout(()=>{
   unlockTimer=null
   unlockFinish()
  },delay)
 }
 function watchFinish(){
  const options={capture:true,passive:true}
  document.addEventListener('pointerdown',e=>{
   if(s.kitchenStage===3||locked)held.add(e.pointerId)
  },options)
  for(const name of ['pointerup','pointercancel'])document.addEventListener(name,e=>{
   if(held.delete(e.pointerId))unlockFinish()
  },options)
  window.addEventListener('blur',()=>{held.clear();unlockFinish()})
  // Unlike a topping, the plain button uses native click activation. Require
  // a fresh press there too, but allow keyboard and accessibility clicks.
  const plain=$('plainFinish')
  let pressed=false
  plain.addEventListener('pointerdown',e=>{pressed=!plain.disabled&&e.isPrimary&&e.button===0})
  plain.addEventListener('pointercancel',()=>{pressed=false})
  plain.addEventListener('click',e=>{
   if(plain.disabled||e.detail&&!pressed){e.preventDefault();e.stopImmediatePropagation()}
   pressed=false
  },true)
 }
 // The drag path and the tap path share the same one-shot finish callback.
 function topping(button,index){
  const art=$('workArt'),src=bakebook.finishSrc(s.kitchenRecipe,index)
  const icon=new Image();icon.alt='';icon.className='icingIcon';icon.src=src;button.prepend(icon)
  icon.onerror=()=>{icon.onerror=null;icon.src=window.v50Files['ingredients/'+[7,4,5][index]]}
  let drag
  function cancel(){
   drag?.img.remove();drag=null;art.classList.remove('icingTarget')
  }
  function finish(point){
   if(button.disabled||s.kitchenStage!==4||!button.isConnected)return
   // A touch release removes the topping controls. Its compatibility click
   // may be retargeted to Repeat below. Never block a new press or keyboard.
   function clear(){
    document.removeEventListener('click',guard,true)
    document.removeEventListener('pointerdown',clear,true)
   }
   function guard(e){
    if(!e.detail)return
    clear()
    e.preventDefault();e.stopImmediatePropagation()
   }
   document.addEventListener('pointerdown',clear,true)
   document.addEventListener('click',guard,true)
   setTimeout(clear,700)
   button.onclick({drop:point?[point.x,point.y]:null})
  }
  button.addEventListener('pointerdown',e=>{
   if(button.disabled||!e.isPrimary||e.button!==0)return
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
  if(s.kitchenStage===2)return feedback(bakerPath.motion())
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
  watchFinish()
  $('ingredientHint').onclick=()=>{
   if(s.kitchenStage!==0||s.kitchenRecipe<0||!$('lesson').hidden)return
   hintBatch=hintBatch===s.fest.batch?null:s.fest.batch
   guide(0)
  }
  const art=$('workArt')
  cakeStudio.wire(art,point)
  donutGlaze.wire(art,point,wake)
  art.addEventListener('keydown',e=>{
   if(e.repeat||![' ','Enter'].includes(e.key)||s.job||art.tabIndex!==0)return
   e.preventDefault()
   if(donutGlaze.pending())donutGlaze.keyboard()
   else if(cakeStudio.pending())act(()=>cakeStudio.apply())
   else if(s.kitchenStage===1||s.kitchenStage===2&&s.kitchenHits<shapeGoal())act(kitchenAction)
  })
  canvas=document.createElement('canvas');canvas.width=canvas.height=900
  canvas.id='pastryBoard';canvas.setAttribute('aria-hidden','true');art.append(canvas)
  ctx=canvas.getContext('2d');ctx.scale(2.5,2.5)
  const state=node('span','');state.id='ovenNote';state.setAttribute('role','status');art.append(state)
  bakeCoach.connect(art)
  const ribbon=node('div','')
  ribbon.id='skillRibbon'
  ribbon.setAttribute('role','status')
  ribbon.hidden=true
  for(let j=0;j<4;j++)ribbon.append(node('span',''))
  art.append(ribbon)
  $('leaveBench').onclick=()=>home.navigate('bakery')
  art.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||![1,2].includes(s.kitchenStage))return
   const {x,y}=point(e)
   hand={x,y,ox:x,oy:y,time:performance.now()};wake()
  })
  art.addEventListener('pointermove',e=>{if(hand&&e.isPrimary){
   const next=point(e)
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
  const quick=$('quickBake')
  if(quick&&!quick.parentElement.hidden){
   const low=s.restUntil>now||s.energy+1e-6<growth.cost()
   if(quick.disabled!==low){
    quick.disabled=low
    const label=quick.lastElementChild
    if(low)label.dataset.progress=label.textContent
    label.textContent=low?tr('에너지 회복 후 가능','Rest to restore energy','Сначала отдохните'):label.dataset.progress
   }
  }
  if(donutGlaze.pending())donutGlaze.status()
  if(cakeStudio.pending()){
   const art=$('workArt'),phase=cakeStudio.phase()
   if(art.dataset.cake!==phase){
    art.dataset.cake=phase
    set('benchGuest',cakeStudio.title())
   }
   const hint=cakeStudio.hint()
   set('kitchenStatus',hint)
   if(art.getAttribute('aria-label')!==hint)art.setAttribute('aria-label',hint)
  }
  const k=s.activeOrder,el=$('benchTimer')
  el.hidden=k<0||s.calm[k]||s.orderState[k]!=='ACCEPTED'
  if(el.hidden)return
  const sec=Math.ceil(Math.max(0,s.orderDue[k]-now)/1000)
  set('benchTimer',tr('남은 시간 ','Time left ','Осталось ')+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'))
 }
 function stamp(e){
  if(s.kitchenStage!==2||![5,7].includes(s.kitchenRecipe))return
  const {x,y}=point(e),cy=180
  const r=Math.max(1,Math.hypot((x-180)/94,(y-cy)/72))
  s.fest.batch.marks.push([Math.round(180+(x-180)/r),Math.round(cy+(y-cy)/r)])
  stamped=true
 }
 function placeByButton(){
  if(stamped){stamped=false;return}
  if(![5,7].includes(s.kitchenRecipe))return
  const j=s.fest.batch.marks.length,a=j*2.4,r=32+j*5
  s.fest.batch.marks.push([Math.round(180+r*Math.cos(a)),Math.round(180+r*Math.sin(a)*.76)])
 }
 let lastBatch,beats,prevHeat,hintBatch
 function artLabel(st){
  $('workArt').setAttribute('aria-label',bakerPath.motion()+' '+s.kitchenHits+'/'+(st===1?kneadGoal():shapeGoal()))
 }
 function guide(st){
  if(lastBatch!==s.fest.batch){
   lastBatch=s.fest.batch;beats=lastBatch.beats;prevHeat=0
   $('bakerCue').hidden=true
  }
  // Hints are local to one batch. The recipe and overfill recovery stay available.
  const hint=$('ingredientHint')
  hint.hidden=st!==0||!s.orders||!$('lesson').hidden
  if(!$('lesson').hidden)return
  if(st===0){
   const guided=!s.orders||hintBatch===s.fest.batch
   if(!hint.hidden){
    hint.setAttribute('aria-pressed',String(guided))
    set('ingredientHint',guided?tr('힌트 끄기','Hide hint','Скрыть'):tr('재료 힌트','Hint','Подсказка'))
   }
   const need=kitchenNeeds(),bad=s.mix.findIndex((n,i)=>n>need[i])
   for(const [i,b] of Array.from($('ingredientButtons').children).entries()){
    const count=need[i]
    b.classList.toggle('wanted',guided&&s.mix[i]<count)
    b.lastChild.textContent=guided&&count?s.mix[i]+'/'+count:s.mix[i]||''
    b.ariaLabel=iname(i)+' '+s.mix[i]+(guided?'/'+count:'')
   }
   if(bad>=0)set('kitchenStatus',iname(bad)+tr(' 초과! 되돌리기로 빼세요.',' · Extra! Tap Undo.',' · Лишнее! Нажмите «Отменить».'))
   else if(!sameMix(s.mix,need))set('kitchenStatus',!s.orders?
    tr('재료를 누르거나 볼에 끌어 놓아요.','Tap ingredients or drag them to the bowl.','Нажмите на продукты или перетащите в миску.'):
    guided?tr('남은 재료를 표시했어요.','Highlighted what’s left.','Нужные продукты выделены.'):
    !$('toriChoice').hidden&&!tori.active()?tr('직접 만들려면 재료를 담아요.','Add ingredients to bake by hand.','Для ручной выпечки добавьте продукты.'):
     tr('레시피를 보고 재료를 담아요.','Follow the recipe above.','Сверяйтесь с рецептом.'))
   else set('specialBakeButton',tr('작업대로','To the board','К доске'))
  }
  if(st===1)set('kitchenStatus',bakerPath.motion()+tr(' · 초록에서 보너스!',' · Green earns extra!',' · Зелёный — бонус!'))
  if(st===2&&s.kitchenRecipe===4&&s.kitchenHits>=shapeGoal())$('bakerCue').hidden=true
  if(st===2&&s.kitchenHits>=shapeGoal()){
   const i=s.kitchenRecipe,kind=festival.restKind(i)
   if(i===4)set('specialBakeButton',tr('도넛 튀기기','Fry doughnut','Жарить пончик'))
   if(i===6)set('specialBakeButton',tr('씨앗 묻혀 굽기','Coat with seeds and bake','Посыпать и выпечь'))
   set('kitchenStatus',kind==='boil'?tr('살짝 데친 뒤 씨앗을 묻혀요','Boil briefly, then coat with seeds','Обварите и обсыпьте семенами'):
    kind==='preheat'?tr('오븐을 데워요','Preheat the oven','Разогрев духовки')+' · '+festival.ovenTarget(i)+'°C':
    kind==='chill'?tr('버터가 굳도록 반죽을 식혀요','Chill the dough to firm the butter','Охладите тесто, чтобы масло застыло'):
    tr('반죽이 부풀고 있어요.','Watch the dough rise.','Тесто поднимается.'))
  }
  if(st===2&&s.kitchenHits<shapeGoal())set('kitchenStatus',bakerPath.motion())
  if(st===1||st===2&&s.kitchenHits<shapeGoal()){
   const progress=node('strong','gestureCount',s.kitchenHits+' / '+(st===1?kneadGoal():shapeGoal()))
   $('kitchenStatus').append(progress)
  }
  if(st===3&&prevHeat!==s.fest.heat&&s.fest.heat===2)feedback(tr('노릇노릇, 딱 좋아요!','Golden and delicious!','Румяная корочка!'),true)
  if(st===1&&beats<lastBatch.beats)feedback(tr('좋은 박자! ','On beat! ','В такт! ')+lastBatch.beats+'/2',true)
  beats=lastBatch.beats;prevHeat=s.fest.heat
 }
 function showSkills(i,st){
  const bar=$('skillRibbon'),d=s.fest.batch
  const show=i>=0&&st>=1&&st<=4&&!d.quick&&$('lesson').hidden&&!d.parcel&&!cakeStudio.pending()&&!donutGlaze.pending()
  if(bar.hidden===show)bar.hidden=!show
  if(!show)return
  const shaping=st===2&&s.kitchenHits<shapeGoal()
  // Older guest saves can carry the previous oven result into preparation.
  const bits=bakebook.skillBits() & (st<3 ? ~4 : 15),key=[li(),i,st,shaping,d.beats,bits].join('/')
  if(bar.dataset.key===key)return
  bar.dataset.key=key
  const labels=[tr('박자','Beat','Такт'),festival.restLabel(i,true),i===4?tr('뒤집기','Flip','Переворот'):tr('불','Heat','Жар'),tr('토핑','Top','Декор')]
  labels.forEach((label,j)=>{
   const item=bar.children[j],earned=bits&(1<<j)
   const mode=earned?'earned':j===st-1&&!shaping?'current':j<st-1?'past':''
   if(item.className!==mode)item.className=mode
   const text=(earned?'✓ ':'')+label+(j===0&&st===1&&!earned?' '+d.beats+'/2':'')
   if(item.textContent!==text)item.textContent=text
  })
 }
 function draw(){
  if(!canvas)connect()
  const i=s.kitchenRecipe,st=s.kitchenStage
  $('workshop').classList.toggle('hasBatch',i>=0)
  $('workshop').classList.toggle('quickOven',st===3&&!!s.fest.batch.quick)
  cozyNav.stage(i,st)
  showSkills(i,st)
  $('workshop').classList.toggle('kneadingNow',st===1&&$('lesson').hidden)
  const decorating=cakeStudio.pending()||donutGlaze.pending(),active=decorating||i>=0&&(st===1||st===2&&s.kitchenHits<shapeGoal())
  $('workshop').classList.toggle('reachBoard',i>=0&&(st===1||st===2||decorating)&&$('lesson').hidden)
  const art=$('workArt')
  $('ovenNote').hidden=st!==3||s.fest.batch.quick||!$('lesson').hidden
  if(!cakeStudio.pending())delete art.dataset.cake
  art.toggleAttribute('data-glaze',donutGlaze.pending())
  art.tabIndex=active?0:-1
  if(active){art.setAttribute('role','button');artLabel(st)}
  else{art.removeAttribute('role');art.removeAttribute('aria-label')}
  canvas.hidden=i<0||st<1||st>3&&!decorating
  if(i<0){bakebook.plate(-1);return}
  const key=[i,st,s.kitchenOrderId,s.fest.batch.start].join(':')
  if(key!==stageKey){
   $('bakerCue').hidden=true
   if(st===3&&s.fest.batch.proof&&lastBatch===s.fest.batch)feedback(festival.restLabel(i)+tr(' 성공!',' · Perfect!',' · Отлично!'),true)
   stageKey=key;stamped=false;hand=null;previousHits=0
   if(st===0||st===1){
    picture(bakebook.src('bench'));picture(bakerPath.preparation(i)==='whisk'?cakeStudio.file('batter'):bakebook.src('dough'))
   }
   if(i===4){
    if(st===1)picture(donutGlaze.file('ring'))
    if(st===2)picture(donutGlaze.file('bare'))
   }
   if(i===9){
    if(st===1)picture(cakeStudio.file('pan'))
    if(st===2)picture(cakeStudio.file('baked'))
    if(st===3)for(const id of ['sheet','sandwich','spread'])picture(cakeStudio.file(id))
   }
   if(i===8&&st<=3){
    if(st<3)picture('assets/finish/ribbons.webp')
    picture('assets/finish/lattice.webp')
   }
   if(st<=2){
    if(i===0)picture(bakebook.src('starter'))
    const id={0:'laminated',3:'milk-pan',7:'cookie',8:'orchard',9:'shortcake'}[i]
    if(id)picture(bakebook.src(id))
    if([5,7,9].includes(i))picture(bakebook.garnish(i))
   }
   if(st===2){if([2,4,6].includes(i))picture(BREAD_ART[i]);picture(bakebook.src('oven'));picture($('finishedPic').getAttribute('href'))}
   if(document.body.classList.contains('bakingPage')&&$('lesson').hidden)scrollTo(0,0)
  }
  if(s.kitchenHits!==previousHits){change=performance.now();previousHits=s.kitchenHits}
  const o=s.activeOrder>=0?order(s.activeOrder):null,v=o&&storefront.visitor(o)
  set('leaveBench',tr('‹ 빵집','‹ Home','‹ Домой'))
  set('benchRecipe',st===5?$('plateLabel').querySelector('span').textContent:o?bakerPath.dish(o)+' × '+o.qty:$('activeOrderTitle').textContent)
  // Stock has already been credited when the tray reaches the plate.
  const remaining=o&&validKitchenOrder()?Math.max(0,o.qty-s.stock[o.i]):0
  const bulk=remaining>0&&(st===5||st===0&&s.stock[o.i]>0)
  if(bulk)set('benchRecipe',bakerPath.dish(o)+' · '+(o.qty-remaining)+' / '+o.qty)
  $('workshop').classList.toggle('partialOrder',bulk&&st===5)
  if(bulk&&st===5){
   set('repeatBake',tr('남은 '+remaining+'개 이어 굽기','Keep baking · '+remaining+' left','Допечь ещё '+remaining+' шт.'))
  }
  const daily=keepsake.challenge()
  const focus=[2,2,3,4][daily[0]]
  set('benchGuest',s.fest.batch.quick&&st===2?tr('모양을 잡으면 바로 구워요','Shape once to start baking','Один жест — и в печь'):
   s.fest.batch.quick&&st===3?tr('간편 제작 · 자동 굽기','Quick bake · automatic heat','Быстрая выпечка · в печи'):
   st===focus&&!s.memories.studio.stamps.includes(day())?
   tr('오늘의 도장 · ','Daily stamp · ','Печать дня · ')+daily[1]:v?v.name+' · '+t('stage'+Math.min(4,st)):growth.nickname(growth.worker()))
  const src=o?counter.portrait(o):window.v50Files['hamsters/'+growth.worker()+'/idle']
  if($('benchPortrait').getAttribute('src')!==src)$('benchPortrait').src=src
  bakebook.plate(st);tori.panel()
  guide(st)
  if(i===9&&st<5)set('benchGuest',cakeStudio.title())
  if(i===9&&st===0&&sameMix(s.mix,kitchenNeeds()))set('specialBakeButton',tr('반죽 섞기','Mix batter','Взбить тесто'))
  if(st===4&&!decorating&&$('lesson').hidden)set('kitchenStatus',tr('원하는 마무리를 누르거나 빵 위로 끌어와요.','Tap a finish or drag it onto the bread.','Выберите декор или перетащите его на выпечку.'))
  if(bulk)set('benchGuest',v.name+' · '+tr('재고에 보관 중','Saved in stock','В запасе')+' · '+tr(remaining+'개 더 필요',remaining+' more needed','Ещё '+remaining+' шт.'))
  bakeCoach.step(st)
  if(!canvas.hidden)wake()
 }
 return {draw,drawCup,stamp,topping,armFinish,clock,placeByButton,hint}
})()
