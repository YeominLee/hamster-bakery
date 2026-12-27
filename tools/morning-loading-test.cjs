// Isolated reader, empty caches, one stalled image, one interrupted request, fast page turns.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict')
const path=require('node:path')
const engine=process.argv.includes('--webkit')?webkit:chromium
const site=path.resolve(process.argv.includes('--site')?process.argv[process.argv.indexOf('--site')+1]:'.')
const base='http://127.0.0.1/hamster-bakery/'
async function check(browser){
 const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},serviceWorkers:'block'})
 p.setDefaultTimeout(4500)
 const requests=[],errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 let releaseCover,releaseChair,failMilk=true
 const cover=new Promise(r=>releaseCover=r),chair=new Promise(r=>releaseChair=r)
 await p.route('**/*',async r=>{
  const url=r.request().url()
  if(url===base)return r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><script src="breakfast.js"></script><body><script>BakeryBreakfast.show(0,null,null,7)</script>'})
  if(!url.startsWith(base))return r.abort()
  const file=url.slice(base.length).split('?')[0]
  if(file!=='breakfast.js'){
   requests.push(file)
   if(file.endsWith('/surprise.webp'))await cover
   if(file.endsWith('/chair.webp'))await chair
   if(file.endsWith('/milk.webp')&&failMilk)return r.abort()
  }
  if(!/^(breakfast\.js|assets\/[\w/-]+\.webp)$/.test(file))return r.abort()
  return r.fulfill({path:path.join(site,file)})
 })
 const turn=k=>p.tap('[data-key="'+k+'"]')
 async function scene(name){
  const frame=p.locator('figure.painted img.bg')
  await frame.waitFor()
  assert.equal(await frame.getAttribute('src'),'assets/mornings/'+name+'.webp?v=2')
  assert.equal(await frame.evaluate(i=>i.naturalWidth),1152)
 }
 try{
  await p.goto(base,{waitUntil:'domcontentloaded'})
  await p.waitForSelector('figure')
  assert.equal(await p.locator('figure img').count(),1,'Legacy cast appears while the cover is downloading')
  assert.equal(await p.locator('figure.painted').count(),0)
  assert(await p.locator('figure').evaluate(el=>getComputedStyle(el).getPropertyValue('--preview').includes('data:image/webp')))
  assert.deepEqual(requests.filter(f=>!f.startsWith('assets/mornings/')),[])
  releaseCover()
  await scene('surprise')
  await turn('start')
  await turn('b1')
  await turn('next')
  await scene('surprise')
  const next='assets/mornings/chair.webp'
  await p.waitForTimeout(150)
  assert(requests.includes(next),'next scene should warm up during page 2')
  await turn('a2');await turn('next')
  assert.equal(await p.locator('figure.painted').count(),0)
  await turn('b3');await turn('next');await turn('b4')
  await scene('paws')
  releaseChair()
  await p.waitForTimeout(120)
  await scene('paws')
  await turn('next');await scene('breakfast')
  await turn('b5')
  await p.locator('figure .retry').waitFor()
  assert.equal(await p.locator('figure.painted').count(),0)
  failMilk=false
  await p.tap('figure .retry');await scene('milk')
  await turn('next');await turn('next');await turn('b7')
  await scene('neighbor')
  await turn('extra')
  await scene('neighbor')
  assert.equal(await p.locator('svg.keepsake').count(),1)
  assert.deepEqual(requests.filter(f=>!f.startsWith('assets/mornings/')),[])
  for(const name of ['surprise','chair','breakfast','neighbor'])assert.equal(requests.filter(f=>f.endsWith('/'+name+'.webp')).length,1,name+' downloaded twice')
  // Under Save-Data do not fetch the chair until the reader actually turns to that page.
  await p.evaluate(()=>Object.defineProperty(navigator,'connection',{configurable:true,value:{saveData:true}}))
  const oldCount=requests.filter(f=>f===next).length
  await turn('again');await scene('surprise')
  await turn('start');await turn('a1');await turn('next')
  await p.waitForTimeout(180)
  assert.equal(requests.filter(f=>f===next).length,oldCount)
  await turn('a2');await turn('next');await scene('chair')
  assert.deepEqual(errors,[])
  console.log(engine.name(),'slow cover, preload, rapid navigation, failed download, retry, ending and Save-Data OK')
 }finally{releaseCover();releaseChair();await p.close()}
}
;(async()=>{
 const b=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{await check(b)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
