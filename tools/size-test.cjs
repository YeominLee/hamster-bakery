// node tools/size-test.cjs [directory from node tools/package-site.cjs --copy]
// Fresh mobile Chrome contexts. Measure compressed bodies, including worker requests.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
const {gzipSync} = require('node:zlib')
const {chromium} = require('playwright')
const root = path.resolve(process.argv[2] || '.')
const scope = '/hamster-bakery/'
const mime = {js:'text/javascript',css:'text/css',html:'text/html',woff2:'font/woff2',
  mp3:'audio/mpeg',webp:'image/webp',png:'image/png',webmanifest:'application/manifest+json',svg:'image/svg+xml'}
async function measure(browser,locale) {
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
    page.on('pageerror',err=>errors.push(err.message))
    page.setDefaultTimeout(20000)
    await page.goto('http://127.0.0.1:'+server.address().port+scope)
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
    await page.waitForLoadState('networkidle')
    const start = total
    assert(!requests.some(x=>x.startsWith('assets/sound/')),'Sound before the first touch')
    await page.locator('#trial').tap()
    await page.waitForSelector('#storefront .character')
    await page.waitForFunction(()=>document.querySelector('#storefront')?.shadowRoot?.querySelector('.blink')?.naturalWidth > 0)
    await page.waitForLoadState('networkidle')
    const home = total, count = requests.length
    assert(requests.includes('assets/fonts/BakeryText.woff2'))
    assert(!requests.some(x=>/PretendardVariable|attic\.webp|^assets\/(sound\/characters|v41)\//.test(x)))
    await page.reload()
    await page.locator('#resumeBakery').tap()
    await page.waitForSelector('#storefront .character')
    await page.waitForLoadState('networkidle')
    const resume = total-home
    console.log({locale,start,home,count,resume})
    assert(start < 1800000 && home < 3500000 && resume < 350000,'Startup transfer budget exceeded')
    const optional = ['attic.webp','assets/fonts/PretendardVariable.woff2','assets/sound/characters/0-joy.mp3']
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
  } finally { await browser.close() }
}
main().catch(e=>{console.error(e);process.exitCode=1})
