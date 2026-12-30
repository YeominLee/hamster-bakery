const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test')
const html=fs.readFileSync(process.env.HB_SOURCE||__dirname+'/../index.html','utf8')
const save=html.slice(html.indexOf('function durableLocalSet('),html.indexOf('function dailyRoll('))
const migrate=html.slice(html.indexOf('const guestPendingKey='),html.indexOf('function renderV4('))
assert(save.startsWith('function durableLocalSet')&&migrate.startsWith('const guestPendingKey='))
const KEY='guest',scope='guest-account-A',marker=KEY+'-v4-migrated-to',journal=KEY+'-v651-guest-pending',backup=scope+'-before-guest-migration',raw=JSON.stringify({gold:42,stock:[3]}),prior=JSON.stringify({gold:99,stock:[7]})
function make(){
 const data=new Map([[KEY,raw],[scope,prior]]),node={textContent:''};let fail=null,discard=null
 const localStorage={getItem:k=>data.has(k)?data.get(k):null,setItem:(k,v)=>{if(k===fail)throw Error('quota');if(k!==discard)data.set(k,v)},removeItem:k=>data.delete(k)}
 const c={KEY,scopeUid:'A',saveScope:scope,s:JSON.parse(prior),home:{guest:false},friendAlbum:{earn(){}},pocket:{save(){}},set(){},$(){return node},window:{webkit:{messageHandlers:{bakerySave:{postMessage(){}}}}},lang:'ko',t:x=>x,socText:(...x)=>x[1],socStatus:x=>c.notice=x,confirm:()=>true,recoveryFlight:null,finishRecovery(){},normalize:x=>JSON.parse(JSON.stringify(x)),advance:()=>0,applyLanguage(){},storageOK:false,offlineNotice:0}
 c.localStorage=localStorage;vm.createContext(c);vm.runInContext(save+migrate,c)
 return {data,c,run:()=>vm.runInContext('migrateGuest()',c),save:()=>vm.runInContext('save()',c),fail:k=>fail=k,discard:k=>discard=k}
}
test('guest transfer persists target before marker, preserves old target + guest',()=>{const x=make();assert.equal(x.run(),true);assert.equal(x.data.get(KEY),raw);assert.equal(x.data.get(scope),raw);assert.equal(x.data.get(marker),'A');assert.equal(x.data.get(backup),prior);assert.equal(x.data.has(journal),false);assert.equal(x.run(),false)})
test('target write failure: does not consume guest; retry succeeds',()=>{const x=make();x.fail(scope);assert.equal(x.run(),false);assert.equal(x.data.get(scope),prior);assert.equal(x.data.has(marker),false);assert.equal(x.data.get(KEY),raw);x.fail(null);assert(x.run());assert.equal(x.data.get(backup),prior);assert.equal(x.data.get(scope),raw)})
test('write silently discarded: durability check fails',()=>{const x=make();x.discard(scope);assert.equal(x.run(),false);assert.equal(x.data.has(marker),false);assert.equal(x.data.get(scope),prior)})
test('marker write fails: replay does not reimport or overwrite progressed destination',()=>{const x=make();x.fail(marker);assert.equal(x.run(),false);assert.equal(x.c.s.gold,42);assert.equal(x.data.has(marker),false);assert.equal(JSON.parse(x.data.get(journal)).phase,'stored');x.c.s.gold=51;x.save();const current=x.data.get(scope);x.c.s=JSON.parse(current);x.fail(null);assert(x.run());assert.equal(x.c.s.gold,51);assert.equal(x.data.get(scope),current);assert.equal(x.data.get(backup),prior)})
test('journal write fails before target save',()=>{const x=make();x.fail(journal);assert.equal(x.run(),false);assert.equal(x.data.get(scope),prior);assert.equal(x.data.has(marker),false);assert.equal(x.data.get(KEY),raw)})
test('different account cannot finalize another account pending migration',()=>{const x=make();x.fail(marker);assert.equal(x.run(),false);x.c.scopeUid='B';x.c.saveScope=KEY+'-account-B';x.fail(null);assert.equal(x.run(),false);assert.equal(x.data.has(marker),false);assert.equal(x.data.get(scope),raw);assert.equal(x.data.has(x.c.saveScope),false)})
test('existing historical backup is not replaced',()=>{const x=make();x.data.set(backup,'historical');assert(x.run());assert.equal(x.data.get(backup),'historical');assert.equal(x.data.get(scope+'-before-guest-migration-v651'),prior)})
test('changed target during unfinished write is never overwritten',()=>{const x=make();x.fail(scope);assert.equal(x.run(),false);x.fail(null);const changed=JSON.stringify({gold:777});x.data.set(scope,changed);assert.equal(x.run(),false);assert.equal(x.data.get(scope),changed);assert.equal(x.data.has(marker),false)})
test('native postMessage alone is not success when local save fails',()=>{const x=make();x.fail(scope);assert.equal(x.save(),false);assert.equal(x.c.storageOK,false);assert.equal(x.data.get(scope),prior)})
