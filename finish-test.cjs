const assert=require('node:assert/strict')
const fs=require('node:fs'),crypto=require('node:crypto')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const url=pathToFileURL(process.cwd()+'/index.html').href
const keys=Array.from({length:30},(_,i)=>Math.floor(i/3)+'-'+i%3).concat(['lattice','ribbons','berry','cream','chip'])
const manifest=require('./assets/finish/manifest.json').assets
assert.equal(manifest.length,keys.length)
const hashes=new Set()
let total=0
for(const k of keys){
 const file=fs.readFileSync('assets/finish/'+k+'.webp')
 const digest=crypto.createHash('sha256').update(file).digest('hex')
 const row=manifest.find(a=>a.id===k)
 assert.equal(row.path,'assets/finish/'+k+'.webp')
 assert.equal(row.sha256,digest)
 assert.equal(row.bytes,file.length)
 assert(row.prompt&&Math.min(...row.sourceSize)>=1024)
 assert(!hashes.has(digest));hashes.add(digest)
 assert.equal(file.toString('ascii',8,12),'WEBP')
 assert(file.includes(Buffer.from('ALPH')))
 assert(file.length<190000)
 total+=file.length
}
console.log(keys.length,'independent WebP files, alpha, unique bytes, total',total)
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const p=await browser.newPage({viewport:{width:360,height:740},isMobile:true,hasTouch:true,locale:'ko-KR'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route(/^https?:/,r=>r.abort())
  await p.goto(url);await require('./tools/first-visit.cjs')(p);await p.tap('#trial')
  await p.evaluate(()=>{s.ovenLevel=10})
  // Enter the free workbench through the oven. The empty orders route
  // now greets a customer instead of opening the old workshop tab.
  await p.tap('#storefront .spot-oven')
  await p.tap('.stationFree')
  await p.waitForSelector('#leaveBench')
  for(let i=0;i<10;i++){
   for(let top=0;top<3;top++){
    const file='assets/finish/'+i+'-'+top+'.webp'
    await p.evaluate(i=>{
     initKitchen(i)
     s.kitchenStage=4;s.kitchenQty=3;s.kitchenReadyAt=Date.now()
     render.prev='';render()
    },i)
    if(i===4)await require('./gesture-test.cjs').glaze(p)
    if(i===9)await require('./gesture-test.cjs').decorateCake(p)
    const b=p.locator('#finishChoices button').nth(top)
    assert.equal(await b.locator('img').getAttribute('src'),file)
    await b.tap()
    const img=p.locator('#workArt .artisanFinish img')
    assert.equal(await img.count(),1)
    assert.equal(await img.getAttribute('src'),file)
    await img.evaluate(async el=>{await el.decode();if(el.naturalWidth<500)throw Error('resolution')})
    assert(await p.evaluate(([i,t])=>{
     const row=normalize(JSON.parse(JSON.stringify(s))).memories.book[i]
     return row.top===t&&row.times===t+1&&s.kitchenStage===5&&!finishWork(Date.now(),t)
    },[i,top]))
    if(await p.isVisible('#celebrateClose'))await p.tap('#celebrateClose')
   }
  }
  await p.evaluate(()=>{
   s.room=1
   initKitchen(signatureRow()[4]);s.signatureTarget=2
   s.kitchenStage=4;s.kitchenQty=3;s.kitchenReadyAt=Date.now()
   render.prev='';render()
  })
  await p.tap('#finishChoices button:nth-child(2)')
  assert(await p.evaluate(()=>s.kitchenStage===5&&document.querySelector('#workArt .keptBase').getAttribute('src')===SIGNATURE_ART[0]))
  console.log('Signature artwork preserved OK')
  assert.deepEqual(errors,[])
  console.log('30 actual topping choices and saved results OK')
 }finally{await browser.close()}
})()
