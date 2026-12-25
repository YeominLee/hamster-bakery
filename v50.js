const previewArt = (() => {
  const files = window.v50Files || {}
  let result, skin, images = {}
  // Hidden SVG images ignore loading="lazy". Observe the persistent outer SVG,
  // so rebuilding the level label cannot leave a detached image in the observer.
  const pending = new WeakMap()
  const visible = window.IntersectionObserver && new IntersectionObserver(entries=>{
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue
      const item = pending.get(target)
      if (item) item.image.setAttribute('href', item.src)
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
    if (pending.get(svg)?.image!==image) visible.observe(svg)
    pending.set(svg,{image,src})
  }
  function finish(job, paid) {
    result = {skin:s.skin, recipe:job.i, until:Date.now()+1150}
    if(paid)storefront.payout(paid)
  }
  function portrait(fallback) {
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
  return {finish,portrait,reveal,bread:()=>result?.recipe ?? s.selected}
})()
