const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test')
const base=path.join(__dirname,'..'),old=process.env.V64||path.join(base,'../v64')
function game(dir=base,data=new Map(),query=''){
 const dummy=new Proxy(function(){return dummy},{get:(o,k)=>k==='hidden'?false:k==='checked'?true:k===Symbol.iterator?function*(){}:k==='length'?0:k==='then'?undefined:dummy})
 const localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)}
 const c=vm.createContext({document:dummy,location:new URL('https://offline.invalid/'+query),URL,URLSearchParams,navigator:{language:'ko'},sessionStorage:{getItem:()=>null,setItem(){}},history:{replaceState(){}},localStorage,console,crypto,performance,matchMedia:dummy,addEventListener(){},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},requestAnimationFrame(){},Image:dummy,Option:dummy,bakeryArrival:{},confirm:()=>true,alert(){},innerWidth:390,innerHeight:844})
 c.window=c
 const run=(src,filename='test')=>vm.runInContext(src,c,{filename,timeout:3000})
 const html=fs.readFileSync(path.join(dir,'index.html'),'utf8')
 for(const [,a,b] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){
  const file=a.match(/src="\.\/([^"?]+)/)?.[1]
  if(file&&!/insights|arrival|art-remaster/.test(file))run(fs.readFileSync(path.join(dir,file),'utf8'),file)
  if(b.includes("const KEY=")){assert(b.includes('bakeryArrival.step(.78)'));run(b.split('bakeryArrival.step(.78)')[0],'game');break}
 }
 run('set=()=>{};render=()=>{};renderV4=()=>{};applyLanguage=()=>save();socStatus=()=>{}')
 return run
}
if(process.env.DEBUG_STATE)for(const dir of [old,base])console.log(game(dir)('Object.keys(normalize(s))'))
const A='hamster-bakery-web-v01-account-A',B=A.slice(0,-1)+'B',day='hb.studio.local.1',night='hb.together.local.1'
test('V64 actual save -> V65 normalize all legacy top-level fields',()=>{
 const data=new Map(),v=game(old,data)
 v("scopeUid='A';saveScope=scopeKey('A');s.gold=7821;s.orders=12;s.stock[0]=8;s.memories.counter.people[1].heart=35;s.unlockedSkins=[0,1];s.owned=[1,2];s.claimedAchievements=[1];s.xp=700;s.syncRev='old';save()")
 const before=JSON.parse(data.get(A)),r=game(base,data)
 const result=JSON.parse(r('JSON.stringify(normalize(JSON.parse(localStorage.getItem(scopeKey("A")))))'))
 assert.equal(result.sunset.paid.length,42)
 const clean=JSON.parse(v("JSON.stringify(normalize(s))"))
 for(const k of Object.keys(clean))assert.deepEqual(result[k],clean[k],k)
 assert.equal(before.gold,result.gold)
})
test('A B A isolation and disk-full failure',()=>{
 const r=game()
 r("switchSaveScope('A');s.gold=150;save();s.gold=160;const write=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')}")
 assert.equal(r("switchSaveScope('B')"),false)
 assert.equal(r('scopeUid'),'A')
 assert.equal(r('s.gold'),160)
 r("localStorage.setItem=write;switchSaveScope('B');s.gold=90;switchSaveScope('A')")
 assert.equal(r('s.gold'),160)
 assert.equal(r("JSON.parse(localStorage.getItem(scopeKey('B'))).gold"),90)
})
test('corrupt destination quarantined',()=>{
 const data=new Map([[B,'{']]),r=game(base,data)
 assert.equal(r("switchSaveScope('B')"),false)
 assert.equal(data.get(B),'{');assert.equal(data.get(B+'-invalid-backup'),'{')
})
test('two slots, stale writer and reload',()=>{
 const data=new Map(),r=game(base,data)
 data.set(day,r('JSON.stringify({...s,gold:210})'));data.set(night,r('JSON.stringify({...s,gold:320})'))
 assert.equal(r('pocket.both()'),true)
 r('pocket.choose()')
 assert.equal(r('pocket.start(true).value.gold'),320)
 const t=game(base,data,'?save=promise')
 for(const x of [r,t])x("Object.defineProperty(home,'guest',{value:true});s=pocket.start(true).value")
 r('s.gold=321;save()');t('s.gold=322;save()')
 assert.equal(t('pocket.enabled'),false)
 assert.equal(game(base,data,'?save=promise')('pocket.start(true).value.gold'),321)
 assert.equal(JSON.parse(data.get(day)).gold,210)
})
test('no passive gold after an hour away, restart, time reversal and weekly ledger',()=>{
 const data=new Map(),r=game(base,data)
 r("switchSaveScope('A');s.workers=3;s.lastUpdated=Date.now()-3600000;advance();save()")
 assert.equal(r('s.gold'),r('fresh().gold'));assert(r("markOnce('weekly','0000000050')"))
 const t=game(base,data),g=r('s.gold')
 t("s=normalize(JSON.parse(localStorage.getItem(scopeKey('A'))));scopeUid='A';saveScope=scopeKey('A');advance(s.lastUpdated);advance(s.lastUpdated-1000)")
 assert.equal(t('s.gold'),g);assert.equal(t("markOnce('weekly','0000000050')"),false)
})
test('no automatic income or charges from staff, legacy holdings, dividends and listing',()=>{
 const r=game()
 r(`s=fresh();s.gold=400;s.earned=990;s.energy=20;s.room=14;s.workers=4;s.ovenLevel=8
    s.empire.properties[0]=2;s.empire.branches[0]=1;s.empire.shares[0]=7
    s.empire.acqs[0]=1;s.empire.listed=true;s.empire.expenses=42
    s.empire.expenseCarry=0.5;s.empire.incomeCarry=0.75;s.remainder=0.6
    s.journal.report={at:s.lastUpdated,seconds:300,paid:15,fees:2,gross:17,capped:false}
    const snapshot=()=>JSON.stringify([s.gold,s.earned,s.workers,s.ovenLevel,s.stock,s.owned,
      s.empire.properties,s.empire.branches,s.empire.shares,s.empire.acqs,s.empire.listed,
      s.empire.expenses,s.empire.incomeCarry,s.empire.expenseCarry,s.remainder,s.journal.report])`)
 const before=r('snapshot()')
 for(const elapsed of [500,1000,15000,60000,8*3600000,72*3600000]){
  r('advance(s.lastUpdated+'+elapsed+')')
  assert.equal(r('snapshot()'),before,'elapsed ms '+elapsed)
 }
 assert.equal(r('s.energy'),100)
 assert.equal(r('s.journal.returnAt>0'),true)
})
test('a player-started batch still sells once, with no extra staff payments',()=>{
 const r=game()
 r('s=fresh();s.sound=false;s.workers=1;s.ovenLevel=2;const sale=growth.sale({i:0,qty:1,baker:s.skin})')
 assert.equal(r('startBake()'),true)
 r('advance(s.job.end+60000);advance(s.lastUpdated+3600000)')
 assert.equal(r('s.sold'),1)
 assert.equal(r('s.gold'),r('sale'))
 assert.equal(r('s.earned'),r('sale'))
 assert.equal(r('s.job'),null)
})
for(const lang of ['ko','ru','en','zz'])test('season2 '+lang,()=>{
 const html=fs.readFileSync(path.join(base,'season2/index.html'),'utf8')
 let dest
 vm.runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],{URL,URLSearchParams,document:{querySelector:()=>({href:new URL(html.match(/href="([^"]+)/)[1],'https://offline.invalid/season2/').href})},location:{search:'?lang='+lang,replace:v=>dest=v}})
 assert.equal(dest,'https://offline.invalid/?save=promise'+(lang==='zz'?'':'&lang='+lang))
})
test('signup carries claims, keeps raw recovery and other slot',async()=>{
 const data=new Map(),r=game(base,data)
 const raw=r('JSON.stringify({...s,gold:112,guestClaims:{weekly:"0000000008"}})')
 data.set(day,raw);data.set(night,'untouched')
 await r("document.hidden=false;document.checked=true;social.auth={currentUser:{uid:'A'}};pocket.register(async()=>({user:social.auth.currentUser}))")
 assert.equal(data.get(A+'-original-trial'),raw);assert.equal(data.get(A+'-v4-weekly'),'0000000008')
 assert.equal(JSON.parse(data.get(A)).gold,112);assert.equal(data.get(night),'untouched')
})
test('cloud restore write failure preserves local state and backup',async()=>{
 const data=new Map(),r=game(base,data)
 r("switchSaveScope('A');s.gold=550;save();social.user={uid:'A'};social.sdk={F:{doc(){},getDocFromServer:async()=>({exists:()=>true,data:()=>({payload:JSON.stringify({...s,gold:777})})})}};const write=localStorage.setItem;localStorage.setItem=(k,v)=>{if(k===saveScope)throw Error('quota');write(k,v)}")
 await assert.rejects(r("bakerySync.run('restore')"),/quota/)
 assert.equal(r('s.gold'),550);assert.equal(JSON.parse(data.get(A)).gold,550);assert.equal(JSON.parse(data.get(A+'-before-cloud-restore')).gold,550)
})
test('legacy migration simulating applyLanguage save side effect with quota failure',()=>{
 const data=new Map(),r=game(base,data)
 r("switchSaveScope('A');s.gold=5;save();localStorage.setItem(KEY,JSON.stringify({...s,gold:99}));const write=localStorage.setItem;localStorage.setItem=(k,v)=>{if(k===saveScope)throw Error('quota');write(k,v)}")
 assert.equal(r('migrateGuest()'),false);assert.equal(r("localStorage.getItem(KEY+'-v4-migrated-to')"),null)
 assert.equal(r('localStorage.setItem=write;migrateGuest()'),true);assert.equal(JSON.parse(data.get(A)).gold,99)
})

test('Build 76: only regular hand bakes receive the expansion supplement',()=>{
 const r=game()
 r(`s=fresh();s.workers=0;s.orders=20;s.ovenLevel=10
    const ticket={id:17,i:0,type:0,reward:100,card:-1,remain:0}
    const hand=(room,card=-1,skilled=false)=>{
     s.room=room
     const parts={}
     bakerPath.quote({...ticket,card},true,skilled,false,0,skilled,parts)
     return parts.hand
    }`)
 assert.equal(r('hand(7)'),2000)
 assert.equal(r('hand(8)'),20000)
 assert.equal(r('hand(8,-1,true)'),24000)
 assert.equal(r('hand(10)'),400000)
 assert.equal(r('hand(11)'),3125000)
 assert.equal(r('hand(14)'),625000000)
 assert.equal(r('hand(15)'),625000000)
 assert.equal(r('hand(14,7)'),200000000)
 assert.equal(r('s.memories.counter.rep=5;hand(14)'),500000000)
 assert.equal(r('s.memories.counter.rep=30;bakerPath.quote(ticket,false)'),100)
 assert.equal(r('s.activeOrder=1;s.kitchenOrderId=17;s.fest.batch.quick=true;hand(14)'),200000000)
 assert.equal(r('s.kitchenOrderId=18;hand(14)'),625000000)
 assert.equal(r('s.workers=100;s.ovenLevel=100;hand(8)'),30000)
 assert.equal(r('s.gold'),0)
})

test('Build 76: packed order keeps its rate on reload and pays only once',()=>{
 for(const quick of [false,true]){
  const r=game()
  r(`window.queueMicrotask=()=>{} // omit the packaging animation
     s=fresh();s.sound=false;s.room=14;s.workers=100;s.ovenLevel=100;s.orders=500;s.combo=10
     s.path.bond[0]=30;s.memories.counter.rep=100
     s.orderIds=[300,301,302];ensureOrders()
     const k=0,now=Date.now(),o=order(k),isQuick=${quick}
     acceptOrder(k,o.id,now);initKitchen(o.i,k)
     s.fest.batch.front=true;s.fest.batch.quick=isQuick;s.kitchenStage=4
     s.kitchenQty=specialYield();s.kitchenReadyAt=now;s.fest.heat=isQuick?0:2
     const pick=isQuick?'plain':festival.target(),slip={}
     const expected=bakerPath.quote(order(k),true,!isQuick,false,0,!isQuick,slip)`)
  assert.equal(r('slip.hand'),quick?200000000:625000000)
  assert.equal(r('finishWork(now,pick)'),true)
  assert.equal(r('s.gold'),0)
  assert.equal(r('s.fest.batch.parcel.packed=true;s=normalize(JSON.parse(JSON.stringify(s)));!!s.fest.batch.quick'),quick)
  assert.equal(r('const p=s.fest.batch.parcel;finishWork(Date.now(),p.pick,p.drop,p)'),true)
  assert.equal(r('s.gold'),r('expected'))
  assert.equal(r('finishWork(Date.now(),p.pick,p.drop,p)'),false)
  assert.equal(r('s.earned'),r('expected'))
  assert.equal(r('s.orders'),501)
 }
})
