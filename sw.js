// V6 Cozy Edition shell and local artwork: no Firebase, authentication, ad or user data caching.
const CACHE='hamster-bakery-shell-v6-cozy-74';
const SHELL=['index.html','championship.js?v=73.3','championship.css?v=73.3','cozy/releases.js?v=74','cozy/arrival.js?v=73.2','cozy/arrival.css?v=112','cozy/reputation.js?v=73.2','bakery-days.js?v=73.3','stories.js?v=73.2','counter.js?v=73.2','counter.css?v=98','bakery-audio.js?v=73.2','breakfast.js?v=73.2','tori.js?v=73.2','studio.css?v=103','cake.js?v=86','studio.js?v=73.3','bakebook.js?v=73.2','pastry.js?v=109','glaze.js?v=88','workbench.js?v=73.3','workbench.css?v=104','memories.js?v=73.2','renewal.css?v=78','cozy-ui.css?v=64','cozy-ui.js?v=96','cozy/storefront.js?v=73.2','cozy/bakery.css?v=101','cozy/orders.css?v=101','cozy/cast.js?v=60','assets/fonts/BakeryText.woff2?v=65','sync.js?v=106.1','home.css?v=73.2','cozy/navigation.js?v=73.2','cozy/navigation.css?v=101','cozy/viewport.css?v=111','home.js?v=73.2','hb-insights.js?v=2','guide.js?v=73.2','cozy/tour.js?v=110','cozy/rank-tour.js?v=106','path.js?v=73.2','cozy/rewarded.js?v=2','manifest.webmanifest?v=bori2','icon-192.png?v=bori2','art-remaster.js','v50.js?v=101','growth.js?v=65','regalia.js?v=31','friends.js?v=94','journal.js?v=64','journal.css?v=62','festival.js?v=73.2','festival.css?v=79','friends.css?v=31','assets/v50/ready.js?v=73.2','first-day.js?v=73.2','bori.js?v=73.2','sundown.js?v=73.2','together.css?v=73.2','shift.css','evening/art.js','evening/audio.js','evening/bench.css','evening/bench.js','evening/catalog.js','evening/evenings.js','evening/first-tray.js','evening/index.html','evening/main.js','evening/mechanics.js','evening/pin.js','evening/postcards.js','evening/season.css','evening/season.js','evening/story.js','evening/style.css','evening/art/type.woff2','evening/art/dusk.webp','evening/art/wood.webp','evening/art/tori.webp','evening/art/bori.webp?v=bori2'].map(x=>new URL(x,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE)
 // On the first visit, reuse the browser's fresh directory response. During
 // an upgrade revalidate the HTML so an old document cannot seed the new shell.
 const html=await fetch(self.registration.scope,{cache:self.registration.active?'no-cache':'default'})
 if(!html.ok||html.redirected||!html.headers.get('content-type')?.includes('text/html'))throw Error('Invalid app shell')
 await Promise.all([cache.put(SHELL[0],html),cache.addAll(SHELL.slice(1))])
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('hamster-bakery-shell-')&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));

// Use URLs relative to the worker scope on localhost and on /hamster-bakery/.
const staticFiles=new Set(SHELL.slice(1))
const scopePath=new URL(self.registration.scope).pathname
const optional=new Set(['attic.webp','icon-512.png','assets/fonts/BakeryNames.woff2'])
const art=['assets/v50/','assets/renewal/','assets/finish/','assets/cake/','assets/guests/','assets/glaze/','assets/shop/','assets/mornings/','evening/art/']
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url)
 if(r.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(scopePath))return
 const path=u.pathname.slice(scopePath.length)
 if(r.mode==='navigate'&&(!path||path==='index.html')){
  e.respondWith((async()=>{
   try{
    const response=await fetch(r)
    if(response.ok){
     const cache=await caches.open(CACHE)
     await cache.put(SHELL[0],response.clone()).catch(()=>{})
    }
    return response
   }catch(_){return (await caches.match(SHELL[0]))||new Response('Offline',{status:503})}
  })())
  return
 }
 // Large art, audio and the nickname font are cached only after use.
 if(optional.has(path)||
    (path.startsWith('assets/v41/')&&path.endsWith('.svg'))||
    ((path.startsWith('assets/sound/')||path.startsWith('evening/audio/'))&&path.endsWith('.mp3'))||
    (path.endsWith('.webp')&&art.some(dir=>path.startsWith(dir)))){
  e.respondWith((async()=>{
   const cache=await caches.open(CACHE)
   const hit=await cache.match(r)
   if(hit)return hit
   const response=await fetch(r)
   if(response.ok)await cache.put(r,response.clone()).catch(()=>{})
   return response
  })())
  return
 }
 if(staticFiles.has(u.href))e.respondWith(caches.match(r).then(x=>x||fetch(r)))
})
