const previewArt = (() => {
  const files = window.v50Files || {}
  let result, skin, images = {}
  // [WebP width, CSS slot]. Keep the original src for enlarged views and fallbacks.
  const miniSizes={"furniture/15":[112,"26px"],"furniture/35":[112,"26px"],"furniture/25":[112,"26px"],"furniture/45":[112,"26px"],"furniture/4":[416,"32vw"],"furniture/1":[416,"32vw"],"ingredients/6":[416,"32vw"],"ingredients/4":[416,"15vw"],"breads/signature/9":[352,"26.5vw"],"breads/signature/5":[256,"19vw"],"customers/0":[256,"10vh"],"breads/0":[256,"10vh"]}
  function compact(img,key,slot){
    const src=files[key],size=miniSizes[key]
    if(!src||img.getAttribute('src')===src&&(!size||img.srcset))return
    if(size){
      img.sizes=slot||size[1]
      img.srcset=src.replace('assets/v50/','assets/v50/mini/')+' '+size[0]+'w, '+src+' '+(key.startsWith('customers/')?512:768)+'w'
    }else{
      img.removeAttribute('srcset')
      img.removeAttribute('sizes')
    }
    img.src=src
  }
  // Hidden SVG images ignore loading="lazy". Observe the persistent outer SVG,
  // so rebuilding the level label cannot leave a detached image in the observer.
  const pending = new WeakMap()
  const visible = window.IntersectionObserver && new IntersectionObserver(entries=>{
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue
      for(const {image,src} of pending.get(target)?.values()||[]){
        if(image.ownerSVGElement===target)image.setAttribute('href',src)
      }
      pending.delete(target)
      visible.unobserve(target)
    }
  },{rootMargin:'100px'})
  function reveal(image,src) {
    const svg=image.ownerSVGElement
    if (!visible || !svg || image.hasAttribute('href')) {
      if (image.getAttribute('href')!==src) image.setAttribute('href',src)
      return
    }
    let layers=pending.get(svg)
    if(!layers){
      layers=new Map()
      pending.set(svg,layers)
      visible.observe(svg)
    }
    const current=layers.get(image.id)
    if(current?.image!==image||current.src!==src)layers.set(image.id,{image,src})
  }
  function finish(job, paid) {
    result = {skin:s.skin, recipe:job.i, until:Date.now()+1150}
    if(paid)storefront.payout(paid)
  }
  function portrait(fallback) {
    if(!home.active)return fallback
    const changed=skin!==s.skin
    skin=s.skin
    const idle=regalia.src(skin)
    if(changed||images.idle?.path!==idle){
      if(changed)images={}
      for(const state of changed?['idle','baking','celebrate']:['idle']){
        const src=state==='idle'?idle:files['hamsters/'+skin+'/'+state]
        if(!src)continue
        const image=images[state]=new Image()
        image.path=src
        if(state==='idle'&&src!==PORTRAITS[skin]){
          const base=PORTRAITS[skin]
          image.onerror=()=>{image.onerror=null;image.src=base}
        }
        if(state!=='idle')image.fetchPriority='low'
        image.src=src
        image.decode().catch(()=>{})
      }
    }
    if (s.job || result?.skin !== skin || result?.until <= Date.now()) result = null
    const state = s.job ? 'baking' : result ? 'celebrate' : 'idle'
    const button = $('bake')
    if (button.dataset.phase !== state) button.dataset.phase = state
    const image = images[state]
    return image?.naturalWidth ? image.src : fallback
  }
  return {finish,portrait,reveal,compact,bread:()=>result?.recipe ?? s.selected}
})()
