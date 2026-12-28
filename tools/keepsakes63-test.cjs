// Disposable guests. Set up specific days and orders, then use their real touch targets.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict')
const engine=process.argv.includes('--webkit')?webkit:chromium
const url=process.env.BAKERY_PREVIEW||require('node:url').pathToFileURL(process.cwd()+'/index.html').href
const book='.breakfastStory',photo='#storefront .shopMemory'
async function check(browser){
 const p=await browser.newPage({locale:'ko-KR',viewport:{width:360,height:700},hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'block'})
 const errors=[]
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>errors.push(e.message))
 await p.route(/^https?:/,r=>url.startsWith('https:')&&r.request().url().startsWith(url)?r.continue():r.abort())
 const tap=q=>p.locator(q).first().tap(),press=k=>tap(book+' [data-key="'+k+'"]')
 const load=async()=>{await p.reload();await tap('#resumeBakery');await p.waitForSelector('#storefront .character')}
 const snap=async name=>p.screenshot({path:'output/v63-'+engine.name()+'-'+name+'.png'})
 try{
  await p.goto(url);await require('./first-visit.cjs')(p);await tap('#trial')
  await p.waitForSelector('#storefront .character')
  assert.equal(await p.evaluate(()=>bakeryReleases[0].version),'6.3.1')
  assert(!await p.isVisible(photo))
  await p.evaluate(()=>{
   home.navigate('collect',6)
   const state=s.memories.counter
   state.week.day=state.week.seen=7;state.coachDone=true
   s.orders=20;s.gold=1250
   save();render()
  })
  await load()
  await p.waitForSelector(book+'[open]')
  const files=new Set()
  for(const key of ['a','b']){
   const collect=async()=>{
    const img=p.locator(book+' figure .bg')
    if(!(await img.getAttribute('src')).includes('mornings'))return
    files.add(await img.evaluate(async e=>{await e.decode();return e.getAttribute('src')}))
    await p.waitForSelector(book+' figure.painted')
   }
   await press('start')
   for(let i=1;i<=7;i++){
    await collect()
    if(i!==6)await press(key+i)
    await collect()
    if(i<7)await press('next')
   }
   await snap('ending-'+key)
   await tap(book+' .x')
   await p.waitForSelector(book,{state:'detached'})
   await load()
   await p.waitForSelector(photo+' img')
   assert.equal(await p.getAttribute(photo,'data-memory'),key+':0')
   await p.locator(photo+' img').evaluate(img=>img.decode())
   const src=await p.getAttribute(photo+' img','src')
   assert(files.has(src),'the shop should use the same art as the ending')
   await snap('shop-'+key)
   await tap(photo)
   await p.waitForSelector('.morningPrint')
   assert((await p.locator('.morningPrint img').evaluateAll(imgs=>imgs.map(i=>i.getAttribute('src')))).includes(src))
   assert.equal(await p.locator('.morningPrint').count(),key==='a'?1:2)
   if(key==='a')await tap('#pages .breakfastOpen')
  }
  assert.equal(files.size,8)
  for(const path of files)assert.match(path,/\.webp\?v=2$/,'revised artwork: '+path)
  await tap('.morningPrint button:enabled')
  await load()
  assert.equal(await p.getAttribute(photo,'data-memory'),'a:0')
  assert.deepEqual(await p.evaluate(()=>[s.gold,s.orders]),[1250,20])
  console.log('8 pictures, both endings, pin, reload, unchanged ledger OK')
  await p.evaluate(()=>{
   const w=bakeryDays.week()
   w.day=w.seen=8;w.guests=[];w.visits=0
   s.tasting=tastingMenu.fresh();s.tasting.next=7
   s.orderRecipe=[0,0,0];s.orderQty=[6,6,6];s.orderIds=[120,121,122];s.orderKind=[0,1,2]
   s.memories.tori.rows=[{date:day(),i:0,top:0}]
   s.memories.counter.waiting=[{id:120,friend:8,by:null},{id:121,friend:6,by:null},{id:122,friend:1,by:null}]
   tastingMenu.queue(0);ensureOrders()
   if(counter.key(order(0))!==19||order(0).i!==8||order(0).qty!==2)throw Error('Chestnut '+JSON.stringify(order(0)))
   const b=counter.bond(order(0));b.count=1;b.chat.visits=1
   const out={},o=order(0),ordinary=craftPay(o,true,true,false,out),hot=craftPay(o,true,true,true)
   if(ordinary!==Object.values(out).reduce((a,b)=>a+b,0)||hot/ordinary>2.34||hot/ordinary<2.25)throw Error('craft gap')
   save();render()
  })
  await tap('#storefront .accept')
  await tap('.response')
  const option=p.locator('.response').nth(1),suggestion=await option.innerText()
  await option.tap()
  const changed=await p.evaluate(()=>[order(0).i,s.tasting.menu[0].pair[1],bakerPath.dish(order(0))])
  assert.equal(changed[0],changed[1]);assert.notEqual(changed[0],8)
  assert(suggestion.includes(changed[2]),suggestion)
  assert((await p.innerText('.guestBill')).includes(changed[2]))
  await snap('suggestion')
  await load()
  await tap('#storefront .accept')
  await p.waitForSelector('.startGuestBake')
  assert((await p.innerText('.guestBill')).includes(changed[2]))
  assert.equal(await p.locator('.me').count(),2)
  await tap('.startGuestBake')
  await p.waitForSelector('#leaveBench')
  assert.equal(await p.evaluate(()=>s.kitchenRecipe),changed[0])
  await p.evaluate(()=>{
   const k=s.activeOrder,i=s.kitchenRecipe,now=Date.now()
   s.stock[i]=0;s.orderQty[k]=25;s.kitchenStage=4;s.kitchenQty=4;s.kitchenReadyAt=now
   if(!finishWork(now,festival.target()))throw Error('partial')
   save();render()
  })
  await p.waitForSelector('.partialOrder #repeatBake')
  assert(!await p.isVisible('.pinBake'))
  assert(!await p.isVisible('#celebrate'))
  await p.waitForFunction(()=>[...$('workArt').querySelectorAll('.keptPastry img')].some(i=>i.naturalWidth>0))
  await p.waitForTimeout(400)
  await snap('partial')
  const count=await p.evaluate(()=>s.stock[s.kitchenRecipe])
  assert.equal(await p.innerText('#repeatBake'),'남은 '+(25-count)+'개 이어 굽기')
  await tap('#repeatBake')
  await p.waitForFunction(()=>s.kitchenStage===0)
  assert.deepEqual(await p.evaluate(()=>[s.kitchenOrderId,s.orders,s.stock[s.kitchenRecipe]]),[120,20,count])
  await p.evaluate(()=>{
   const now=Date.now()
   // An unlocked-for-one-ticket recipe must survive an oven reload.
   const copy=JSON.parse(JSON.stringify(s))
   copy.kitchenStage=3;copy.job={start:now-100,end:now+2000,i:s.kitchenRecipe,mode:'special',qty:5}
   const b=normalize(copy)
   if(b.job?.i!==s.kitchenRecipe||b.kitchenRecipe!==s.kitchenRecipe)throw Error('oven restore '+JSON.stringify(b.job))
   s.kitchenStage=4;s.kitchenQty=25-s.stock[s.kitchenRecipe];s.kitchenReadyAt=now
   if(!finishWork(now,festival.target()))throw Error('final')
   save();render()
  })
  await tap('.wrapAction')
  await p.waitForSelector('.packing .paperSeal')
  await snap('drawing')
  await tap('.wrapAction')
  await p.waitForSelector('.receiptNext')
  assert.equal(await p.evaluate(()=>s.orders),21)
  assert.match(await p.innerText('#celebrateText'),/우유 식빵/)
  await snap('paid')
  console.log('Completed bulk sale, personalized packaging and recommendation receipt OK')
  const stats=await p.evaluate(()=>{
   const names=new Set(),stamps=new Set()
   for(let id=0;id<31;id++){
    const o={...order(0),familiar:id,regular:-1,card:-1,state:'WAITING'}
    const b={chat:{visits:1,pages:[],linked:true}}
    for(let n=0;n<2;n++){
     const v=guestStories.script(id,o,b,{trait:'',story:''})
     names.add(v.history.at(-1).text)
     const a={scene:v.scene,picks:[0]}
     b.chat.pages.push(a)
     const mark=guestStories.stamp(id,a)
     if(!mark||mark.firstChild.getTotalLength()<=0)throw Error('stamp '+id)
     stamps.add(mark.getAttribute('aria-label'))
    }
   }
   return [names.size,stamps.size]
  })
  assert.deepEqual(stats,[62,31])
  for(const welcome of [true,false]){
   const rotation=await p.evaluate(welcome=>{
    const old=s,served=[]
    try{
     s=fresh();ensureOrders();if(welcome)tastingMenu.welcome()
     for(let j=0;j<130;j++){
      ensureOrders()
      const k=tastingMenu.front()[0],o=order(k),w=bakeryDays.week()
      const line=served[w.day]??=[]
      line.push(o.i)
      if(s.tasting.menu[k]?.pair&&line.filter(i=>i===o.i).length>2)throw Error('repetition '+line)
      if(o.closed||!acceptOrder(k,o.id))throw Error('accept '+j)
      s.stock[o.i]=o.qty
      if(!deliverOrder(k))throw Error('deliver '+j)
      if(j%4===0)s=normalize(JSON.parse(JSON.stringify(s)))
     }
     return [served.length,new Set(served.slice(5).flat()).size]
    }finally{s=old}
   },welcome)
   assert(rotation[0]>=20&&rotation[1]>=7,JSON.stringify(rotation))
   console.log('62 follow-ups, 31 drawings, 130 deliveries with periodic save restoration',welcome,rotation)
  }
  assert.deepEqual(errors,[])
  console.log('Guest 19, choice, reload, recipe, partial batch, repeat, fever ratio OK')
 }catch(e){console.error(errors.slice(0,2),await p.evaluate(()=>document.body.innerText.slice(0,210)));await snap('issue');throw e}
 finally{await p.close()}
}
;(async()=>{
 const b=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{await check(b)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
