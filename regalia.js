// Each unlock is a full, independently painted portrait. Never apply gear to
// a baking or celebration pose. Previewing a locked outfit is read-only.
const regalia=(()=>{
 function src(id,preview=false){
  const level=preview?8:growth.wearing(id)?growth.level(id):1
  const state=level>=8?'master':level>=5?'honor':level>=3?'mantle':level>=2?'pin':'idle'
  const prefix='hamsters/'+id+'/'
  return window.v50Files[prefix+state]||(level>=3&&(window.v50Files[prefix+'mantle']||window.v50Files[prefix+'pin']))||PORTRAITS[id]
 }
 function portrait(id,preview=false,base=false){
  const image=artImage(base?PORTRAITS[id]:src(id,preview))
  image.onerror=()=>{
   image.onerror=null
   if(image.getAttribute('src')!==PORTRAITS[id])image.src=PORTRAITS[id]
  }
  return image
 }
 return {src,portrait}
})()
