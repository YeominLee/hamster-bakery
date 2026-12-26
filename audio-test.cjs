const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path')
const server=http.createServer((req,res)=>{
 const file=path.resolve('.'+new URL(req.url,'http://localhost').pathname)
 if(!file.startsWith(process.cwd()+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end()
 res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.mp3':'audio/mpeg','.webp':'image/webp'})[path.extname(file)]||'application/octet-stream')
 fs.createReadStream(file).pipe(res)
})
async function test(engine,width,fallback=false){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
 const p=await browser.newPage({viewport:{width,height:800},isMobile:true,hasTouch:true,locale:'ko-KR',serviceWorkers:'block'})
 const url='http://127.0.0.1:'+server.address().port+'/'
 await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 if(fallback)await p.addInitScript(()=>{
  window.AudioContext=undefined;window.webkitAudioContext=undefined
  window.tracks=[]
  const Native=window.Audio
  window.Audio=function(src){const a=new Native(src);tracks.push(a);return a}
 })
 await p.addInitScript(()=>{
  window.starts=[];window.voiced=[];window.voicesPlaying=new Set()
  if(!window.AudioBufferSourceNode||!window.AudioContext)return
  // A replay after eviction gets a new AudioBuffer. Identify the actual audio
  // by its complete MP3 content without retaining the decoded buffer in the test.
  const buffers=new WeakMap()
  const decode=AudioContext.prototype.decodeAudioData
  AudioContext.prototype.decodeAudioData=async function(bytes,...args){
    const hash=crypto.subtle.digest('SHA-256',bytes)
    const buffer=await decode.call(this,bytes,...args)
    buffers.set(buffer,Array.from(new Uint8Array(await hash)).join('.'))
    return buffer
  }
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
    starts.push([this.loop,this.buffer.duration]);window.engine=this.context
    if(!buffers.has(this.buffer))throw Error('Unknown audio source')
    if(!this.loop){
     voiced.push(buffers.get(this.buffer)+'@'+this.playbackRate.value)
     voicesPlaying.add(this);this.addEventListener('ended',()=>voicesPlaying.delete(this))
    }
    return start.apply(this,args)
  }
 })
 p.setDefaultTimeout(6000)
 await p.goto(url+'index.html');await require('./tools/first-visit.cjs')(p)
 const tap=q=>p.locator(q).tap()
 await tap('#trial')
 assert(await p.evaluate(()=>s.sound&&!s.music))
 await tap('#storefront .audioMenu')
 await tap('#soundPanel button:nth-of-type(2)')
 assert(await p.evaluate(()=>!s.sound))
 await tap('#soundPanel button:first-child')
 if(!await p.evaluate(()=>!!(window.AudioContext||window.webkitAudioContext))){
  await tap('#soundPanel button:nth-of-type(2)')
  assert(await p.evaluate(()=>s.music&&s.sound))
  await tap('#soundPanel button:last-child')
  assert.deepEqual(errors,[])
  if(fallback){
   await p.waitForFunction(()=>tracks.some(a=>a.loop&&a.currentTime>0)&&tracks.some(a=>!a.loop&&a.currentTime>0))
   await p.evaluate(()=>bakeryAudio.voice(0))
   await p.waitForFunction(()=>tracks.some(a=>a.src.endsWith('/characters/0-hello.mp3')&&a.currentTime>0))
   await p.evaluate(()=>bakeryAudio.voice(0,'joy'))
   await p.waitForFunction(()=>tracks.some(a=>a.src.endsWith('/characters/0-joy.mp3')&&a.currentTime>0))
   assert(await p.evaluate(()=>tracks.find(a=>a.src.endsWith('/characters/0-hello.mp3')).paused))
   const sources=await p.evaluate(async()=>{
    for(let i=15;i<31;i++)await bakeryAudio.voice(i,'reply')
    return tracks.filter(a=>a.getAttribute('src')?.includes('/characters/')).map(a=>a.src.split('/').pop())
   })
   assert.deepEqual(sources,Array.from({length:12},(_,i)=>(19+i)+'-reply.mp3'))
   await p.evaluate(()=>bakeryAudio.voice(0))
   await p.waitForFunction(()=>tracks.some(a=>a.src.endsWith('/characters/0-hello.mp3')&&a.currentTime>0))
   await p.evaluate(()=>dispatchEvent(new Event('pagehide')))
   assert(await p.evaluate(()=>tracks.every(a=>a.paused)))
   assert.deepEqual(errors,[])
   console.log('Chrome HTML audio playback, 12-voice limit, reload and pause OK')
   return
  }
  console.log(engine.name(),width,'controls OK, audio playback UNVERIFIED (no AudioContext)')
  return
 }
 await p.waitForFunction(()=>starts.some(([loop,len])=>loop&&len>95))
 await tap('#soundPanel button:nth-of-type(2)')
 await p.waitForFunction(()=>starts.some(([loop])=>!loop))
 await p.locator('#soundPanel input').first().fill('31')
 await tap('#soundPanel button:last-child')
 for(const k of ['tap','dough','oven','sell','letter']){await p.evaluate(k=>bakeryAudio.play(k),k);await p.waitForTimeout(130)}
 assert.equal(await p.evaluate(()=>starts.filter(a=>a[0]).length),1)
 assert.equal(await p.evaluate(()=>new Set(starts.map(a=>a[1])).size),7)
 await p.waitForTimeout(1200)
 await p.evaluate(()=>{voiced.length=0})
 // Every character has separate greeting, answer, payment and refusal recordings.
 for(let i=0;i<126;i++){
  await p.evaluate(i=>i<124?bakeryAudio.voice(i%31,['hello','reply','joy','sad'][Math.floor(i/31)]):bakeryAudio.play(['bell','paws'][i-124]),i)
  await p.waitForFunction(i=>voiced.length>i,i)
  await p.waitForTimeout(68)
  if(i<124)assert.equal(await p.evaluate(()=>voicesPlaying.size),1)
 }
 assert.equal(await p.evaluate(()=>new Set(voiced).size),126)
 assert.equal(await p.evaluate(()=>new Set(voiced.map(v=>v.split('@')[0])).size),126)
 assert(await p.evaluate(()=>voiced.every(v=>v.endsWith('@1'))))
 console.log('31 guests x 4 separate recordings plus bell and footsteps, no pitch shifting or overlap')
 // A long press on the home portrait plays that baker's joy clip, once.
 const hero=p.locator('#storefront .character')
 const bounds=await hero.boundingBox()
 await p.mouse.move(bounds.x+bounds.width/2,bounds.y+bounds.height/2)
 await p.evaluate(()=>{window.savedSkins=s.unlockedSkins;s.unlockedSkins=Array.from({length:16},(_,i)=>i)})
 for(let i=0;i<16;i++){
  await p.evaluate(i=>{s.skin=i;render()},i)
  await p.mouse.down();await p.waitForTimeout(530);await p.mouse.up()
  await p.waitForFunction(i=>voiced.length>126+i,i)
  assert(await p.evaluate(i=>voiced.length===127+i&&voiced[126+i]===voiced[62+11+i]&&!s.job,i))
 }
 await p.evaluate(()=>{s.skin=0;s.unlockedSkins=savedSkins;save()})
 console.log('All 16 home portraits react to petting with their own happy sound')
 // Tap the actual storefront, including taps while the first batch is in the oven.
 await p.evaluate(()=>{
  window.vocalIds=voiced.slice(0,124)
  window.beforeTaps=s
  s=JSON.parse(JSON.stringify(s))
  s.unlockedSkins=Array.from({length:16},(_,i)=>i)
  window.tappedSounds=()=>voiced.filter(v=>vocalIds.includes(v))
 })
 const tapHero=()=>p.touchscreen.tap(bounds.x+bounds.width/2,bounds.y+bounds.height/2)
 const batch=()=>p.evaluate(()=>[s.job,s.gold,s.sold,s.baked,s.stock])
 for(let i=0;i<16;i++){
  await p.evaluate(i=>{s.skin=i;s.job=null;s.energy=100;s.restUntil=0;render();voiced.length=0},i)
  const before=await batch()
  await tapHero()
  await p.waitForFunction(()=>tappedSounds().length===1)
  assert.deepEqual(await batch(),before)
  await tap('#storefront .spot-oven')
  await tap('.stationQuick')
  await p.waitForFunction(()=>s.job?.mode==='normal'&&tappedSounds().length===1)
  await p.evaluate(()=>{s.job.end=Date.now()+60000})
  const started=await batch()
  assert.equal(started[0].baker,i)
  for(let k=1;k<6;k++){
   await tapHero()
   await p.waitForFunction(k=>tappedSounds().length===k+1,k)
  }
  const moods=await p.evaluate(i=>tappedSounds().map(v=>[11+i,42+i,73+i].indexOf(vocalIds.indexOf(v))),i)
  assert.deepEqual(moods.slice(0,3).sort(),[0,1,2])
  assert.deepEqual(moods.slice(3).sort(),[0,1,2])
  assert.notEqual(moods[0],2,'no repeat after petting')
  assert.notEqual(moods[2],moods[3],'no repeat across rounds')
  assert.deepEqual(await batch(),started)
 }
 await p.evaluate(()=>{s.sound=false;bakeryAudio.sync();voiced.length=0})
 await tapHero()
 await p.waitForTimeout(180)
 assert.equal(await p.evaluate(()=>voiced.length),0)
 await p.evaluate(()=>{s=beforeTaps;save();render()})
 console.log('16 bakers x 6 mobile taps, three reactions per round, stable batch and rewards, mute OK')
 await p.evaluate(()=>dispatchEvent(new Event('pagehide')))
 await p.waitForFunction(()=>engine.state==='suspended')
 await p.evaluate(()=>dispatchEvent(new Event('pageshow')))
 await p.waitForFunction(()=>engine.state==='running')
 // A resumed save must start music on that tap, even after a failed first request.
 let attempts=0
 await p.route('**/morning.mp3',r=>++attempts===1?r.abort():r.continue())
 await p.reload()
 await tap('#resumeBakery')
 await p.waitForFunction(()=>s.music&&s.sound)
 await p.waitForTimeout(500)
 await p.evaluate(()=>{for(let n=0;n<12;n++)bakeryAudio.sync()})
 await p.waitForTimeout(350)
 assert.equal(attempts,1)
 await p.evaluate(()=>dispatchEvent(new Event('online')))
 await p.waitForFunction(()=>starts.some(([loop])=>loop))
 assert.equal(attempts,2)
 await tap('#storefront .audioMenu')
 await tap('#soundPanel button:first-child')
 await tap('#soundPanel button:nth-of-type(2)')
 assert(await p.evaluate(()=>!s.music&&!s.sound&&JSON.parse(localStorage['hamster-volume-v1']).music===31))
 assert.deepEqual(errors,[])
 console.log(engine.name(),width,'loop, six decoded cues, pause/resume, mute, volume OK')
 }finally{await browser.close()}
}
server.listen(0,'127.0.0.1',async()=>{try{await test(chromium,360);await test(webkit,390);await test(chromium,390,true)}finally{server.close()}})
