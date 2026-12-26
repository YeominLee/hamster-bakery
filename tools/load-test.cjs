// node tools/load-test.cjs <packaged directory> [another directory] [--runs=5]
// Alternate fresh mobile Chrome profiles. Same loopback origin, HTTP caching and network shaping.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const {gzipSync}=require('node:zlib'),assert=require('node:assert/strict')
const args=process.argv.slice(2),sites=args.filter(a=>!a.startsWith('--'))
const runs=Number(args.find(a=>a.startsWith('--runs='))?.split('=')[1]||5)
const mime={js:'application/javascript',html:'text/html',css:'text/css',woff2:'font/woff2',mp3:'audio/mpeg',webp:'image/webp',png:'image/png',webmanifest:'application/manifest+json',svg:'image/svg+xml'}
const scope='/hamster-bakery/'
async function measure(browser,site){
 const root=path.resolve(site),errors=[],requests=[]
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://127.0.0.1')
  const name=decodeURIComponent(url.pathname.slice(scope.length))||'index.html'
  const file=path.resolve(root,name)
  if(!url.pathname.startsWith(scope)||!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){
   errors.push(name)
   return res.writeHead(404).end()
  }
  const ext=path.extname(file).slice(1),raw=fs.readFileSync(file)
  const gzip=['js','html','css','svg','webmanifest'].includes(ext)&&raw.length>1024
  const body=gzip?gzipSync(raw,{level:6}):raw
  if(gzip)res.setHeader('Content-Encoding','gzip')
  res.setHeader('Content-Type',mime[ext]||'application/octet-stream')
  res.setHeader('Cache-Control','max-age=600')
  res.setHeader('Content-Length',body.length)
  requests.push([name,body.length])
  res.end(body)
 })
 const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,locale:'ko-KR',isMobile:true,hasTouch:true})
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  const p=await ctx.newPage(),cdp=await ctx.newCDPSession(p)
  p.on('pageerror',e=>errors.push(e.message))
  await cdp.send('Network.enable')
  await cdp.send('Network.setBlockedURLs',{urls:['https://*']})
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:70,downloadThroughput:10e6/8,uploadThroughput:3e6/8})
  await p.addInitScript(()=>{
   const visible=()=>{
    if(document.querySelector('#arrival[open]'))window.welcomeShown=performance.now()
    else requestAnimationFrame(visible)
   }
   requestAnimationFrame(visible)
  })
  await p.goto('http://127.0.0.1:'+server.address().port+scope,{waitUntil:'domcontentloaded'})
  await p.waitForSelector('#trial:enabled')
  const cover=await p.evaluate(async()=>{
   await Promise.all([document.fonts.ready,document.querySelector('.coverArt img').decode()])
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
   return Math.round(performance.now())
  })
  await p.waitForFunction(()=>navigator.serviceWorker.controller!==null)
  await p.waitForLoadState('networkidle')
  const startBytes=requests.reduce((s,x)=>s+x[1],0)
  const fcp=await p.evaluate(()=>Math.round(performance.getEntriesByName('first-contentful-paint')[0].startTime))
  await p.evaluate(()=>document.querySelector('#trial').addEventListener('click',()=>window.started=performance.now(),{capture:true,once:true}))
  await p.waitForFunction(()=>window.welcomeShown>0)
  const welcome=await p.evaluate(()=>Math.round(window.welcomeShown))
  await require('./first-visit.cjs')(p)
  await p.tap('#trial')
  await p.waitForSelector('#storefront .character')
  const shop=await p.evaluate(async()=>{
   const root=document.querySelector('#storefront').shadowRoot
   await Promise.all([...root.querySelectorAll('img')].filter(x=>x.src&&x.getBoundingClientRect().height>0).map(img=>img.decode()))
   await document.fonts.ready
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
   return Math.round(performance.now()-window.started)
  })
  await p.waitForLoadState('networkidle')
  const homeBytes=requests.reduce((s,x)=>s+x[1],0)
  if(args.includes('--list'))console.log(requests.map(([f,n])=>n+' '+f).join('\n'))
  const result={fcp,cover,welcome,shop,startBytes,homeBytes,requests:requests.length}
  assert.deepEqual(errors,[])
  return result
 }finally{await ctx.close();server.close()}
}
;(async()=>{
 assert(sites.length&&Number.isInteger(runs)&&runs>0)
 const browser=await chromium.launch({channel:'chrome'})
 const data=Object.fromEntries(sites.map(x=>[x,[]]))
 try{
  for(let n=0;n<runs;n++)for(const site of n%2?[...sites].reverse():sites){
   const sample=await measure(browser,site)
   data[site].push(sample)
   console.log(site,n+1,JSON.stringify(sample))
  }
  for(const [site,rows] of Object.entries(data)){
   const med=key=>{
    const sorted=rows.map(r=>r[key]).sort((a,b)=>a-b),mid=Math.floor(rows.length/2)
    return rows.length%2?sorted[mid]:(sorted[mid-1]+sorted[mid])/2
   }
   console.log(site,'median',JSON.stringify(Object.fromEntries(Object.keys(rows[0]).map(k=>[k,med(k)]))))
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
