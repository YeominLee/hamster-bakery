// node tools/cache-upgrade-test.cjs <previous packaged site> <new packaged site>
// Two successive service workers, with only the local HTTP server available.
const assert=require('node:assert/strict'),fs=require('fs'),http=require('http'),{chromium}=require('playwright')
const path=require('node:path')
const [base,target]=process.argv.slice(2).map(f=>path.resolve(f)+path.sep)
assert(base&&target&&base!==target,'Pass two packaged sites')
const build=root=>Number(fs.readFileSync(root+'sw.js','utf8').match(/shell-v6-cozy-(\d+)/)[1])
const from=build(base),to=build(target)
assert(to>from&&to>=48,'Expected an upgrade to the neighborhood edition or later')
let dir=base
const types={js:'text/javascript',css:'text/css',html:'text/html',webp:'image/webp',png:'image/png',woff2:'font/woff2',mp3:'audio/mpeg',webmanifest:'application/manifest+json'}
const server=http.createServer((req,res)=>{
 if(req.url==='/probe')return res.writeHead(200,{'Content-Type':'text/html'}).end('<title>Worker observer</title>')
 const route=new URL(req.url,'http://127.0.0.1').pathname
 if(!route.startsWith('/hamster-bakery/'))return res.writeHead(404).end()
 const key=route.slice('/hamster-bakery/'.length)||'index.html'
 if(!/^[\w/.\-]+$/.test(key)||key.includes('..')||!fs.statSync(dir+key,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end()
 res.writeHead(200,{'Content-Type':types[key.split('.').pop()]||'application/octet-stream','Cache-Control':'no-cache'});res.end(fs.readFileSync(dir+key))
})
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const url='http://127.0.0.1:'+server.address().port+'/hamster-bakery/'
 const b=await chromium.launch({channel:'chrome'})
 try{
 const c=await b.newContext({locale:'ko-KR',viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 const open=async()=>{
  const p=await c.newPage()
  const session=await c.newCDPSession(p)
  await session.send('Network.enable')
  await session.send('Network.setBlockedURLs',{urls:['https://*']})
  p.setDefaultTimeout(12000)
  await p.goto(url)
  await require('./first-visit.cjs')(p)
  await p.waitForFunction(()=>navigator.serviceWorker.controller)
  return p
 }
 // The observer stays outside the scope, so it cannot keep the old worker active.
 const probe=await c.newPage()
 await probe.goto(new URL('/probe',url).href)
 const p=await open()
 if(from===38)assert.deepEqual(await p.evaluate(()=>caches.keys()),['hamster-bakery-shell-v6-cozy-38'])
 else assert.equal(await p.evaluate(()=>bakeryReleases[0].build),from)
 await p.tap('#trial');await p.waitForSelector('#storefront .character')
 const read=()=>[s.gold,s.memories.counter.people[26].heart,s.memories.counter.people[1].declines??0,JSON.stringify(s.stock),JSON.stringify(s.unlockedSkins),JSON.stringify(s.orderIds),s.orderDue[0],s.activeOrder,s.mix[0]]
 await p.evaluate(legacy=>{
  s.gold=727;s.memories.counter.people[26].heart=72
  if(!legacy)s.memories.counter.people[1].declines=2
  if(!acceptOrder(0,s.orderIds[0],Date.now(),true)||!initKitchen(s.orderRecipe[0],0))throw Error('No timed order')
  s.mix[0]=1;s.mixHistory=[0];save()
 },from===38)
 const old=await p.evaluate(read)
 const priorArt='assets/shop/tier-8.webp'
 await p.evaluate(async p=>{if(!(await fetch(p)).ok)throw Error(p)},priorArt)
 dir=target
 await p.evaluate(async()=>{const reg=await navigator.serviceWorker.ready;await reg.update()})
 // Check the lifecycle in the page that owns the registration before closing.
 await p.evaluate(async()=>{
  const reg=await navigator.serviceWorker.ready
  if(reg.waiting||!reg.installing)return // may already have taken control
  const next=reg.installing
  await new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>reject(Error('No installed worker')),10000)
   next.addEventListener('statechange',()=>{
    if(['installed','activating','activated'].includes(next.state)){clearTimeout(timeout);resolve()}
    if(next.state==='redundant'){clearTimeout(timeout);reject(Error('Worker install failed'))}
   })
  })
 })
 await p.close()
 // Both caches exist during installation. Wait for a real activation before
 // reopening, otherwise the new tab can prolong the previous worker's life.
 const deadline=Date.now()+10000
 while(!await probe.evaluate(async ([scope,oldKey])=>{
  const r=await navigator.serviceWorker.getRegistration(scope)
  return r?.active?.state==='activated'&&!r.waiting&&!r.installing&&!(await caches.keys()).includes(oldKey)
 },[url,'hamster-bakery-shell-v6-cozy-'+from])){
  assert(Date.now()<deadline,'Worker not activated or stale cache still present')
  await probe.waitForTimeout(50)
 }
 assert.deepEqual(await probe.evaluate(async()=>(await caches.keys()).filter(k=>k.startsWith('hamster-bakery-shell-'))),['hamster-bakery-shell-v6-cozy-'+to])
 await c.setOffline(true)
 const q=await open()
 assert(await q.evaluate(async p=>(await fetch(p)).ok,priorArt))
 await q.tap('#resumeBakery');await q.waitForSelector('#storefront .character')
 assert.equal(await q.evaluate(()=>bakeryReleases[0].build),to)
 assert.deepEqual(await q.evaluate(read),old)
 assert.deepEqual(await q.evaluate(async()=>(await caches.keys()).filter(k=>k.startsWith('hamster-bakery-shell-'))),['hamster-bakery-shell-v6-cozy-'+to])
 const requestArt=async()=>{
  const paths=[]
  for(let i=27;i<31;i++)for(const m of ['hello','joy','sad','reply']){
   if(m!=='reply')paths.push('assets/guests/'+i+'-'+m+'.webp')
   paths.push('assets/sound/characters/'+i+'-'+m+'.mp3')
  }
  for(const path of paths)if(!(await fetch(path)).ok)throw Error(path)
  return paths.length
 }
 await c.setOffline(false)
 assert.equal(await q.evaluate(requestArt),28)
 await c.setOffline(true)
 await q.reload();await q.tap('#resumeBakery');await q.waitForSelector('#storefront .character')
 assert.deepEqual(await q.evaluate(read),old)
 assert.equal(await q.evaluate(requestArt),28)
 console.log('Build '+from+' -> '+to+', old shell removed, 727 G, 72 hearts, '+old[2]+' declines, inventory, skins, timed order, dough and 28 cached files online and offline OK')
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()})
