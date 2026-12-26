// Use a throwaway guest save, without Firebase or traffic outside the site.
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const engine=process.argv.includes('--webkit')?webkit:chromium
const url=process.env.BAKERY_PREVIEW||require('node:url').pathToFileURL(process.cwd()+'/index.html').href
async function run(){
 const b=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,locale:'ko',reducedMotion:'reduce',serviceWorkers:'block'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  p.setDefaultTimeout(12000)
  await p.route(/^https?:/,r=>r.request().url().startsWith(url)?r.continue():r.abort())
  await p.clock.setFixedTime(new Date(2026,11,26,22))
  await p.goto(url)
  await require('./first-visit.cjs')(p)
  await p.locator('#trial').tap()
  const scene=p.locator('#storefront .scene')
  await scene.waitFor()
  const paths=new Set()
  for(let tier=1;tier<=15;tier++){
   await p.evaluate(n=>{s.room=n;render()},tier)
   await p.waitForFunction(n=>$('storefront').shadowRoot.querySelector('.scene').style.getPropertyValue('--room').includes('tier-'+n+'.webp'),tier)
   const report=await scene.evaluate(shop=>{
    const path=shop.querySelector('.windowLight path'),room=shop.querySelector('.room')
    const box=path.getBBox()
    const clock=[5,6,12,18,19,22].map(hour=>{
     memories.light(shop,new Date(2026,11,26,hour))
     const fill=getComputedStyle(path).fill
     const clear=fill==='transparent'||fill==='rgba(0, 0, 0, 0)'
     const shade=getComputedStyle(shop,'::after').backgroundColor
     if(shade!=='transparent'&&shade!=='rgba(0, 0, 0, 0)')throw Error('tint over whole room')
     return [shop.hasAttribute('data-night'),clear,getComputedStyle(room).filter]
    })
    return {d:path.getAttribute('d'),width:box.width,height:box.height,clock}
   })
   assert(report.width>30&&report.height>30)
   paths.add(report.d)
   assert.deepEqual(report.clock.map(r=>r[0]),[true,false,false,false,true,true])
   assert.deepEqual(report.clock.map(r=>r[1]),[false,false,true,false,false,false])
   assert.equal(new Set(report.clock.map(r=>r[2])).size,1)
  }
  assert.equal(paths.size,15)
  const levels=await scene.evaluate(shop=>{
   return [0,1,9,10,30,39,40,59,60,79,80,100].map(rep=>{
    s.memories.counter.rep=rep;s.memories.counter.revival=null
    shopRep.light(shop)
    const room=getComputedStyle(shop.querySelector('.room'))
    return [rep,Number(room.filter.match(/brightness\(([\d.]+)\)/)[1]),Number(getComputedStyle(shop,'::before').opacity),shop.hasAttribute('data-chandelier')]
   })
  })
  for(let i=0;i<levels.length;i++){
   const [rep,exposure,warmth,glow]=levels[i]
   if(i){assert(exposure>=levels[i-1][1]);assert(warmth>levels[i-1][2])}
   assert.equal(glow,rep>=80)
   if(rep>=10)assert(exposure>=1)
  }
  // Advancing all fifteen tiers can bring up the normal achievement card.
  if(await p.locator('#celebrateClose').isVisible())await p.locator('#celebrateClose').tap()
  await p.locator('#storefront .accept').tap()
  await p.waitForSelector('[data-mode=talk] .hallView[data-night] .doorPanel')
  assert.deepEqual(errors,[])
  console.log(engine.name(),paths.size,'painted shops x 6 clock times,',levels.length,'reputation values, night doorway OK')
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
