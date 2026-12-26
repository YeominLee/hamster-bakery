// Emulate browser-reserved bars, edge-to-edge bars and rotation, without production data.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {handOver,work}=require('../gesture-test.cjs')
const assert=require('node:assert/strict')
const profiles=[
 [320,480],[320,568,24,48],[360,528],[360,640,24,48],[360,720,0,24],
 [393,852,59,34],[412,680],[412,840,24,24],[430,932,47,34],
 [480,655],[480,686,24,48],[568,320,0,24],[640,320,24,48],
 [640,360,0,0,0,48],[780,360,0,20,50],[844,390,0,21,47,47],[1280,820],[480,320,0,24],[375,620,0,0],[360,560,0,48],[412,774,0,48],[360,800,32,48],
 [640,280,24,48],[568,265,0,48],[360,440,24,48],[412,354,24,48]]
async function run(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const p=await browser.newPage({viewport:{width:360,height:640},locale:'ko-KR',isMobile:true,hasTouch:true,reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(8000)
  await p.route(/^https?:/,r=>r.abort())
  const client=await p.context().newCDPSession(p)
  let frame
  async function resize([width,height,top=0,bottom=0,left=0,right=0]){
   frame={width,height,top,bottom,left,right}
   await p.setViewportSize({width,height})
   await client.send('Emulation.setSafeAreaInsetsOverride',{insets:{top,bottom,left,right}})
   await p.evaluate(()=>{scrollTo(0,0);return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})
  }
  const check=async(selector,scroll=false,minHeight=1)=>{
   const loc=p.locator(selector)
   assert(await loc.count(),selector)
   if(scroll)await loc.first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
   const result=await loc.evaluateAll((els,{width,height,top,bottom,left,right,minHeight})=>{
    const bad=[]
    if(document.documentElement.scrollWidth>innerWidth+1)bad.push(['document width',document.documentElement.scrollWidth])
    for(const el of els){
     const r=el.getBoundingClientRect()
     const x=(r.left+r.right)/2,y=(r.top+r.bottom)/2
     const target=el.getRootNode().elementFromPoint(x,y)
     if(r.left<left-1||r.top<top-1||r.right>width-right+1||r.bottom>height-bottom+1||
        r.width<1||r.height<minHeight||!el.contains(target))
      bad.push([el.className||el.id||el.tagName,...[r.left,r.top,r.right,r.bottom].map(Math.round),target?.id||target?.className])
    }
    return bad
   },{...frame,minHeight})
   assert.deepEqual(result,[],selector+' '+JSON.stringify(frame)+' '+JSON.stringify(result))
  }
  const tap=sel=>p.locator(sel).first().tap()
  const snap=async name=>p.screenshot({path:'output/safe-'+name+'.png'})
  await p.goto(pathToFileURL(process.cwd()+'/index.html').href);await require('./first-visit.cjs')(p)
  await resize(profiles[3])
  await check('#trial',true)
  await tap('#trial')
  await p.waitForSelector('#storefront .character')
  for(const language of ['ko','en','ru']){
   await p.evaluate(l=>{$('language').value=l;$('language').onchange()},language)
   for(const config of profiles){
    await resize(config)
    await check('#storefront nav button',false,44)
    await check('#storefront .accept',false,44)
    await check('#storefront .menu')
    await check('#storefront .name')
    if((language==='ko'&&[480,360,568,640].includes(frame.width))||(language==='ru'&&frame.width===640))
     await snap(language+'-'+frame.width+'x'+frame.height)
   }
   console.log(language,profiles.length,'home layouts')
  }
  await p.evaluate(()=>{$('language').value='ko';$('language').onchange()})
  for(const config of [profiles[1],profiles[3],profiles[5],profiles[10],profiles[13],profiles[15]]){
   await resize(config)
   await tap('#storefront .menu')
   await p.waitForSelector('#menuDrawer[open]')
   await check('.dismissMenu')
   await tap('.dismissMenu')
   await tap('#storefront nav button:nth-child(2)')
   for(const k of [3,4,1]){
    await p.waitForSelector('#dock')
    await check('#dock button',false,44)
    await tap('#dock button:nth-child('+k+')')
   }
  }
  await resize(profiles[3])
  await tap('#storefront .accept')
  await p.waitForSelector('.startGuestBake')
  await snap('counter')
  await check('.startGuestBake',true,44)
  await tap('.startGuestBake')
  await p.waitForSelector('#leaveBench')
  await snap('prep')
  assert(await p.evaluate(()=>$('specialBakeButton').getBoundingClientRect().bottom <= document.querySelector('.benchWay').getBoundingClientRect().top))
  for(const i of [1,1,3,4])await tap('#ingredientButtons button:nth-child('+i+')')
  await check('#specialBakeButton',true,44)
  await tap('#specialBakeButton')
  for(let k=0;k<14&&await p.evaluate(()=>s.kitchenStage<3);k++)await work(p)
  await p.waitForSelector('#heatControl.idealHeat')
  await check('#heatControl',true)
  await tap('#heatControl.idealHeat')
  await p.waitForSelector('#plainFinish')
  await check('#plainFinish',true)
  await tap('#plainFinish')
  await p.waitForSelector('[data-mode="parcel"] .wrapAction')
  await check('.wrapAction',true)
  await handOver(p)
  await check('.receiptHome',true)
  await snap('receipt')
  for(const config of [profiles[1],profiles[13],profiles[15],profiles[3]]){
   await resize(config)
   await check('.receiptHome',true)
  }
  await tap('.receiptHome')
  await check('#storefront nav button')
  assert.equal(await p.evaluate(()=>s.orders),1)
  assert.deepEqual(errors,[])
  console.log('drawer, tab cycle, full order, packing and receipt OK')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
