// V6 Cozy Edition shell and local artwork: no Firebase, authentication, ad or user data caching.
const CACHE='hamster-bakery-shell-v6-cozy-77';
const SHELL=['index.html','championship.js?v=73.3','championship.css?v=73.3','cozy/releases.js?v=77','cozy/arrival.js?v=73.2','cozy/arrival.css?v=112','cozy/reputation.js?v=75','bakery-days.js?v=73.3','stories.js?v=73.2','counter.js?v=73.2','counter.css?v=98','bakery-audio.js?v=73.2','breakfast.js?v=73.2','tori.js?v=76','studio.css?v=103','cake.js?v=86','studio.js?v=73.3','bakebook.js?v=73.2','pastry.js?v=109','glaze.js?v=88','workbench.js?v=73.3','workbench.css?v=104','memories.js?v=73.2','renewal.css?v=78','cozy-ui.css?v=64','cozy-ui.js?v=96','cozy/storefront.js?v=73.2','cozy/bakery.css?v=101','cozy/orders.css?v=101','cozy/cast.js?v=60','assets/fonts/BakeryText.woff2?v=65','sync.js?v=75','home.css?v=73.2','cozy/navigation.js?v=73.2','cozy/navigation.css?v=101','cozy/viewport.css?v=111','home.js?v=75','hb-insights.js?v=2','guide.js?v=73.2','cozy/tour.js?v=110','cozy/rank-tour.js?v=106','path.js?v=75','cozy/rewarded.js?v=2','manifest.webmanifest?v=bori2','icon-192.png?v=bori2','art-remaster.js','v50.js?v=101','growth.js?v=75','regalia.js?v=31','friends.js?v=94','journal.js?v=75','journal.css?v=75','festival.js?v=73.2','festival.css?v=79','friends.css?v=31','assets/v50/ready.js?v=73.2','first-day.js?v=73.2','bori.js?v=73.2','sundown.js?v=77','together.css?v=73.2','shift.css','evening/art.js','evening/audio.js','evening/bench.css','evening/bench.js','evening/catalog.js','evening/evenings.js','evening/first-tray.js','evening/index.html','evening/main.js','evening/mechanics.js','evening/pin.js','evening/postcards.js','evening/season.css','evening/season.js','evening/story.js','evening/style.css','evening/art/type.woff2','evening/art/dusk.webp','evening/art/wood.webp','evening/art/tori.webp','evening/art/bori.webp?v=bori2'].map(x=>new URL(x,self.registration.scope).href);
const BUILD=Number(CACHE.split('-').pop())
const MEDIA='hamster-bakery-media-v1'
const scope=new URL(self.registration.scope)
const release='cozy/releases.js?v='+BUILD
// The first page can load all of its art before the new worker takes control.
const starter=[
 'assets/shop/tier-1.webp','assets/shop/parcel.webp','assets/shop/calendar.webp','assets/shop/showcase.webp',
 'assets/v50/icons/coin.webp','assets/v50/icons/oven-flame.webp','assets/v50/icons/trophy.webp',
 'assets/v50/hamsters/0/idle.webp?v=bori2','assets/v50/hamsters/0/baking.webp?v=bori2',
 'assets/v50/hamsters/0/celebrate.webp?v=bori2','assets/v50/hamsters/0/pin.webp?v=bori2',
 'assets/v50/customers/0.webp','assets/guests/0.webp','assets/guests/0-joy.webp?v=bori2',
 'assets/v50/breads/0.webp','assets/v50/mini/breads/0.webp',
 'assets/renewal/bench.webp','assets/renewal/dough.webp','assets/renewal/oven.webp',
 ...[0,1,2,3,4,5,6,7].map(i=>'assets/v50/ingredients/'+i+'.webp')
].map(p=>new URL(p,scope).href)
const staticFiles=new Set([...SHELL.slice(1),...starter])
const art=['assets/v50/','assets/renewal/','assets/finish/','assets/cake/','assets/guests/','assets/shop/','assets/mornings/','evening/art/']
function media(u){
 if(u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return false
 const p=u.pathname.slice(scope.pathname.length)
 return ['attic.webp','icon-512.png','assets/fonts/BakeryNames.woff2'].includes(p)||
  (p.startsWith('assets/v41/')&&p.endsWith('.svg'))||
  ((p.startsWith('assets/sound/')||p.startsWith('evening/audio/'))&&p.endsWith('.mp3'))||
  (p.endsWith('.webp')&&art.some(dir=>p.startsWith(dir)))
}
function valid(res,path){
 if(!res||res.status!==200||res.redirected)return false
 const type=(res.headers.get('content-type')||'').toLowerCase()
 if(path.endsWith('.html'))return type.includes('text/html')
 if(path.endsWith('.js'))return /javascript|ecmascript/.test(type)
 if(path.endsWith('.css'))return type.includes('text/css')
 return !type.includes('text/html')
}
async function install(){
 // A unique cache per build. The previous cache is never written during install.
 const cache=await caches.open(CACHE)
 const html=await fetch(scope.href,{cache:'no-cache'})
 if(!valid(html,'index.html'))throw Error('Missing app shell')
 const source=await html.clone().text()
 if(!source.includes('src="./'+release+'"')||!source.trimEnd().endsWith('</html>'))throw Error('Incomplete or mixed bakery build')
 const manifest=await fetch(new URL(release,scope).href,{cache:'no-cache'})
 if(!valid(manifest,'releases.js')||Number((await manifest.clone().text()).match(/"build"\s*:\s*(\d+)/)?.[1])!==BUILD)throw Error('Stale release')
 const files=[...staticFiles].filter(u=>u!==new URL(release,scope).href)
 // Limit in-flight downloads and validate all critical responses before activation.
 let cursor=0
 async function load(){
  while(cursor<files.length){
   const u=files[cursor++]
   const response=await fetch(u,{cache:'no-cache'})
   if(!valid(response,new URL(u).pathname))throw Error('Missing asset '+u)
   await cache.put(u,response)
  }
 }
 await Promise.all(Array.from({length:6},load))
 await cache.put(new URL(release,scope).href,manifest)
 await cache.put(SHELL[0],html)
 await self.skipWaiting()
}
self.addEventListener('install',e=>e.waitUntil(install()))
async function migrate(){
 // Old shells mixed artwork and code. Copy only local media, never auth or HTML.
 const runtime=await caches.open(MEDIA)
 for(const key of await caches.keys()){
  const build=key.match(/^hamster-bakery-shell-v6-cozy-(\d+)$/)
  if(!build||Number(build[1])>=BUILD)continue
  try{
   const old=await caches.open(key)
   for(const request of await old.keys()){
    const u=new URL(request.url)
    if(!media(u)||staticFiles.has(u.href)||await runtime.match(request))continue
    const response=await old.match(request)
    if(valid(response,u.pathname))await runtime.put(request,response)
   }
   await caches.delete(key)
  }catch(_){/* If storage is full, keep the previous media available in place. */}
 }
}
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await migrate().catch(()=>{})
 await self.clients.claim()
})()))
self.addEventListener('message',e=>{
 if(e.data!=='hb:offline-status'||!e.ports?.[0])return
 e.waitUntil((async()=>{
  const cache=await caches.open(CACHE)
  const keys=new Set((await cache.keys()).map(k=>k.url))
  e.ports[0].postMessage({build:BUILD,ready:keys.has(SHELL[0])&&[...staticFiles].every(url=>keys.has(url))})
 })())
})
async function shell(request,key){
 const cache=await caches.open(CACHE)
 const hit=await cache.match(key)
 if(hit)return hit
 // Eviction recovery. Never overwrite a committed shell with a navigation
 // response or cache an unverified HTML response from a different release.
 try{
  const r=await fetch(request,{cache:'no-cache'})
  if(valid(r,new URL(key).pathname))return r
 }catch(_){}
 return new Response('Offline',{status:503})
}
async function imageOrAudio(request,u){
 const cache=await caches.open(MEDIA)
 const cached=await cache.match(request)||await caches.match(request)
 if(cached)return cached
 const r=await fetch(request)
 if(valid(r,u.pathname))await cache.put(request,r.clone()).catch(()=>{})
 return r
}
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url)
 if(r.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return
 const path=u.pathname.slice(scope.pathname.length)
 if(r.mode==='navigate'&&(!path||path==='index.html')){
  e.respondWith(shell(r,SHELL[0]));return
 }
 if(staticFiles.has(u.href)){e.respondWith(shell(r,u.href));return}
 if(media(u))e.respondWith(imageOrAudio(r,u))
})
