// One mixer per page. The original on/off flags stay with each save.
const bakeryAudio=(()=>{
 let ctx,music,fx,loop,loading=false,paused=false
 const AudioEngine=location.protocol!=='file:'&&(window.AudioContext||window.webkitAudioContext)
 const media=new Map()
 function track(id){
  if(!media.has(id)){
   const a=new Audio('./assets/sound/'+id+'.mp3')
   a.loop=id==='morning'
   media.set(id,a)
  }
  return media.get(id)
 }
 function syncMedia(){
  for(const [id,a] of media){
   const bg=id==='morning'
   a.volume=bg?volumes.music*.006:volumes.sound*.005
   if(hidden()||!(bg?s.music:s.sound))a.pause()
  }
 }
 const clips=new Map(),playing=new Set(),recent=new Map()
 const key='hamster-volume-v1'
 const volumes={music:54,sound:68}
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  for(const id in volumes)if(Number.isFinite(saved?.[id]))volumes[id]=Math.min(100,Math.max(0,saved[id]))
 }catch{}
 const hidden=()=>paused||document.hidden
 const retryAfter=new Map()
 window.addEventListener('online',()=>{retryAfter.clear();sync()})
 function clip(id){
  if(performance.now()<retryAfter.get(id))return Promise.resolve(null)
  if(!clips.has(id))clips.set(id,fetch('./assets/sound/'+id+'.mp3')
    .then(r=>{if(!r.ok)throw Error('Audio unavailable');return r.arrayBuffer()})
    .then(bytes=>ctx.decodeAudioData(bytes)).catch(()=>{clips.delete(id);retryAfter.set(id,performance.now()+30000);return null}))
  return clips.get(id)
 }
 function level(bus,value){
  if(bus.target===value)return
  bus.target=value
  bus.gain.cancelScheduledValues(ctx.currentTime)
  bus.gain.setTargetAtTime(value,ctx.currentTime,.035)
 }
 function sync(){
  if(!AudioEngine)return syncMedia()
  if(!ctx)return
  level(music,s.music?volumes.music*.006:0)
  level(fx,s.sound?volumes.sound*.005:0)
  if(!s.music&&loop){loop.stop(ctx.currentTime+.18);loop=null}
  if(!s.sound)for(const n of playing)n.stop(ctx.currentTime+.08)
  if(!hidden()&&s.music&&!loop&&!loading&&!(performance.now()<retryAfter.get('morning'))){
   loading=true
   clip('morning').then(buffer=>{
    loading=false
    if(!buffer||!s.music||hidden()||loop)return
    loop=ctx.createBufferSource()
    loop.buffer=buffer;loop.loop=true;loop.connect(music)
    music.gain.cancelScheduledValues(ctx.currentTime)
    music.gain.setValueAtTime(0,ctx.currentTime)
    music.gain.linearRampToValueAtTime(volumes.music*.006,ctx.currentTime+.6)
    loop.start()
   })
  }
 }
 function unlock(){
  if(hidden()||(!s.music&&!s.sound))return
  try{
   if(!AudioEngine){
    const bg=s.music&&track('morning')
    syncMedia()
    if(bg&&bg.paused)bg.play().catch(()=>{})
    return
   }
   if(!ctx){
    ctx=new AudioEngine()
    music=ctx.createGain();fx=ctx.createGain()
    for(const bus of [music,fx]){bus.gain.value=0;bus.connect(ctx.destination)}
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
   sync()
   if(s.sound)for(const id of ['tap','dough','reward','sell','oven','letter'])clip(id)
  }catch{}
 }
 async function play(kind){
  if(!s.sound||hidden())return
  unlock()
  const id=['tap','dough','sell','oven','letter'].includes(kind)?kind:
    ['timeout','practice'].includes(kind)?'tap':'reward'
  const now=performance.now()
  if(now-(recent.get(id)??-Infinity)<(id==='reward'?320:75))return
  recent.set(id,now)
  if(!AudioEngine){
   const a=track(id)
   syncMedia()
   a.currentTime=0
   await a.play().catch(()=>{})
   return
  }
  if(!ctx)return
  const buffer=await clip(id)
  if(!buffer||!s.sound||hidden()||playing.size>=5||performance.now()-now>550)return
  const n=ctx.createBufferSource()
  n.buffer=buffer
  if(id==='dough'||id==='tap')n.playbackRate.value=.96+Math.random()*.08
  n.connect(fx);playing.add(n);n.onended=()=>playing.delete(n);n.start()
 }
 function visibility(){
  if(!AudioEngine)return hidden()?syncMedia():unlock()
  if(!ctx)return
  if(hidden()){
   for(const n of playing)n.stop()
   ctx.suspend().catch(()=>{})
  }else unlock()
 }
 document.addEventListener('visibilitychange',visibility)
 window.addEventListener('pagehide',()=>{paused=true;visibility()})
 window.addEventListener('pageshow',()=>{paused=false;visibility()})
 function open(){
  const dialog=document.createElement('dialog')
  dialog.id='soundPanel'
  dialog.setAttribute('aria-label',t('audioHelp'))
  dialog.style.cssText='width:min(340px,90vw);border:1px solid #dfbe97;background:#fff7eb;color:#633a2b;border-radius:24px;padding:22px;box-shadow:0 10px 55px #53221147'
  for(const id of ['music','sound']){
   const label=t(id==='music'?'music':'sfx')
   const button=document.createElement('button'),slider=document.createElement('input')
   const refresh=()=>{
    button.textContent=label+' · '+t(s[id]?'on':'off')
    button.setAttribute('aria-pressed',s[id])
   }
   button.style.cssText='width:100%;min-height:44px'
   button.onclick=()=>{$(id==='music'?'music':'sfx').click();refresh()}
   refresh()
   slider.type='range';slider.value=volumes[id];slider.setAttribute('aria-label',label)
   slider.style.cssText='width:100%;height:44px;accent-color:#915042'
   slider.oninput=()=>{
    volumes[id]=slider.valueAsNumber
    try{localStorage.setItem(key,JSON.stringify(volumes))}catch{}
    sync()
   }
   slider.onchange=()=>{if(id==='sound')play('dough')}
   dialog.append(button,slider)
  }
  const close=document.createElement('button')
  close.textContent=['닫기','Close','Закрыть'][li()]
  close.style.cssText='width:100%;min-height:44px'
  close.onclick=()=>dialog.close()
  dialog.append(close);dialog.onclose=()=>dialog.remove()
  document.body.append(dialog);dialog.showModal()
 }
 return {play,unlock,sync,open}
})()
