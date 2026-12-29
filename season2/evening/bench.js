import {rollingPin} from './pin.js'
import {craft,doughBowl,raw} from './season.js'
import {art} from './art.js'
export const clamp=x=>Math.max(0,Math.min(1,x))
export function drawMix(el,b,x=.5,y=.5,pressure=0){
 const c=el.getContext('2d'),w=b.work
 c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,360,360)
 const img=el.parentElement.querySelector('img')
 if(!img.complete||!img.naturalWidth)return
 const bowl=doughBowl(b.recipe)
 c.save();c.translate(180,180)
 c.shadowColor='#5c2f1688';c.shadowBlur=22;c.shadowOffsetY=7
 if(bowl){
  c.rotate(pressure?Math.atan2(y-.5,x-.5)+.8:0)
  c.drawImage(img,-142,-142,284,284)
  if(b.mix!==0){
   c.shadowColor='transparent';c.globalCompositeOperation='multiply'
   c.fillStyle=b.mix===2?'#814224bf':'#ffcd704a'
   c.beginPath();c.ellipse(0,12,110,110,0,0,Math.PI*2);c.fill()
  }
 }else{
  // A soft edge follows the roller, conserving thickness on the opposite side.
  const size=196+w*82
  c.translate((x-.5)*pressure*32,0)
  c.rotate((y-.5)*pressure*.18)
  c.scale(1+pressure*.09,.98-pressure*.08)
  c.drawImage(img,-size/2,-size/2,size,size)
  c.shadowColor='transparent'
  c.globalCompositeOperation='source-atop'
  c.fillStyle=['#fff2ce17','#ffb6383d','#54190994'][b.mix];c.fillRect(-160,-160,320,320)
  const edge=(x-.5)*270,g=c.createLinearGradient(edge-49,0,edge+49,0)
  g.addColorStop(0,'transparent');g.addColorStop(.38,'#74260055');g.addColorStop(.75,'#fff9cd66');g.addColorStop(1,'transparent')
  c.fillStyle=g;c.fillRect(-160,-160,320,320)
 }
 c.restore()
 if(!bowl)rollingPin(c,45+x*270,155+y*50,(y-.5)*.3)
}
export function beginStroke(a,e){
 const r=a.el.getBoundingClientRect()
 a.point=ev=>[clamp((ev.clientX-r.x)/r.width),clamp((ev.clientY-r.y)/r.height)]
 ;[a.u,a.v]=a.point(e)
 a.arc=0;a.travel=0
}
export function advance(a,e){
 const [u,v]=a.point(e),dx=u-a.u,dy=v-a.v
 const angle=(x,y)=>Math.atan2(y-.5,x-.5)
 const diff=angle(u,v)-angle(a.u,a.v)
 if(Math.hypot(u-.5,v-.5)>.09)a.arc+=Math.max(-.9,Math.min(.9,Math.atan2(Math.sin(diff),Math.cos(diff))))
 a.travel+=Math.hypot(dx,dy);a.u=u;a.v=v
 return {u,v,dx,dy}
}
export function moldArt(id,p){
 const stage=p.strokes
 const base={
  3:'base1',4:p.done?'base2':stage?'roll':'dough',5:p.done?'ring':'dough',6:stage?'pan':'batter',
  7:p.done?'ring':stage?'roll':'dough',8:['orchard','wire','net'][stage],9:stage?'pan':'batter',
  10:stage<2?'dough':'loaf',11:stage===3?'pan':'batter',12:stage?'ring':'dough',13:['orchard','wire','net','net'][stage]
 }[id]||raw[id]
 const lines=id===3?Array.from({length:stage},(_,j)=>'<i style="left:'+(27+18*j)+'%;top:'+(58-17*j)+'%"></i>').join(''):''
 const marks=id===11?Array.from({length:stage},(_,j)=>'<b style="transform:rotate('+(120*j)+'deg) translateY(-85%)"></b>').join(''):''
 return '<span class="model m'+id+'" style="--size:'+(p.done?.8+p.shape*.19:.81+stage*.04)+'">'+art(base)+lines+marks+'</span>'
}
// Short taps are also supported for single-switch and keyboard play.
export function stroke(b,i,a){
 const r=b.recipe,p=b.pans[i],j=p.strokes
 const dx=a?(a.u-a.startX):0,dy=a?(a.v-a.startY):0
 const x=Math.abs(dx),y=Math.abs(dy),diag=x>.09&&y>.07
 const loop=Math.abs(a?.arc||0)>1.3
 const valid={3:diag,4:diag&&dy>0&&(j?dx<0:dx>0),5:Math.hypot(a?.u-.5,a?.v-.5)>.17,6:loop,
  7:j?dy>.12:x>.15,8:j?y>.13:x>.14,9:x>.14,10:[y>.13,x>.14,dy<-.1][j],11:true,12:j?x>.13:loop,13:[diag&&dx>0&&dy>0,diag&&dx<0&&dy>0,dy>.12][j]}[r]
 if(a?.moved&&!valid&&!p.done)return false
 if(!p.done){
  p.strokes++
  p.done=p.strokes>=craft[r][1]
  p.shape=clamp(.22+Math.min(.72,(a?.travel||0)*.75))
 }else p.shape=a?.moved?clamp(.18+a.travel):p.shape>.5?.22:.88
 return true
}
