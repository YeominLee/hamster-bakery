// Adapted from the original workbench, in 360-unit board coordinates.
export function rollingPin(ctx,x,y,angle){
 const shadow=d=>{ctx.shadowColor="#57240266";ctx.shadowBlur=8;ctx.shadowOffsetY=d}
 const gradient=(g,colors)=>{colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g}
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
 pin(x,y,angle)
}
