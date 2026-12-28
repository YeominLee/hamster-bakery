// Strawberry shortcake uses the regular kitchen, oven job and one-shot settlement.
// Cream and fruit are saved as part of that batch, never as a second order.
const cakeStudio=(()=>{
 const tr=(...labels)=>labels[li()]
 const file=name=>'assets/cake/'+name+'.webp'
 const spots=[[138,122],[222,122],[180,188]]
 const rare=()=>tr('레어 · 수제 수당 ×3','Rare · craft pay ×3','Редкий · за работу ×3')
 const active=()=>s.kitchenRecipe===9&&s.kitchenStage===4
 const pending=()=>active()&&(s.fest.batch.cream<3||s.fest.batch.marks.length<spots.length)
 const cooling=()=>pending()&&s.fest.batch.cream===0&&Date.now()<s.kitchenReadyAt+1600
 function restore(q,b,d){
  if(b.kitchenRecipe!==9)return
  d.cream=b.kitchenStage>=4?int(q.cream,0,3):0
  // Older batches already had berries placed before the oven. Keep those positions.
  if(b.kitchenStage>=4&&q.cream==null&&d.marks.length)d.cream=3
 }
 function phase(){
  if(!pending())return ''
  if(cooling())return 'cool'
  return s.fest.batch.cream<3?'cream':'fruit'
 }
 function title(){
  if(s.kitchenStage===1)return tr('반죽 섞기','Whisk batter','Взбивание')
  if(s.kitchenStage===2)return s.kitchenHits<shapeGoal()?tr('기포 빼기','Tap out bubbles','Убираем пузырьки'):tr('오븐 예열','Preheat oven','Разогрев духовки')
  if(s.kitchenStage===3)return tr('시트 굽기','Bake sponge','Выпечка коржа')
  if(cooling())return tr('시트 식히기','Cool sponge','Остужаем корж')
  if(pending())return phase()==='cream'?tr('생크림 바르기','Spread cream','Крем'):tr('딸기 장식','Add berries','Украшение')
  return t('stage'+Math.min(4,s.kitchenStage))
 }
 function hint(){
  const d=s.fest.batch
  if(cooling())return tr('시트를 잠깐 식혀요','Let the sponge cool','Дайте коржу остыть')
  if(d.cream<3){
   const next=[
    ['옆으로 밀어 시트 사이를 채워요','Swipe to fill the layers','Проведите, чтобы соединить коржи'],
    ['윗면을 쓸어 생크림을 펴요','Swipe to spread cream on top','Распределите крем движением по коржу'],
    ['한 번 더 밀어 매끈하게 다듬어요','Swipe again to smooth the cream','Проведите ещё раз, чтобы выровнять крем']
   ]
   return tr(...next[d.cream])+' · '+d.cream+'/3'
  }
  return tr('동그라미를 눌러 딸기를 올려요','Tap the rings to add berries','Касайтесь кружков, чтобы положить клубнику')+' · '+d.marks.length+'/3'
 }
 function free(){
  return spots.filter(([x,y])=>!s.fest.batch.marks.some(([u,v])=>Math.hypot(x-u,y-v)<38))
 }
 function apply(point){
  if(!pending()||cooling()||s.job)return
  const d=s.fest.batch
  if(d.cream<3)d.cream++
  else{
   const choices=free()
   const loc=point?choices.find(([x,y])=>Math.hypot(point.x-x,point.y-y)<=44):choices[0]
   if(!loc)return
   d.marks.push(loc.slice())
   // The finish bonus begins after the last berry, not when the oven stops.
   if(!pending())s.kitchenReadyAt=Date.now()
  }
  sound('tap')
 }
 function wire(art,point){
  let drag
  art.addEventListener('pointerdown',e=>{
   if(!pending()||cooling()||!e.isPrimary||e.button!==0)return
   const p=point(e)
   if(Math.hypot(p.x-180,p.y-155)>144)return
   drag={...p,id:e.pointerId,batch:s.fest.batch,step:phase(),dir:0}
   art.setPointerCapture(e.pointerId)
  })
  function move(e){
   const a=drag
   if(!a||a.id!==e.pointerId||a.batch!==s.fest.batch||a.step!==phase())return
   const p=point(e),dx=p.x-a.x,dy=p.y-a.y
   if(a.step==='fruit'){
    if(e.type==='pointerup'&&Math.hypot(dx,dy)<28)act(()=>apply(p))
    return
   }
   const dir=Math.sign(dx)
   if(a.dir===dir){a.x=p.x;return}
   if(Math.abs(dx)<65||Math.abs(dy)>Math.abs(dx)||p.y<25||p.y>290)return
   a.x=p.x;a.y=p.y;a.dir=dir
   act(()=>apply())
  }
  art.addEventListener('pointermove',move)
  art.addEventListener('pointerup',e=>{move(e);if(drag?.id===e.pointerId)drag=null})
  for(const type of ['pointercancel','lostpointercapture'])art.addEventListener(type,e=>{if(drag?.id===e.pointerId)drag=null})
 }
 function paint(ctx,draw){
  const d=s.fest.batch
  if(d.cream<3)return draw(file(['sheet','sandwich','spread'][d.cream]),180,180,308)
  draw(bakebook.src('shortcake'),180,180,308)
  for(const [x,y] of d.marks)draw(bakebook.garnish(9),x,y,63)
  ctx.save();ctx.lineWidth=2.7;ctx.strokeStyle='#a74642';ctx.fillStyle='#fffc'
  ctx.setLineDash([5,4])
  for(const [x,y] of free()){
   ctx.beginPath();ctx.arc(x,y,26,0,Math.PI*2);ctx.fill();ctx.stroke()
  }
  ctx.restore()
 }
 return {file,rare,pending,cooling,phase,title,hint,restore,apply,wire,paint}
})()
