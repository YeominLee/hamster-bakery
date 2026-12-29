let allowMusic=true
export function soundtrack(on){allowMusic=on}
let ac,muted=false,music,active=false
const files=new Map()
const decoded=new Map(),playing=new Set()
const soundFile=id=>/^(1[2-9]|2[0-6])-/.test(id)?'../assets/sound/characters/'+id+'.mp3':'audio/'+id+'.mp3'
function sample(id){
 if(!decoded.has(id)){
  const task=fetch(soundFile(id)).then(r=>r.arrayBuffer()).then(a=>ac.decodeAudioData(a)).catch(()=>{decoded.delete(id);return null})
  decoded.set(id,task)
 }
 return decoded.get(id)
}
function clip(id){
 if(!files.has(id)){
  const a=new Audio(soundFile(id))
  a.preload='auto'
  files.set(id,a)
 }
 return files.get(id)
}
export function sound(on){
 muted=!on
 if(!active||muted||document.hidden){
  music?.pause()
  for(const a of files.values())if(!a.paused)a.pause()
  for(const src of playing)src.stop()
  return
 }
 if(!allowMusic)return
 if(!music){music=clip('morning');music.loop=true;music.volume=.17}
 if(music.paused)music.play().catch(()=>{})
}
export function unlock(){
 active=true
 try{ac??=new (window.AudioContext||window.webkitAudioContext)()
 if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}
 sound(!muted)
}
export async function play(id,volume=.58){
 if(!active||muted||document.hidden)return
 if(ac){
  const start=performance.now(),buffer=await sample(id)
  if(muted||document.hidden||performance.now()-start>1400)return
  if(buffer){
   const src=ac.createBufferSource(),gain=ac.createGain()
   gain.gain.value=volume;src.buffer=buffer
   src.connect(gain);gain.connect(ac.destination)
   playing.add(src);src.onended=()=>playing.delete(src);src.start()
   return
  }
 }
 const a=clip(id)
 try{a.volume=volume;a.currentTime=0;a.play().catch(()=>{})}catch{}
}
// Tiny tapered crackles, from a soft crumb to a crisp snap. No recorded voices needed.
export function crumb(crisp,heat=false){
 if(!ac||muted||document.hidden)return
 const n=heat?1:crisp?9:4
 for(let i=0;i<n;i++){
  const t=ac.currentTime+i*(.016+Math.random()*.012)
  const len=heat?.13:crisp?.027:.052
  const buf=ac.createBuffer(1,Math.ceil(ac.sampleRate*len),ac.sampleRate)
  const a=buf.getChannelData(0)
  for(let j=0;j<a.length;j++)a[j]=(Math.random()*2-1)*(1-j/a.length)**4
  const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain()
  filter.type='bandpass';filter.frequency.value=(heat?1100:crisp?2400:480)*(.75+Math.random()*.6)
  filter.Q.value=heat?.5:.85
  gain.gain.value=heat?.048:(crisp?.31:.36)*(n-i)/n
  src.buffer=buf;src.connect(filter);filter.connect(gain);gain.connect(ac.destination);src.start(t)
 }
}
