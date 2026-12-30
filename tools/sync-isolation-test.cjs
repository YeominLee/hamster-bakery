const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test'),{webcrypto}=require('node:crypto')
const code=fs.readFileSync(__dirname+'/../sync.js','utf8')
function fixture({offline=false,remoteRev='r1',hold=false,deny=false}={}){
 const cloud=new Map([['saves/A',{payload:JSON.stringify({gold:900,syncRev:remoteRev,bakeryHidden:true})}]])
 const nodes=new Map(),notices={},calls={save:0,transactions:0};let release
 const F={doc:(_,a,b)=>a+'/'+b,serverTimestamp:()=>({seconds:42,nanoseconds:1}),runTransaction:async(_,fn)=>{
  calls.transactions++;const queue=[]
  const r=await fn({get:async key=>{if(hold&&key==='saves/A')await new Promise(res=>release=res);return {exists:()=>cloud.has(key),data:()=>cloud.get(key)}},set:(k,v)=>queue.push([k,v]),delete:k=>queue.push([k,undefined])})
  if(deny)throw Object.assign(Error('denied'),{code:'permission-denied'})
  for(const [k,v] of queue)v===undefined?cloud.delete(k):cloud.set(k,v)
  return r
 }}
 const c={social:{seq:1,user:{uid:'A'},sdk:{F},db:{},auth:{currentUser:{uid:'A'}}},scopeUid:'A',home:{guest:false},s:{gold:100,syncRev:'r1',bakeryHidden:true},crypto:webcrypto,$:k=>{if(!nodes.has(k))nodes.set(k,{value:'',dataset:{}});return nodes.get(k)},set:(k,v)=>notices[k]=v,socText:(_a,b)=>b,socialUI(){},save:()=>{calls.save++},setInterval(){},window:{addEventListener(){}},document:{addEventListener(){},hidden:false},navigator:{onLine:!offline},console}
 vm.createContext(c);vm.runInContext(code,c)
 const run=(mode='auto')=>vm.runInContext('bakerySync.run('+JSON.stringify(mode)+')',c),auto=()=>vm.runInContext('bakerySync.auto()',c)
 return {c,cloud,notices,calls,run,auto,release:()=>release()}
}
test('matching revisions update mock cloud and keep local save',async()=>{const x=fixture();await x.run();assert.equal(JSON.parse(x.cloud.get('saves/A').payload).gold,100);assert.notEqual(x.c.s.syncRev,'r1');assert.equal(x.calls.save,1)})
test('revision conflict does not overwrite newer cloud',async()=>{const x=fixture({remoteRev:'r2'});await x.run();assert.equal(JSON.parse(x.cloud.get('saves/A').payload).gold,900);assert.equal(x.c.s.gold,100);assert.equal(x.c.s.syncRev,'r1');assert.equal(x.calls.save,0);assert.match(x.notices.syncNotice,/Different cloud save/)})
test('offline suppresses cloud transaction; reconnect attempts it',async()=>{const x=fixture({offline:true});await x.auto();assert.equal(x.calls.transactions,0);assert.match(x.notices.syncNotice,/Offline/);x.c.navigator.onLine=true;await x.auto();assert.equal(x.calls.transactions,1)})
test('account sequence change rejects pending old-session transaction',async()=>{const x=fixture({hold:true});const work=x.run();await new Promise(r=>setImmediate(r));x.c.social.seq++;x.c.social.user={uid:'B'};x.c.scopeUid='B';x.c.s={gold:5,syncRev:'b'};x.release();await assert.rejects(work,/session changed/);assert.equal(JSON.parse(x.cloud.get('saves/A').payload).gold,900);assert.equal(x.c.s.gold,5);assert.equal(x.calls.save,0)})
test('denied transaction preserves local and cloud',async()=>{const x=fixture({deny:true});await x.auto();assert.equal(x.calls.save,0);assert.equal(x.c.s.gold,100);assert.equal(JSON.parse(x.cloud.get('saves/A').payload).gold,900);assert.match(x.notices.syncNotice,/access denied/)})
test('same uid, replaced in-memory save while transaction pending',async()=>{
 const x=fixture({hold:true}),work=x.run()
 await new Promise(r=>setImmediate(r));x.c.s={gold:7,syncRev:'r1'};x.release()
 await assert.rejects(work,/session changed/);assert.equal(JSON.parse(x.cloud.get('saves/A').payload).gold,900);assert.equal(x.calls.save,0)
})
