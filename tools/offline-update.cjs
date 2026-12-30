// Offline lifecycle test. Run with Node 22+, optional previous checkout via PREVIOUS.
// The production worker runs as-is; HTTP, clients and CacheStorage are in-memory.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const {test}=require('node:test'),assert=require('node:assert/strict')
const root=path.join(__dirname,'..'),scope='https://offline.invalid/hamster-bakery/'
const url=p=>new URL(p,scope).href
const key=x=>typeof x==='string'?x:x.url
const text=(dir,f)=>fs.readFileSync(path.join(dir,f),'utf8')
class Cache extends Map{
 async match(req){return this.get(key(req))?.clone()}
 async put(req,resp){if(env.quota&&key(req).includes('tier-8'))throw Error('QuotaExceededError');this.set(key(req),resp.clone())}
 async addAll(list){
  const items=await Promise.all(list.map(async r=>[r,await fetch(r)]))
  if(items.some(([,r])=>!r.ok))throw Error('non-200')
  for(const [k,r] of items)await this.put(k,r)
 }
 async keys(){return Array.from(super.keys(),u=>new Request(u))}
}
const stores=new Map()
const caches={
 async open(id){if(!stores.has(id))stores.set(id,new Cache());return stores.get(id)},
 async keys(){return [...stores.keys()]},async delete(k){return stores.delete(k)},
 async match(r){for(const c of stores.values()){const h=await c.match(r);if(h)return h}}
}
const env={}
function reset(){stores.clear();Object.assign(env,{offline:false,fail:'',dir:root,broken:false,quota:false,active:null,status:200})}
async function fetch(r){
 const u=key(r),p=u.slice(scope.length).split('?')[0]||'index.html'
 if(env.offline||env.fail===p)throw Error('offline '+p)
 const content=p==='index.html'&&env.broken?'<html>partial</html>':
  fs.existsSync(path.join(env.dir,p))?fs.readFileSync(path.join(env.dir,p)):
  fs.existsSync(path.join(root,p))?fs.readFileSync(path.join(root,p)):'fixture '+p
 return new Response(content,{status:p==='index.html'?env.status:200,headers:{'content-type':p.endsWith('.html')?'text/html':p.endsWith('.js')?'text/javascript':p.endsWith('.css')?'text/css':'image/webp'}})
}
function worker(dir=root){
 const listeners={},life={skipped:false,claimed:false}
 const self={registration:{scope,active:env.active,update:async()=>{}},location:new URL(url('sw.js')),clients:{claim:async()=>{life.claimed=true}},
 skipWaiting:async()=>{life.skipped=true},addEventListener:(name,fn)=>listeners[name]=fn}
 const ctx=vm.createContext({self,fetch,caches,URL,Request,Response,Promise,console,setTimeout,clearTimeout,AbortController})
 vm.runInContext(text(dir,'sw.js'),ctx)
 const fire=async(name,e={})=>{
  let result;const jobs=[]
  listeners[name]?.({...e,waitUntil:p=>jobs.push(p),respondWith:p=>{result=p}})
  const out=await result
  await Promise.all(jobs);return out
 }
 return {life,fire,install:()=>fire('install'),activate:async()=>{await fire('activate');env.active=self},
  get:async(p,mode='cors')=>{const request={url:url(p),method:'GET',mode,headers:new Headers()};return await fire('fetch',{request})||fetch(request)}}
}
const previous=process.env.PREVIOUS
async function upgrade(){
 reset()
 const prev=previous||root
 env.dir=prev
 const old=worker(prev)
 await old.install();await old.activate()
 const art='assets/shop/tier-8.webp'
 await old.get(art)
 env.dir=root
 const next=worker()
 return {old,next,art}
}
test('offline boot with no post-upgrade online visit preserves prior media and launch URLs',async()=>{
 const {next,art}=await upgrade()
 await next.install();await next.activate()
 env.offline=true
 const html=await (await next.get('?save=promise&lang=ru','navigate')).text()
 assert.equal(html,text(root,'index.html'))
 for(const match of html.matchAll(/<script[^>]+src="\.\/([^"]+)"/g))assert.equal((await next.get(match[1])).status,200,match[1])
 assert.equal((await next.get(art)).status,200)
 assert.equal((await next.get('evening/index.html','navigate')).status,200)
})
test('a truncated 200 HTML response cannot replace a working app',async()=>{
 reset();const w=worker();await w.install();await w.activate()
 env.broken=true
 await w.get('','navigate')
 env.offline=true
 assert.equal((await (await w.get('index.html','navigate')).text()).length,text(root,'index.html').length)
})
test('a bad gateway does not strand a cached player',async()=>{
 reset();const w=worker();await w.install();await w.activate();env.status=503
 assert.equal((await w.get('','navigate')).status,200)
})
test('keep previous offline version if the next installation is interrupted',async()=>{
 const {old,next}=await upgrade()
 env.fail='tori.js'
 await assert.rejects(next.install())
 env.offline=true
 const html=await (await old.get('','navigate')).text()
 assert.equal(html.length,text(previous||root,'index.html').length)
 for(const match of html.matchAll(/<script[^>]+src="\.\/([^"]+)"/g))assert.equal((await old.get(match[1])).status,200)
})
test('first offline launch has the lead and original storefront without a second visit',async()=>{
 reset();const w=worker();await w.install();await w.activate();env.offline=true
 for(const p of ['assets/shop/tier-1.webp','assets/v50/hamsters/0/idle.webp?v=bori2','assets/shop/parcel.webp'])assert.equal((await w.get(p)).status,200)
})
test('a partial shell cannot be activated, and a clean retry succeeds',async()=>{
 reset();env.broken=true
 const candidate=worker()
 await assert.rejects(candidate.install())
 assert(!candidate.life.skipped)
 env.broken=false;await candidate.install();await candidate.activate()
 assert(candidate.life.skipped&&candidate.life.claimed)
 let status
 await candidate.fire('message',{data:'hb:offline-status',ports:[{postMessage:m=>status=m}]})
 assert(status.ready&&status.build===77)
})
test('media storage pressure cannot discard old pictures or keep network images from displaying',async()=>{
 const {next,art}=await upgrade()
 env.quota=true
 await next.install();await next.activate();env.offline=true
 assert.equal((await next.get(art)).status,200)
 env.offline=false
 assert.equal((await next.get(art+'?v=2')).status,200)
})
test('private, remote, and non-GET requests bypass the worker',async()=>{
 reset();const w=worker()
 for(const [method,u] of [['POST',url('index.html')],['GET',url('api/save')],['GET','https://accounts.invalid/'],['GET',url('../index.html')]]){
  assert.equal(await w.fire('fetch',{request:{method,url:u,mode:'navigate'}}),undefined)
 }
})
test('standalone resume checks online again and only reloads an untouched title',async()=>{
 const script=text(root,'index.html').split('function watchBakeryUpdates(){')[1].split('function initV4()')[0]
 const callbacks={},addEventListener=(k,cb)=>callbacks[k]=cb
 let changes=0,checks=0,ready=0,build=77
 const document={hidden:false,addEventListener},home={active:false}
 const reg={active:true,async update(){checks++}}
 const serviceWorker={addEventListener,register:async()=>reg,ready:Promise.resolve(reg),
  controller:{postMessage:(message,[port])=>{assert.equal(message,'hb:offline-status');port.postMessage({build,ready:true})}}}
 const navigator={serviceWorker,onLine:true,standalone:true}
 class Channel{
  constructor(){this.port1={close(){}};this.port2={postMessage:data=>this.port1.onmessage({data})}}
 }
 const ctx={window:{isSecureContext:true,addEventListener},navigator,document,home,$:()=>({open:true}),MessageChannel:Channel,
  setTimeout(){},clearTimeout(){},location:{reload(){changes++}},bakeryReleases:[{build:77}],sundown:{offlineReady(){ready++}}}
 vm.runInNewContext('function watchBakeryUpdates(){'+script+';watchBakeryUpdates()',ctx)
 await new Promise(setImmediate)
 assert.equal(checks,1);assert(ready>0);assert.equal(changes,0)
 document.hidden=true;callbacks.visibilitychange();navigator.onLine=false;document.hidden=false;callbacks.visibilitychange()
 assert.equal(checks,1)
 navigator.onLine=true;callbacks.online();await new Promise(setImmediate);assert.equal(checks,2)
 build=78;home.active=true;callbacks.controllerchange();assert.equal(changes,0)
 home.active=false;callbacks.controllerchange();callbacks.controllerchange();assert.equal(changes,1)
})
