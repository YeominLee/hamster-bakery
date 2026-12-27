// Local fixtures only. No access to a live ad unit, publisher account or Firebase.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const engine=process.argv.includes('--webkit')?webkit:chromium
const site=process.argv.indexOf('--site')
const root=path.resolve(__dirname,'..',site>0?process.argv[site+1]:'.')
const origin='https://bakery.test',url=origin+'/hamster-bakery/'
const stub=`(()=>{
 const listeners=new Map(),cmd=window.googletag.cmd
 const api=window.fakeAds={slots:[],presented:0,removed:0,
  emit(type,data={}){
   const event={slot:this.slots.at(-1),makeRewardedVisible:()=>{this.presented++;return true},...data}
   for(const cb of listeners.get(type)||[])cb(event)
  }}
 const svc={addEventListener:(type,f)=>listeners.set(type,[...(listeners.get(type)||[]),f]),removeEventListener:(type,f)=>listeners.set(type,listeners.get(type).filter(l=>l!==f))}
 window.googletag={apiReady:true,cmd:{push:cb=>cb()},pubads:()=>svc,enums:{OutOfPageFormat:{REWARDED:23}},
  defineOutOfPageSlot:(unit,format)=>{if(format!==23)throw Error('format');if(api.unsupported)return null;return {unit,addService(){}}},
  display:slot=>api.slots.push(slot),destroySlots:()=>api.removed++,enableServices(){}}
 cmd.forEach(f=>f())
})()`
async function test(browser,locale,width,height,mode){
 const p=await browser.newPage({isMobile:true,hasTouch:true,locale,viewport:{width,height},serviceWorkers:'block',reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(5200)
 let requests=0,failNext=false
 await p.route('**/*',async r=>{
  const u=r.request().url()
  if(u==='https://securepubads.g.doubleclick.net/tag/js/gpt.js'){
   requests++
   if(failNext){failNext=false;return r.abort()}
   return r.fulfill({contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'},body:stub})
  }
  if(!u.startsWith(url))return r.abort()
  const file=new URL(u).pathname.slice('/hamster-bakery/'.length)||'index.html'
  const full=path.resolve(root,file)
  if(!full.startsWith(root+path.sep)||!fs.existsSync(full))return r.abort()
  if(file==='cozy/rewarded.js'){
   // In review mode exercise the actual release settings on a simulated site.
   // Other modes vary one guard at a time. All SDK requests use the stub above.
   let body=fs.readFileSync(full,'utf8')
   if(mode!=='preview')body=body.replace('https://yeominlee.github.io',origin)
   if(mode!=='review')body=body
    .replace(/enabled:(?:true|false)/,'enabled:'+(mode!=='off'))
    .replace(/privacyReady:(?:true|false)/,'privacyReady:'+(mode!=='privacy'))
   if(mode==='missing')body=body.replace(/network:'\d*'/,"network:''")
   return r.fulfill({contentType:'application/javascript',body})
  }
  return r.fulfill({path:full})
 })
 const tap=q=>p.locator(q).tap()
 const login=async()=>{
  await p.goto(url)
  await require('./first-visit.cjs')(p)
  await p.evaluate(()=>{
   switchSaveScope('mock-A');social.user={uid:'mock-A'};home.session(social.user)
   home.navigate('daily',2);render()
  })
 }
 const adState=()=>p.evaluate(()=>[s.gold,s.v4.adCheck===day(),s.v4.adEnergy===day(),s.v4.adGift===day()])
 await login()
 assert.equal(await p.evaluate(()=>lang),locale.slice(0,2))
 assert(await p.locator('#v4AdCheck').isDisabled())
 assert(await p.locator('#v4AdEnergy').isDisabled())
 const base=await p.evaluate(()=>{
  s.energy=18;festival.checkIn(new Date(),0);$('celebrate').hidden=true;save();render()
  return [s.gold,s.v4.lastCheckGold]
 })
 assert.deepEqual(base,[30,20])
 assert.equal(requests,0)
 assert(await p.evaluate(()=>[...document.querySelectorAll('.rewardOffer button')].every(el=>el.offsetHeight>=44&&el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().right<=el.parentElement.getBoundingClientRect().right)&&document.documentElement.scrollWidth<=innerWidth))
 if(mode!=='on'){
  assert.equal(await p.locator('#adRewards button:disabled').count(),3)
  if(mode==='review')assert.deepEqual(await p.evaluate(()=>[BAKERY_ADS.network,BAKERY_ADS.enabled,BAKERY_ADS.privacyReady]),['23418619154',false,false])
  if(mode==='missing')assert.equal(await p.evaluate(()=>BAKERY_ADS.network),'')
  for(const kind of ['check','energy','gift'])assert.equal(await p.evaluate(k=>watchBakery(k),kind),false)
  assert.equal(requests,0)
  assert.deepEqual(errors,[])
  console.log(engine.name(),mode,'disabled, no requests')
  return p.close()
 }
 const snap=id=>p.screenshot({path:path.join(__dirname,'../output/bonus-'+engine.name()+'-'+locale+'-'+id+'.png')})
 await p.locator('#adRewards img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())))
 await snap('cards')
 await tap('#v4AdCheck')
 await snap('prompt')
 assert.equal(requests,0)
 await tap('#adConsent .quiet')
 assert.equal(requests,0)
 const start=async id=>{await tap('#v4Ad'+id);await tap('#adConsent .buy')}
 const waitSlot=n=>p.waitForFunction(n=>window.fakeAds?.slots.length===n,n)
 const emit=type=>p.evaluate(type=>fakeAds.emit(type),type)
 const done=()=>p.waitForFunction(()=>!recoveryFlight)
 failNext=true
 await start('Gift');await done()
 assert.equal(requests,1)
 assert.deepEqual(await adState(),[30,false,false,false])
 await start('Gift');await waitSlot(1)
 await tap('#adStop')
 await emit('rewardedSlotReady')
 assert.equal(await p.evaluate(()=>fakeAds.presented),0)
 await start('Gift');await waitSlot(2)
 await p.evaluate(()=>fakeAds.emit('slotRenderEnded',{isEmpty:true}))
 await done()
 await start('Gift');await waitSlot(3)
 await emit('rewardedSlotReady');await emit('rewardedSlotClosed')
 await emit('rewardedSlotGranted')
 assert.deepEqual(await adState(),[30,false,false,false])
 await start('Gift');await waitSlot(4)
 await p.evaluate(()=>home.navigate('bakery'))
 await emit('rewardedSlotReady');await done()
 assert.equal(await p.evaluate(()=>fakeAds.presented),1)
 await p.evaluate(()=>{home.navigate('daily',2);render()})
 for(const [i,id] of ['Check','Energy','Gift'].entries()){
  const before=await adState()
  await start(id);await waitSlot(5+i)
  assert.equal(await p.evaluate(()=>fakeAds.slots.at(-1).unit),'/23418619154/hb_'+(id==='Check'?'checkin':id.toLowerCase()))
  assert.equal(await p.evaluate(()=>watchBakery('gift')),false)
  await emit('rewardedSlotGranted')
  await p.evaluate(()=>fakeAds.emit('rewardedSlotReady',{slot:{}}))
  await emit('rewardedSlotReady');await emit('rewardedSlotReady')
  assert.equal(await p.evaluate(()=>fakeAds.presented),i+2)
  await p.evaluate(()=>fakeAds.emit('rewardedSlotGranted',{slot:{}}))
  assert.deepEqual(await adState(),before)
  await emit('rewardedSlotGranted');await emit('rewardedSlotGranted');await emit('rewardedSlotClosed')
  assert.deepEqual(await adState(),[i===2?150:50,true,i>=1,i===2])
  if(i===1)assert.equal(await p.evaluate(()=>s.energy),100)
  assert(await p.locator('#v4Ad'+id).isDisabled())
 }
 assert.equal(await p.evaluate(()=>fakeAds.removed),7)
 await login()
 assert.deepEqual(await adState(),[150,true,true,true])
 assert.equal(await p.locator('#adRewards button:disabled').count(),3)
 await p.evaluate(()=>{switchSaveScope('mock-B');social.user={uid:'mock-B'};home.navigate('daily',2);render()})
 await start('Gift');await waitSlot(1)
 await emit('rewardedSlotReady')
 await p.evaluate(()=>{switchSaveScope('mock-A');social.user={uid:'mock-A'};render()})
 await emit('rewardedSlotGranted')
 assert.deepEqual(await adState(),[150,true,true,true])
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem(scopeKey('mock-B'))).gold),0)
 assert.equal(await p.evaluate(()=>{const legacy=JSON.parse(JSON.stringify(s));delete legacy.v4.adGift;const old=normalize(legacy);return old.v4.adGift===''&&old.v4.adEnergy===day()&&old.v4.adCheck===day()}),true)
 await p.evaluate(()=>{
  s.v4.adGift='';render()
 })
 assert.equal(await p.evaluate(()=>bakeryAdReason('gift')),'v4AdUsed')
 assert.deepEqual(errors,[])
 console.log(engine.name(),locale,width,'3 grants, opt-out, retry, cancel, no fill, early close, navigation, duplicate, account switch and reload OK')
 await p.close()
}
;(async()=>{
 const b=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  for(const mode of ['review','off','privacy','missing','preview'])await test(b,'ko-KR',390,844,mode)
  for(const [locale,w,h] of [['ko-KR',390,844],['en-US',360,640],['ru-RU',320,568]])await test(b,locale,w,h,'on')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
