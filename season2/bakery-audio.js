// One mixer per page. The original on/off flags stay with each save.
const bakeryAudio=(()=>{
 let ctx,music,fx,loop,loading=false,paused=false
 const AudioEngine=location.protocol!=='file:'&&(window.AudioContext||window.webkitAudioContext)
 const media=new Map()
 // Keep quick replays warm, without pinning every decoded voice for the session.
 // The worker still holds the original MP3 for offline use after eviction.
 const voices=new Set(),maxVoices=12
 function remember(id){
  if(!id.startsWith('characters/'))return
  voices.delete(id);voices.add(id)
  if(voices.size<=maxVoices)return
  const oldest=voices.values().next().value
  voices.delete(oldest)
  clips.delete(oldest)
  const a=media.get(oldest)
  if(a){
   a.pause();a.removeAttribute('src');a.load()
   media.delete(oldest)
  }
 }
 function track(id){
  remember(id)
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
 const key='hb.together.volume.1'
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
  remember(id)
  if(clips.has(id))return clips.get(id)
  const task=fetch('./assets/sound/'+id+'.mp3')
   .then(r=>{if(!r.ok)throw Error('Audio unavailable');return r.arrayBuffer()})
   .then(bytes=>ctx.decodeAudioData(bytes)).catch(()=>{
    if(clips.get(id)===task){clips.delete(id);retryAfter.set(id,performance.now()+30000)}
    return null
   })
  clips.set(id,task)
  return task
 }
 function level(bus,value){
  if(bus.target===value)return
  bus.target=value
  bus.gain.cancelScheduledValues(ctx.currentTime)
  bus.gain.setTargetAtTime(value,ctx.currentTime,.035)
 }
 function sync(){
  if(!s.sound&&activeVoice)hush()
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
   if(s.sound){clip('tap');clip('dough')}
  }catch{}
 }
 // Stable counter.key IDs: 7 shop guests, 4 seasonal visitors, 16 visiting bakers, then neighborhood friends.
 const moods=['hello','reply','joy','sad']
 const cue=(id,mood)=>'characters/'+id+'-'+mood
 const positive=['hello','reply','joy']
 const rotations=new Map()
 let voiceRevision=0,activeVoice
 function hush(){
  voiceRevision++
  if(!activeVoice)return
  if(!AudioEngine)activeVoice.pause()
  else{
   const {source,gain}=activeVoice
   gain.gain.setTargetAtTime(0,ctx.currentTime,.008)
   source.stop(ctx.currentTime+.04)
  }
  activeVoice=null
 }
 function prepare(id,stage='arrive'){
  unlock()
  if(!ctx||!s.sound||hidden())return
  if(stage==='parcel'){
   clip('letter');clip('sell');clip(cue(id,'joy'))
  }else if(stage==='refuse'){
   clip('paws');clip('bell');clip(cue(id,'sad'))
  }else{
   if(stage==='arrive'){clip('bell');clip('paws')}
   clip(cue(id,'hello'));clip(cue(id,'reply'))
  }
 }
 // A small shuffle bag per baker. Use all three reactions before refilling,
 // and don't repeat the last sound across refills or after a long press.
 function tapBaker(id){
  if(!s.sound||hidden())return
  const turn=rotations.get(id)||{left:[],last:null}
  if(!turn.left.length)turn.left=positive.slice()
  const choices=turn.left.filter(m=>m!==turn.last)
  const next=choices[Math.floor(Math.random()*choices.length)]
  turn.left.splice(turn.left.indexOf(next),1)
  turn.last=next
  rotations.set(id,turn)
  voice(id,next)
  if(ctx)for(const mood of turn.left)clip(cue(id,mood))
 }
 function petBaker(id){
  rotations.set(id,{left:[],last:'joy'})
  voice(id,'joy')
 }
 function voice(id,mood='hello'){
  if(!Number.isInteger(id)||id<0||id>=counter.total||!moods.includes(mood)||!s.sound||hidden())return
  const key=cue(id,mood)
  hush()
  return play(key,1,voiceRevision)
 }
 async function play(kind,rate=1,revision=null){
  if(!s.sound||hidden())return
  unlock()
  const talking=revision!==null
  const id=talking||['tap','dough','sell','oven','letter','bell','paws'].includes(kind)?kind:
    ['timeout','practice'].includes(kind)?'tap':'reward'
  // The guest thanks us first. The till plays its own payment cue just afterwards.
  if(id==='reward'&&document.querySelector('.serviceFloor[data-mode="handoff"]'))return
  const now=performance.now()
  if(!talking&&now-(recent.get(id)??-Infinity)<(id==='reward'?320:75))return
  recent.set(id,now)
  if(!AudioEngine){
   const a=track(id)
   syncMedia()
   if(talking)activeVoice=a
   a.currentTime=0;a.playbackRate=rate
   await a.play().catch(()=>{})
   return
  }
  if(!ctx)return
  const buffer=await clip(id)
  if(!buffer||!s.sound||hidden()||(talking?revision!==voiceRevision:playing.size>=5)||performance.now()-now>550)return
  const n=ctx.createBufferSource()
  n.buffer=buffer;n.playbackRate.value=rate
  if(id==='dough'||id==='tap')n.playbackRate.value=.96+Math.random()*.08
  if(talking){
   const gain=ctx.createGain()
   n.connect(gain);gain.connect(fx)
   activeVoice={source:n,gain}
  }else n.connect(fx)
  playing.add(n)
  n.onended=()=>{
   playing.delete(n)
   if(activeVoice?.source===n)activeVoice=null
  }
  n.start()
 }
 function visibility(){
  if(hidden())hush()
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
 return {shift(v){paused=v;visibility()},play,unlock,sync,open,voice,prepare,hush,tapBaker,petBaker}
})()
