// Exercise only the local guest game. All HTTP and HTTPS requests are blocked.
const assert=require('node:assert/strict')
const {mkdirSync}=require('node:fs')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium,webkit}=require('playwright')
const engine=process.argv.includes('--webkit')?webkit:chromium
const output=resolve(__dirname,'../output/attic62')
const file=pathToFileURL(resolve(__dirname,'../index.html')).href

async function visit(browser,width,height,locale,discount){
 const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,locale,
  serviceWorkers:'block',reducedMotion:discount?'reduce':'no-preference',timezoneId:'Asia/Seoul'})
 const errors=[],messages=[]
 let buy=false
 p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',d=>{messages.push(d.message());return buy?d.accept():d.dismiss()})
 await p.route(/^https?:/,r=>r.abort())
 p.setDefaultTimeout(6500)
 const tag=[engine.name(),width,locale].join('-')
 const tap=selector=>p.locator(selector).first().tap()
 const snap=async label=>{
  await p.evaluate(async()=>{
   await document.fonts.ready
   const imgs=Array.from(document.querySelectorAll('#attic:not([hidden]) img,.openPrint img')).filter(img=>img.getBoundingClientRect().width)
   await Promise.all(imgs.map(img=>{img.loading='eager';return img.decode()}))
  })
  await p.screenshot({path:resolve(output,tag+'-'+label+'.png'),animations:'disabled'})
 }
 const state=()=>p.evaluate(()=>[s.home.level,s.gold,s.empire.spent])
 const frame=async level=>{
  await p.waitForSelector('#roomScene[data-room="'+level+'"]')
  const issues=await p.evaluate(async level=>{
   await document.fonts.ready
   scrollTo({top:0,behavior:'instant'})
   const issues=[]
   const aboveDock=$('bottomBar').getBoundingClientRect().top
   const area=$('roomScene')
   if(document.documentElement.scrollWidth>innerWidth)issues.push('overflow')
   // Earned gifts sort ahead of the starter pieces, in a scrollable row.
   const visible=Array.from($('roomItems').children).filter(el=>{
    const box=el.getBoundingClientRect()
    return box.left>=0&&box.right<=innerWidth
   })
   if(visible.length<5)issues.push('fewer than five furniture choices visible')
   for(const el of [...document.querySelectorAll('#roomUp,#photoMode,#routineBar button'),...visible]){
    const r=el.getBoundingClientRect()
    if(el.offsetWidth<44||el.offsetHeight<44||r.top<0||r.bottom>aboveDock+.5||r.left<0||r.right>innerWidth)issues.push([el.textContent,r.toJSON(),aboveDock])
   }
   if(area.querySelectorAll('.roomSpot').length!==level+1)issues.push('spot count')
   if(level>1){
    const view=getComputedStyle(area,'::before').backgroundImage
    if(!view.includes('tier-'+(level===2?7:13)+'.webp'))issues.push(view)
    const img=new Image()
    img.src=view.slice(5,-2)
    await img.decode()
   }
   return issues
  },level)
  assert.deepEqual(issues,[],tag+' level '+level+' '+JSON.stringify(issues))
 }
 await p.goto(file)
 await require('./first-visit.cjs')(p)
 await tap('#trial')
 await p.evaluate(discount=>{s.gold=0;if(discount)s.orders=7;render()},discount)
 await tap('#storefront nav button:nth-child(3)')
 await frame(1)
 await snap('attic')
 // WebKit drops the subsequent click when touch pointerdown is cancelled.
 for(const slot of [1,0,1]){
  await p.locator('.roomSpot').nth(slot).tap()
  await p.waitForFunction(n=>$('roomSpot').innerText.includes(n+'/2'),slot+1)
 }
 await tap('#roomUp')
 assert.deepEqual(await state(),[1,0,0])
 const first=discount?400:800
 await p.evaluate(g=>{s.gold=g;render()},first+1600)
 assert.match(await p.innerText('#roomUp'),new RegExp(first+' G'))
 await tap('#roomUp')
 assert.deepEqual(await state(),[1,1600+first,0])
 assert.match(messages.at(-1),/소파|sofa|Диван/)
 buy=true
 for(const [level,activity] of [[1,'bed'],[2,'sofa'],[3,'tea']]){
  if(level>1){
   const action='[data-action='+activity+']'
   assert(await p.isDisabled(action))
   await tap('#roomUp')
   await frame(level)
   assert.deepEqual(await state(),[level,level===2?1600:0,level===2?first:first+1600])
   assert(await p.isEnabled(action))
   await snap('upgrade'+level)
   await tap('#roomItems button:nth-child('+(level===2?4:5)+')')
   assert.equal(await p.evaluate(level=>s.home.items[level],level),level+1)
  }
  await tap('[data-action='+activity+']')
  await p.waitForSelector('#roomScene[data-activity='+activity+'] img.routine')
  await p.evaluate(()=>$('roomScene').querySelector('.routine').decode())
  await snap(activity)
  await tap('#photoMode')
  assert(await p.isVisible('#roomScene.photoView'))
  await tap('#roomScene')
 }
 assert(await p.isDisabled('#roomUp'))
 assert.match(messages.at(-1),/티타임|Tea|Чай/)
 await tap('[data-action=bed]')
 assert(await p.evaluate(()=>{
  const box=$('roomScene').getBoundingClientRect(),pic=$('roomScene').querySelector('.routine').getBoundingClientRect()
  return pic.top>=box.top&&pic.bottom<=box.bottom&&pic.bottom>box.top+.7*box.height
 }))
 await tap('[data-action=bed]')
 await tap('#roomScene .pet')
 await p.waitForSelector('#roomScene .petNote')
 const r=await p.locator('.roomSpot').first().boundingBox()
 await p.mouse.move(r.x+r.width/2,r.y+r.height/2)
 await p.mouse.down()
 await p.mouse.move(r.x+r.width/2+32,r.y+r.height/2-25,{steps:8})
 await p.mouse.up()
 await tap('#studioRoom button:nth-of-type(2)')
 const layout=await p.evaluate(()=>s.home.layout[0])
 assert(layout[0]>15&&layout[2]===115)
 await p.reload()
 await tap('#resumeBakery')
 await tap('#storefront nav button:nth-child(3)')
 await frame(3)
 assert.deepEqual(await p.evaluate(()=>[s.home.layout[0],s.home.items,s.memories.photos.map(p=>p.scene)]),[layout,[0,2,3,4],['tea','sofa','bed']])
 await tap('#dock button:nth-child(4)')
 const thumbs=p.locator('.openPrint .roomPrint')
 assert.deepEqual(await thumbs.evaluateAll(frames=>frames.map(f=>f.dataset.room)),['3','2','1'])
 await snap('album')
 for(let i=0;i<3;i++){
  await thumbs.nth(i).tap()
  assert.equal(await p.getAttribute('.printViewer[open] .roomPrint','data-room'),String(3-i))
  await tap('.printViewer[open] button')
 }
 await p.evaluate(()=>{s.unlockedSkins.push(5);s.skin=5;home.navigate('attic')})
 assert(await p.isVisible('#roomScene .resident'))
 await tap('#routineBar button')
 assert(await p.isVisible('#friendProfile'))
 assert.deepEqual(errors,[])
 console.log(tag,'PASS',first+' + 1600 G')
 await p.close()
}
;(async()=>{
 mkdirSync(output,{recursive:true})
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  for(const args of [[390,844,'ko-KR'],[360,780,'en-US',true],[360,720,'ru-RU'],[320,568,'ko-KR'],[320,568,'ru-RU']])await visit(browser,...args)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
