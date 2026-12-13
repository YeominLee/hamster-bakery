const previewArt = (() => {
  const files = window.v50Files || {}
  let result, skin, images = {}
  function finish(job, amount) {
    result = {skin:s.skin, recipe:job.i, amount, until:Date.now()+1150}
  }
  function portrait(fallback) {
    if (skin !== s.skin) {
      skin = s.skin
      images = {}
      for (const state of ['idle','baking','celebrate']) {
        const src = files['hamsters/'+skin+'/'+state]
        if (!src) continue
        const image = images[state] = new Image()
        image.src = src
        image.decode().catch(()=>{})
      }
    }
    if (s.job || result?.skin !== skin || result?.until <= Date.now()) result = null
    const state = s.job ? 'baking' : result ? 'celebrate' : 'idle'
    const button = $('bake')
    if (button.dataset.phase !== state) button.dataset.phase = state
    const reward = $('batchReward')
    const label = result?.amount ? '+'+fmt(result.amount) : ''
    if (reward.textContent !== label) reward.textContent = label
    const image = images[state]
    return image?.naturalWidth ? image.src : fallback
  }
  function install() {
    for (const [key,list] of [['REAL_WORK',REAL_WORK],['REAL_BUILDINGS',REAL_BUILDINGS]]) {
      list.forEach((old,i)=>{list[i]=files['backgrounds/'+key+i] || old})
    }
    for (const [group,list] of [['breads',BREAD_ART],['breads/signature',SIGNATURE_ART],['luxury',LUXURY_ART],['hamsters',PORTRAITS]]) {
      list.forEach((src,i)=>{
        const key = group==='hamsters' ? group+'/'+i+'/idle' : group==='luxury' && i===4 ? 'islands/4' : group+'/'+i
        if (files[key]) list[i]=files[key]
      })
    }
  }
  return {install,finish,portrait,bread:()=>result?.recipe ?? s.selected}
})()
