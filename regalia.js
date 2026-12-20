// Two independently equipped layers around the unmodified 1:1 idle portrait.
// Anchor points are in portrait space, independent of the current viewport.
const regalia=(()=>{
 const cuts=[
  [46,71,'#124c41','#70ae84',0],[47,67,'#293969','#90a6d4',1],
  [55,56,'#91243d','#f8899d',2],[54,63,'#10234c','#4772bb',3],
  [56,50,'#562450','#af6699',1],[35,65,'#752112','#f59946',0],
  [41,76,'#215451','#9bcab5',4],[60,65,'#744494','#e5baf7',2],
  [52,60,'#622f23','#c99462',0],[65,62,'#49552a','#c5bc6f',3],
  [50,55,'#49711f','#bed681',2],[50,69,'#1f3250','#698bb1',0],
  [50,63,'#371563','#9061cf',4],[46,62,'#926019','#fff0a5',1],
  [56,47,'#790d22','#ed3c4d',4],[45,49,'#201423','#655b71',3]
 ]
 const cache=new Map()
 function layers(id,lv){
  const rank=lv>=8?4:lv>=5?3:lv>=3?2:1
  const key=id+'-'+rank
  if(cache.has(key))return cache.get(key)
  const [x,y,base,silk,cut]=cuts[id]
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=480
  const c=canvas.getContext('2d')
  c.scale(4.8,4.8)
  function gradient(g,colors){
   colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
   return g
  }
  const gold=['#753b15','#e9a847','#fff4a5','#c68228','#ffe494','#97511f']
  const thread=gradient(c.createLinearGradient(5,48,20,94),gold)
  function edge(path,width,ink){
   c.lineWidth=width;c.strokeStyle=ink;c.stroke(path)
  }
  function disk(r,color){
   c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill()
  }
  function capeSide(){
   const hems=[
    'Q 4 90 13 89 Q 20 95 29 92 Q 40 96 51 91',
    'C 2 76 8 83 16 83 Q 27 91 51 82',
    'C 1 62 10 65 15 66 C 2 73 11 82 21 78 Q 19 91 50 85',
    'L 7 98 L 26 86 L 35 96 L 51 80',
    'C 7 94 36 97 51 88'
   ]
   const end=[86,72,53,81,89][cut]
   const shoulder=cut===2?'M 51 49 Q 27 55 3 53 ':'M 51 39 C 23 38 21 50 15 61 Q 10 '+(end-6)+' 3 '+end+' '
   const path=new Path2D(shoulder+hems[cut]+' Z')
   c.save()
   c.clip(path)
   const satin=gradient(c.createLinearGradient(12,50,30,85),[silk,base,'#241520',base,silk,base])
   c.fillStyle=satin;c.fillRect(0,30,55,70)
   for(let i=0;i<6;i++){
    const u=i*7+2,v=21+i*3
    const g=gradient(c.createLinearGradient(u,78,u+11,84),[base,silk,base,'#261127'])
    c.fillStyle=g
    c.beginPath();c.moveTo(v,43)
    c.bezierCurveTo(v-5,53,u+10,80,u-7,96)
    c.lineTo(u+9,103);c.quadraticCurveTo(u+6,80,v,43);c.fill()
   }
   c.fillStyle=gradient(c.createLinearGradient(10,50,22,90),['#fff3cd45','#0800112a','#08001156'])
   c.fillRect(0,35,55,65)
   if(rank>=3){
    for(let i=0;i<5;i++){
     c.save();c.translate(9+i*5,(cut===2?54:74)+i*1.8)
     c.rotate(.47-i*.16)
     const sprig=new Path2D('M0 7 Q-2 2 1 -4 M0 5 Q-4 4 -3 1 Q-1 2 0 5 M-0.5 3 Q3 2 3 -1 Q0 -1 -0.5 3')
     edge(sprig,.38,thread);disk(.56,'#ffe8a1');c.restore()
    }
   }
   edge(path,rank===4?5:2.6,thread)
   edge(path,1.3,base)
   if(rank===4){c.setLineDash([.4,.7]);edge(path,7,'#fff2b19c')}
   c.restore()
   edge(path,.36,'#935821')
  }
  let back=''
  if(rank>=2){
   capeSide()
   c.save();c.translate(100,0);c.scale(-1,1);capeSide();c.restore()
   back=canvas.toDataURL('image/png')
   c.clearRect(0,0,100,100)
  }
  c.translate(x,y)
  const scale=rank===1 ? .76 : 1
  c.scale(scale,scale)
  const metal=gradient(c.createLinearGradient(-3,-5,3,5),gold)
  c.shadowColor='#30150a9e';c.shadowBlur=4;c.shadowOffsetY=3
  if(rank>=2){
   for(const sign of [1,-1]){
    c.save();c.scale(sign,1)
    const ribbon=new Path2D('M -2 0 L -6 11 L -2.7 9 L -1 12 L 1 0 Z')
    c.fillStyle=gradient(c.createLinearGradient(-5,3,0,5),[base,silk,base])
    c.fill(ribbon);edge(ribbon,.32,metal);c.restore()
   }
  }
  disk(4.6,metal);c.shadowColor='transparent'
  if(rank>=3){
   const count=7+id%5
   for(let i=0;i<count;i++){
    c.rotate(2*Math.PI/count);c.save();c.translate(0,4.1)
    disk(rank===4?1.4:1,metal);disk(.63,rank===4?'#fff6d7':silk);c.restore()
   }
  }
  disk(3.6,'#60330f');disk(3.3,metal)
  disk(2.55,gradient(c.createRadialGradient(-.8,-1,0,0,0,2.8),['#fffce3',silk,base,'#2a1622',silk]))
  const layers={back,front:canvas.toDataURL('image/png')}
  if(cache.size>=6)cache.delete(cache.keys().next().value)
  cache.set(key,layers)
  return layers
 }
 function mount(image,id,kind,preview=false){
  if(!preview&&!growth.wearing(id))return
  const {back,front}=layers(id,preview?10:growth.level(id))
  for(const [side,src] of [['before',back],['after',front]]){
   if(!src)continue
   const layer=new Image()
   layer.className=kind+'Gear';layer.alt='';layer.src=src
   image[side](layer)
  }
 }
 let lastHero=''
 function hero(idle){
  const id=s.skin,show=idle&&growth.wearing(id)
  const key=show?id+'/'+growth.level(id):'off'
  if(key===lastHero)return
  lastHero=key
  const gear=show?layers(id,growth.level(id)):null
  for(const [key,src] of [['heroCloak',gear?.back],['heroPin',gear?.front]]){
   const image=$(key),visibility=src?'visible':'hidden'
   if(src&&image.getAttribute('href')!==src)image.setAttribute('href',src)
   if(image.getAttribute('visibility')!==visibility)image.setAttribute('visibility',visibility)
  }
 }
 return {hero,mount}
})()
