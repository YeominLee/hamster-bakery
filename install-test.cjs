const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 for(const [engine,ua] of [[webkit,'iPhone' ],[webkit,'Macintosh' ],[chromium,'Android'],[chromium,'Desktop']]){
 const b=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
 const p=await b.newPage({userAgent:ua,locale:'ko-KR',hasTouch:true,isMobile:true,viewport:{width:360,height:740}})
 if(ua==='Macintosh')await p.addInitScript(()=>Object.defineProperty(navigator,'maxTouchPoints',{value:5}))
 await p.addInitScript(ua=>{
  window.calls=0
  Object.defineProperty(navigator,'install',{value:ua==='Desktop'?async()=>{window.calls++}:undefined})
 },ua)
 p.setDefaultTimeout(3500)
 await p.route(/^https?:/,r=>r.abort())
 await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href);await require('./tools/first-visit.cjs')(p)
 assert(await p.isHidden('#installOffer'))
 assert(await p.isVisible('#trial')&&await p.isHidden('#gateMail'))
 await p.tap('#loginTab')
 assert(await p.isVisible('#gateMail'))
 assert.equal(await p.evaluate(()=>window.calls),0)
 await p.tap('#trial')
 await p.evaluate(()=>{s.orders=1;showCelebrate('','test','');home.offerInstall()})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 if(ua==='Android'){
 await p.evaluate(()=>{window.calls=0;dispatchEvent(Object.assign(new Event('beforeinstallprompt',{cancelable:true}),{prompt:async()=>{window.calls++}}))})
 assert(await p.isVisible('#keepBakery'));await p.tap('#keepBakery')
 assert.equal(await p.evaluate(()=>window.calls),1)
 await p.evaluate(()=>dispatchEvent(new Event('appinstalled')))
 assert(await p.isHidden('#gateHelp'))
 }else if(ua==='Desktop'){
  assert(await p.isVisible('#keepBakery'));await p.tap('#keepBakery')
  assert.equal(await p.evaluate(()=>window.calls),1)
  assert(await p.isHidden('#installOffer'))
 }else {assert(await p.isHidden('#keepBakery'));await p.tap('#celebrateClose')}
 await p.reload()
 assert(await p.isHidden('#installOffer'))
 await p.addInitScript(()=>{localStorage.clear();Object.defineProperty(navigator,'standalone',{value:true})})
 await p.reload()
 assert(await p.isHidden('#gateHelp'))
 assert(await p.isHidden('#installOffer'))
 console.log(ua,'OK')
 }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1})
