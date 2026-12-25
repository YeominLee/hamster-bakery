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
  window.starts=[]
  if(!window.AudioBufferSourceNode)return
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
    starts.push([this.loop,this.buffer.duration]);window.engine=this.context
    return start.apply(this,args)
  }
 })
 p.setDefaultTimeout(6000)
 await p.goto(url+'index.html')
 const tap=q=>p.locator(q).tap()
 await tap('#trial')
 await tap('#storefront .audioMenu')
 await tap('#soundPanel button:first-child')
 if(!await p.evaluate(()=>!!(window.AudioContext||window.webkitAudioContext))){
  await tap('#soundPanel button:nth-of-type(2)')
  assert(await p.evaluate(()=>s.music&&s.sound))
  await tap('#soundPanel button:last-child')
  assert.deepEqual(errors,[])
  if(fallback){
   await p.waitForFunction(()=>tracks.some(a=>a.loop&&a.currentTime>0)&&tracks.some(a=>!a.loop&&a.currentTime>0))
   await p.evaluate(()=>dispatchEvent(new Event('pagehide')))
   assert(await p.evaluate(()=>tracks.every(a=>a.paused)))
   console.log('Chrome HTML audio playback and pause OK')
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
