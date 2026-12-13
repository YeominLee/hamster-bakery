const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict')
const server=require('http').createServer((req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
 if(path==='legacy.html')return res.writeHead(200,{'Content-Type':'text/html'}).end(require('child_process').execFileSync('git',['show','backup/pre-v50:index.html'],{maxBuffer:8000000}))
 if(!/^(assets\/[\w./-]+|[\w.-]+)$/.test(path)||path.includes('..')||!fs.existsSync(path)||!fs.statSync(path).isFile())return res.writeHead(404).end()
 res.setHeader('Content-Type',({js:'application/javascript',html:'text/html',svg:'image/svg+xml',webp:'image/webp',png:'image/png',webmanifest:'application/manifest+json'})[path.split('.').pop()]||'text/plain')
 res.end(fs.readFileSync(path))
})
async function check(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const context=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:390,height:844}})
 const p=await context.newPage(),errors=[]
 p.setDefaultTimeout(7000)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('response',r=>{if(r.status()===404&& !r.url().endsWith('favicon.ico'))errors.push(r.url())})
 await p.goto('http://127.0.0.1:'+server.address().port+'/legacy.html')
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
 await p.evaluate(()=>{s.gold=43210;save()})
 await p.goto(new URL('/',p.url()).href)
 assert.equal(await p.evaluate(()=>s.gold),43210)
 console.log('save restored')
 for(const language of ['ko','en','ru']){
 await p.selectOption('#language',language)
 assert.equal(await p.evaluate(()=>lang),language)
 }
 console.log('languages passed')
 await p.evaluate(async()=>{
 const previous={...social}
 let signed=false
 social.sdk={A:{signInWithEmailAndPassword:async(_,email,pass)=>{signed=email==='test@example.invalid'&&pass==='sample'}},
 F:{collection(){},query(){},orderBy(){},limit(){},doc(){},getDoc:async()=>({exists:()=>false}),
 getDocs:async()=>({docs:[{id:'sample',data:()=>({nick:'Test',score:123})}]})}}
 $('socialEmail').value='test@example.invalid'
 $('socialPassword').value='sample'
 await socialAuthAction(false)
 if(!signed||$('socialPassword').value)throw Error('auth')
 social.user={uid:'sample'}
 await socialRank()
 if(social.rows[0].p.score!==123||!$('socialBoard').textContent)throw Error('rank')
 Object.assign(social,previous)
 })
 console.log('mock auth and rank passed')
 await p.evaluate(async()=>{
 for(const path of Object.values(window.v50Files)){
 const img=new Image();img.src=path;await img.decode()
 }
 if(document.documentElement.scrollWidth>innerWidth)throw Error('overflow')
 for(let i=0;i<FRIENDS.length;i++){
 s.skin=i;s.energy=100;s.restUntil=0;s.job=null;render()
 const before=s.baked
 for(let j=0;j<8;j++)$('bake').click()
 if(!s.job||$('bake').dataset.phase!=='baking')throw Error('start '+i)
 const qty=s.job.qty
 completeBatch();completeBatch();render()
 if(s.baked!==before+qty||$('bake').dataset.phase!=='celebrate')throw Error('reward '+i)
 }
 s.skin=0;render()
 })
 console.log('16 skins, repeated clicks and double completion passed')
 await p.evaluate(()=>{
 const b=$('bake'),r=b.getBoundingClientRect()
 const t=new Touch({identifier:1,target:b,clientX:r.x+r.width/2,clientY:r.y+r.height/2})
 for(const type of ['touchstart','touchend'])b.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches:type==='touchstart'?[t]:[],changedTouches:[t]}))
 if(!s.job)throw Error('touch')
 })
 await p.waitForFunction(()=>$('bake').dataset.phase==='celebrate')
 await p.waitForFunction(()=>$('bake').dataset.phase==='idle')
 console.log('touch cycle passed')
 await p.waitForFunction(()=>navigator.serviceWorker.controller)
 await p.reload()
 await p.evaluate(async()=>{for(const path of Object.values(window.v50Files))await (await fetch(path)).blob()})
 await context.setOffline(true)
 await p.reload()
 assert(await p.evaluate(async()=>{for(const path of Object.values(window.v50Files))if(!(await fetch(path)).ok)return false;return !!$('bake')}))
 assert.deepEqual(errors,[])
 console.log('offline passed')
 }finally{await browser.close()}
}
server.listen(0,'127.0.0.1',()=>check().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close()))
