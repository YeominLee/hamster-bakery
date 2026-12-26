// node tools/size-test.cjs [directory from node tools/package-site.cjs --copy] [--seasons]
// Fresh mobile Chrome contexts. Measure compressed bodies, including worker requests.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
const {gzipSync} = require('node:zlib')
const {chromium} = require('playwright')
const root = path.resolve(process.argv.slice(2).find(arg=>!arg.startsWith('--')) || '.')
const scope = '/hamster-bakery/'
const mime = {js:'text/javascript',css:'text/css',html:'text/html',woff2:'font/woff2',
  mp3:'audio/mpeg',webp:'image/webp',png:'image/png',webmanifest:'application/manifest+json',svg:'image/svg+xml'}
async function measure(browser,locale,month) {
  const errors = [], requests = []
  let total = 0
  const server = http.createServer((req,res)=>{
    const url = new URL(req.url,'http://127.0.0.1')
    const file = decodeURIComponent(url.pathname.slice(scope.length)) || 'index.html'
    const full = path.resolve(root,file)
    if (!url.pathname.startsWith(scope) || !full.startsWith(root+path.sep) || !fs.statSync(full,{throwIfNoEntry:false})?.isFile()) {
      errors.push(url.pathname)
      return res.writeHead(404).end()
    }
    const ext = path.extname(file).slice(1)
    const text = ['js','css','html','webmanifest','svg'].includes(ext)
    const raw = fs.readFileSync(full)
    const gzip = text && raw.length > 1024
    const body = gzip ? gzipSync(raw,{level:6}) : raw
    if (gzip) res.setHeader('Content-Encoding','gzip')
    res.setHeader('Content-Type',(mime[ext]||'application/octet-stream')+(text?'; charset=utf-8':''))
    res.setHeader('Cache-Control','max-age=600')
    res.setHeader('Content-Length',body.length)
    requests.push(file)
    total += body.length
    res.end(body)
  })
  const ctx = await browser.newContext({locale,isMobile:true,hasTouch:true,viewport:{width:390,height:844},deviceScaleFactor:2})
  try {
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
    const page = await ctx.newPage()
    if(month!=null)await page.clock.setFixedTime(new Date(2026,month,10,12))
    page.on('pageerror',err=>errors.push(err.message))
    page.setDefaultTimeout(20000)
    await page.goto('http://127.0.0.1:'+server.address().port+scope)
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
    await page.waitForLoadState('networkidle')
    const start = total
    assert(!requests.some(x=>x.startsWith('assets/sound/')),'Sound before the first touch')
    assert(!requests.some(x=>x.endsWith('/baking.webp')||x.endsWith('/celebrate.webp')),'Preloading while still at login')
    await require('./first-visit.cjs')(page)
    await page.locator('#trial').tap()
    await page.waitForSelector('#storefront .character')
    await page.waitForFunction(()=>document.querySelector('#storefront')?.shadowRoot?.querySelector('.blink')?.naturalWidth > 0)
    await page.waitForLoadState('networkidle')
    const home = total, count = requests.length
    assert(requests.includes('assets/fonts/BakeryText.woff2'))
    assert(!requests.some(x=>/PretendardVariable|BakeryNames|attic\.webp|^assets\/(sound\/characters|v41)\//.test(x)))
    assert(!requests.some(x=>x.endsWith('/REAL_BACKGROUND.webp')))
    assert.deepEqual(requests.filter(x=>/\/(tier|atelier)-\d+\.webp$/.test(x)),['assets/shop/tier-1.webp'],'Only the current shop should load, once')
    for(const state of ['idle','baking','celebrate'])assert(requests.includes('assets/v50/hamsters/0/'+state+'.webp'))
    const mini=requests.filter(x=>x.startsWith('assets/v50/mini/'))
    const expected=await page.evaluate(()=>[...$('storefront').shadowRoot.querySelectorAll('img[srcset]')].map(i=>i.srcset.split(' ')[0]))
    assert(expected.length&&expected.every(f=>mini.some(x=>f.endsWith(x))),'Missing miniature')
    assert(mini.every(x=>!requests.includes(x.replace('/mini/','/'))),'Duplicate full art transfer')
    assert(!requests.some(x=>x.includes('/mini/breads/signature/')),'Stale counter props')
    for(const file of ['calendar','showcase'])assert(requests.includes('assets/shop/'+file+'.webp'))
    assert(await page.evaluate(()=>[...document.querySelector('#storefront').shadowRoot.querySelectorAll('img')]
      .filter(el=>el.currentSrc.includes('/mini/')).every(el=>el.naturalWidth>0)))
    await page.reload()
    await page.locator('#resumeBakery').tap()
    await page.waitForSelector('#storefront .character')
    await page.waitForLoadState('networkidle')
    const resume = total-home
    const activity=await page.evaluate(()=>{
      const root=$('storefront').shadowRoot
      const watch=new MutationObserver(()=>{})
      for(const el of [document.querySelector('main'),root]){
        watch.observe(el,{subtree:true,attributes:true,childList:true,characterData:true})
      }
      for(let i=0;i<40;i++)render()
      const writes=watch.takeRecords().length
      watch.disconnect()
      cozyNav.open()
      const drawer=$('menuDrawer'),items=[...drawer.querySelectorAll('*')]
      drawer.close()
      cozyNav.open()
      const replaced=items.filter(el=>!el.isConnected).length
      drawer.close()
      return {writes,replaced}
    })
    console.log({locale,month,start,home,count,resume,...activity})
    assert(activity.writes<40&&activity.replaced===0,'Idle view mutated or menu rebuilt')
    assert(start < 1300000 && home < 2250000 && resume < 150000,'Startup transfer budget exceeded')
    await page.locator('#storefront .spot-oven').tap()
    await page.waitForFunction(()=>document.querySelector('#shopSheet .stationLine img')?.naturalWidth>0)
    await page.locator('.stationClose').tap()
    await page.locator('#storefront .spot-shelf').tap()
    await page.waitForSelector('.stationSell')
    await page.locator('.stationClose').tap()
    const optional = ['assets/shop/tier-1.webp','assets/shop/calendar.webp','assets/shop/showcase.webp','assets/v50/icons/oven-flame.webp','assets/v50/icons/trophy.webp',...mini,'attic.webp','assets/fonts/BakeryNames.woff2','assets/sound/characters/0-joy.mp3']
    const check = files=>page.evaluate(async list=>Promise.all(list.map(async file=>{
      const response = await fetch(file)
      return response.ok && (await response.arrayBuffer()).byteLength>0 && !!(await caches.match(file))
    })),files)
    assert((await check(optional)).every(Boolean),'Optional assets missing from scoped cache')
    await ctx.setOffline(true)
    await page.reload()
    await page.locator('#resumeBakery').tap()
    await page.waitForSelector('#storefront .character')
    assert((await check(optional)).every(Boolean),'Offline cache miss')
    assert.deepEqual(errors,[])
  } finally {
    await ctx.close()
    server.close()
  }
}
async function main(){
  const browser = await chromium.launch({channel:'chrome'})
  try {
    for(const lang of ['ko-KR','en-US','ru-RU']) await measure(browser,lang)
    if(process.argv.includes('--seasons'))for(const month of [0,3,6,9])await measure(browser,'ko-KR',month)
  } finally { await browser.close() }
}
main().catch(e=>{console.error(e);process.exitCode=1})
