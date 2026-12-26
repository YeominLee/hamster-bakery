// node tools/neighbor-budget-test.cjs <packaged site> [--baseline]
// Isolated mobile Chrome profile. No worker or HTTP cache to mask redundant loads.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const root=path.resolve(process.argv[2]||'.')
const baseline=process.argv.includes('--baseline')
const types={html:'text/html',js:'application/javascript',css:'text/css',woff2:'font/woff2',webp:'image/webp',png:'image/png',mp3:'audio/mpeg',webmanifest:'application/manifest+json'}
const requests=[]
const server=http.createServer((req,res)=>{
 const key=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
 const full=path.resolve(root,key),type=types[path.extname(key).slice(1)]
 if(!full.startsWith(root+path.sep)||!type||!fs.statSync(full,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end()
 const bytes=fs.readFileSync(full)
 requests.push({key,bytes:bytes.length})
 res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});res.end(bytes)
})
async function run(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const url='http://127.0.0.1:'+server.address().port+'/'
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},locale:'ko-KR',serviceWorkers:'block',reducedMotion:'reduce'})
  const errors=[]
  p.setDefaultTimeout(6500)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  await p.route(/^https?:/,r=>r.request().url().startsWith(url)?r.continue():r.abort())
  const cdp=await p.context().newCDPSession(p)
  await p.addInitScript(()=>{
   // Keep only weak references, so the probe never retains PCM samples.
   window.samples=[];window.pending=0
   const decode=AudioContext.prototype.decodeAudioData
   AudioContext.prototype.decodeAudioData=async function(...args){
    pending++
    try{
     const buf=await decode.apply(this,args)
     samples.push(new WeakRef(buf));return buf
    }finally{pending--}
   }
  })
  const settle=async()=>{
   await p.waitForLoadState('networkidle')
   await p.evaluate(()=>document.fonts.ready)
   await p.waitForFunction(()=>pending===0)
  }
  const memory=async()=>{
   await cdp.send('HeapProfiler.collectGarbage')
   return p.evaluate(()=>{
    const pcm=samples.map(r=>r.deref()).filter(Boolean)
    return {buffers:pcm.length,pcmBytes:pcm.reduce((n,x)=>n+4*x.length*x.numberOfChannels,0)}
   })
  }
  const voice=(id,mood)=>'assets/sound/characters/'+id+'-'+mood+'.mp3'
  const count=key=>requests.filter(x=>x.key===key).length
  await p.goto(url);await require('./first-visit.cjs')(p);await p.tap('#trial')
  await p.waitForSelector('#storefront .character');await settle()
  const home=requests.filter(x=>x.key.startsWith('assets/sound/'))
  assert(!home.some(x=>x.key.includes('characters/')))
  const before=requests.length
  await p.evaluate(()=>{
   s=fresh();s.tasting.next=7;s.tasting.seasonDay=day()
   tori.settle({id:0,card:0,regular:-1,i:0},1,Date.now());s.orders=8
   s.memories.counter.coachDone=true;s.orderIds[0]=12;ensureOrders()
   s.memories.counter.nextNeighbor=2
   counter.arrive(0,true);s.stock[order(0).i]=order(0).qty
   render();counterHall.enter(0,'arrive')
  })
  await p.waitForSelector('.response');await p.locator('.walkIn').evaluate(img=>img.decode());await settle()
  assert.match(await p.innerText('.guestDetail'),/다람쥐/)
  const bytes=rows=>rows.reduce((n,x)=>n+x.bytes,0)
  const names='assets/fonts/BakeryNames.woff2'
  const first=requests.slice(before)
  console.log('homeSfx',bytes(home),'DotoVisit',bytes(first),'nameFonts',count(names),'initialVoiceFiles',first.filter(x=>x.key.includes('/characters/')).length)
  if(!baseline){
   assert(bytes(first)<850000,'Counter transfer budget exceeded')
   assert.equal(count(names),0,'Korean customer text loaded the full nickname font')
   assert(bytes(home)<10000,'Unrelated sounds at startup')
   assert.equal(count(voice(29,'joy')),0)
   assert.equal(count(voice(29,'sad')),0)
  }
  assert.equal(count(voice(29,'hello')),1)
  await p.locator('.response').first().tap()
  await p.tap('.serveStock');await p.tap('.wrapAction');await p.tap('.wrapAction')
  await p.waitForSelector('#serviceFloor[data-mode="paid"]')
  await settle()
  for(const mood of ['hello','reply','joy'])assert.equal(count(voice(29,mood)),1)
  if(!baseline)assert.equal(count(voice(29,'sad')),0)
  await p.tap('.closeChat')
  // Visit all 31 identities and play every mood, then revisit a warm and a cold cue.
  await p.evaluate(async()=>{
   for(let i=0;i<counter.total;i++)for(const m of ['hello','reply','joy','sad'])await bakeryAudio.voice(i,m)
   bakeryAudio.hush()
  })
  await p.waitForTimeout(1200)
  const result=await memory()
  console.log('Retained after 124 voice plays',result)
  const hot=voice(30,'joy'),cold=voice(0,'hello'),nh=count(hot),nc=count(cold)
  assert(nh&&nc)
  await p.evaluate(async()=>{await bakeryAudio.voice(30,'joy');await bakeryAudio.voice(0);bakeryAudio.hush()})
  assert.equal(count(hot),nh,'Warm cache miss')
  if(!baseline){
   assert(result.pcmBytes<4000000,'PCM cache exceeds 4 MB')
   assert(result.buffers<=22,'Retained too many decoded clips')
   assert.equal(count(cold),nc+1,'Oldest voice was never released')
  }
  const n=requests.length
  await p.evaluate(()=>{s.sound=false;bakeryAudio.sync();bakeryAudio.prepare(28);bakeryAudio.voice(28,'hello')})
  await p.waitForTimeout(120)
  assert(!requests.slice(n).some(x=>x.key.includes('characters/')))
  assert.deepEqual(errors,[])
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
