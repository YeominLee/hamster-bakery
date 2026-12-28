// Isolated browser profiles. Run with --webkit or WELCOME_PREVIEW for the private build.
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const url=process.env.WELCOME_PREVIEW||require('node:url').pathToFileURL(process.cwd()+'/index.html').href
const engine=process.argv.includes('--webkit')?webkit:chromium
async function run(){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  for(const [locale,width,height,reduce] of [['ko-KR',390,844,false],['ru-RU',320,568,true],['en-US',360,640,false]]){
   const tag='hello-'+engine.name()+'-'+locale
   const errors=[]
   const p=await browser.newPage({locale,viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:reduce?'reduce':'no-preference'})
   p.setDefaultTimeout(7200)
   p.on('pageerror',e=>errors.push(e.message))
   await p.route(/^https?:/,r=>r.request().url().startsWith(url)?r.continue():r.abort())
   const snap=key=>p.screenshot({path:'output/'+tag+'-'+key+'.png'})
   const tap=q=>p.locator(q).tap()
   await p.addInitScript(()=>{
    const frames=window.runFrames=[]
    function observe(){
     const layer=document.getElementById('bakeryLoad'),baker=document.getElementById('pixelBaker')
     if(layer&&!layer.hidden&&baker){
      const r=baker.getBoundingClientRect()
      const pixels=baker.getContext('2d').getImageData(0,0,baker.width,baker.height).data
      const sole=(baker.height-2)*baker.width*4
      const onRail=x=>pixels[sole+4*x+3]>0
      const leftFloor=Array.from({length:32},(_,i)=>i).some(onRail)
      const rightFloor=Array.from({length:baker.width-32},(_,i)=>i+32).some(onRail)
      frames.push([r.left,Number(document.getElementById('ovenTrack').getAttribute('aria-valuenow')),pixels.reduce((s,c,i)=>s+i*c,0),leftFloor,rightFloor,r.top,r.bottom])
     }else if(frames.length)return
     requestAnimationFrame(observe)
    }
    requestAnimationFrame(observe)
   })
   try{
    await p.goto(url)
    if(!reduce&&width===390)await snap('loading')
    await p.waitForSelector('#arrival[open]')
    const frames=await p.evaluate(()=>runFrames)
    if(!reduce){
     assert(frames.length>=4&&frames.at(-1)[0]-frames[0][0]>100,'runner must travel '+JSON.stringify([frames[0],frames.at(-1)]))
     assert(new Set(frames.map(f=>f[2])).size>=3,'runner needs distinct poses')
     assert(frames.some(f=>f[3]&&!f[4])&&frames.some(f=>f[4]&&!f[3]),'either paw must be able to support the walk')
     assert(frames.every(f=>f[5]>=0&&f[6]<=height),'baker outside viewport')
     assert(frames.every((f,i)=>!i||f[1]>=frames[i-1][1]),'progress regressed')
    }
    const lang=locale.slice(0,2)
    assert.equal(await p.getAttribute('#arrival [aria-pressed=true]','lang'),lang)
    assert.equal(await p.locator('#arrivalEnter').evaluate(e=>getComputedStyle(e).animationName),reduce?'none':'warmInvite')
    const fits=async()=>{
     await p.evaluate(()=>document.fonts.ready)
     assert(await p.evaluate(()=>{
      const img=$('welcomeCast'),b=$('arrivalEnter').getBoundingClientRect(),a=$('arrival')
      return img.naturalWidth>=960&&img.naturalWidth/img.naturalHeight===1.5&&
       a.scrollWidth<=a.clientWidth+1&&a.scrollHeight<=a.clientHeight+1&&
       b.bottom<=innerHeight&&b.height>=44&&Array.from(a.querySelectorAll('button')).every(x=>x.closest('.hb-stat-box[hidden]')||x.getBoundingClientRect().height>=44)
     }),'dialog fit '+JSON.stringify(p.viewportSize()))
    }
    await fits()
    assert.equal(await p.locator('#arrival .hb-stat-buttons button:visible').count(),2)
    assert.equal(await p.locator('#welcomeCast').evaluate(el=>getComputedStyle(el).objectFit),'contain')
    await snap('welcome')
    for(const code of ['en','ru','ko',lang]){
     await tap('#arrival [lang="'+code+'"]')
     assert.equal(await p.getAttribute('#arrival','lang'),code)
     await fits()
    }
    if(width===390){
     assert.equal(await p.textContent('#arrivalTitle'),'방문해주셔서 감사합니다!')
     for(const [w,h] of [[844,390],[1920,1080],[390,844]]){
      await p.setViewportSize({width:w,height:h})
      await fits()
      if(w===844){
       for(const code of ['ru','en',lang]){
        await tap('#arrival [lang="'+code+'"]')
        await fits()
       }
      }
     }
    }
    await tap('#arrivalNotes')
    await snap('news')
    const latest=await p.evaluate(()=>bakeryArrival.version)
    assert((await p.innerText('#devDiary .diaryPage[open]')).includes(latest))
    await tap('#devDiary details:last-child summary')
    assert(await p.isVisible('#devDiary details:last-child ul'))
    await tap('#diaryClose')
    await tap('#arrival .hb-stat-buttons button:first-child')
    assert(await p.isHidden('#arrival .hb-stat-welcome'))
    await fits()
    const originalNewsHeight=await p.locator('.ovenNews').evaluate(el=>el.offsetHeight)
    await tap('#arrivalEnter')
    assert.equal(await p.evaluate(()=>localStorage.getItem(LANG_KEY)),lang)
    assert.equal(await p.locator('#trial').evaluate(e=>getComputedStyle(e).animationDuration),reduce?'0s':'2.6s')
    await tap('#trial')
    await tap('#storefront .menu')
    await tap('.menuDiary')
    assert(await p.isVisible('#devDiary[open]'))
    await tap('#diaryClose')
    async function returnVisit(){
     await p.reload()
     await p.waitForSelector('#arrival[open]')
     assert.equal(await p.textContent('#arrivalTitle'),{ko:'다시 만나서 반가워요!',en:'Welcome back!',ru:'С возвращением!'}[lang])
     assert.equal(await p.textContent('#arrivalEnter'),{ko:'확인',en:'OK',ru:'Хорошо'}[lang])
     assert.equal(await p.locator('#arrival button:visible').count(),2)
     assert(await p.isHidden('#arrivalHint')&&await p.isHidden('#arrival .languageChips'))
     assert.equal(await p.locator('#arrivalHighlights li:visible').count(),3)
     assert(await p.locator('.ovenNews').evaluate((el,old)=>el.offsetHeight>old,originalNewsHeight))
     assert.equal(await p.evaluate(()=>lang),lang)
     await fits()
    }
    await returnVisit()
    await snap('return')
    if(width===390){
     for(const [w,h] of [[844,390],[1920,1080],[390,844]]){
      await p.setViewportSize({width:w,height:h})
      await fits()
     }
    }
    await tap('#arrivalNotes')
    assert((await p.innerText('#devDiary .diaryPage[open]')).includes(latest))
    await tap('#diaryClose')
    assert(await p.isVisible('#arrival[open]'))
    await tap('#arrivalEnter')
    assert(!await p.isVisible('#arrival'))
    assert.equal(await p.evaluate(()=>localStorage.getItem(LANG_KEY)),lang)
    assert(await p.isVisible('#resumeBakery'))
    await p.evaluate(()=>localStorage.setItem('hb.welcome.build','old'))
    await returnVisit()
    await tap('#arrivalEnter')
    await tap('#resumeBakery')
    await p.waitForSelector('#storefront .menu')
    assert.deepEqual(errors,[])
    console.log(tag,'welcome, motion, diary, language, revisit, update, resume OK')
   }catch(e){await snap('failed').catch(()=>{});throw e}
   finally{await p.close()}
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
