// Run against local files or the isolated review server. No remote accounts.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const url=process.env.BAKERY_PREVIEW||require('node:url').pathToFileURL(process.cwd()+'/index.html').href
const wk=process.argv.includes('--webkit')
const {stroke}=require('./gesture-test.cjs')
;(async()=>{
 const b=await (wk?webkit:chromium).launch(wk?{}:{channel:'chrome'})
 try{
  const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:wk?360:390,height:wk?740:844},locale:wk?'en-US':'ko-KR'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route(/^https?:/,r=>r.request().url().startsWith(url)?r.continue():r.abort())
  p.setDefaultTimeout(10000)
  fs.mkdirSync('output',{recursive:true})
  const snap=async id=>{
   await p.waitForTimeout(180)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' width')
   await p.screenshot({path:'output/cake-'+(wk?'wk-':'')+id+'.png'})
  }
  const tap=sel=>p.locator(sel).first().tap()
  const dot=async(x,y)=>{
   const a=await p.locator('#workArt').boundingBox()
   await p.touchscreen.tap(a.x+x*a.width/360,a.y+y*a.height/360)
  }
  await p.goto(url);await require('./tools/first-visit.cjs')(p);await tap('#trial')
  const sample=await p.evaluate(()=>{
   s=fresh();s.ovenLevel=10;s.tasting.next=7
   const counts=[]
   for(let slot=0;slot<3;slot++){
    s.orderRecipe.fill(0)
    let cakes=0
    for(let n=0;n<2500;n++){
     s.orderIds[slot]=3*n+slot;newOrder(slot)
     if(order(slot).i===9)cakes++
    }
    counts.push(cakes)
   }
   s.orderRecipe.fill(0)
   s.orderIds=[19,44,21];for(let k=0;k<3;k++)newOrder(k)
   if(order(0).i!==9||order(1).i===9)throw Error('simultaneous cakes')
   const o=order(0),other={...o,i:8}
   if(bakerPath.quote(o)!==bakerPath.quote(other)||craftPay(o)!==3*craftPay(other))throw Error('craft pay')
   if(acceptOrder(0,19)){
    s.stock[9]=o.qty
    const expected=bakerPath.quote(order(0))
    if(!deliverOrder(0)||s.gold!==expected||deliverOrder(0))throw Error('stock')
   }else throw Error('accept')
   s=fresh();s.ovenLevel=10;s.tasting.next=7;s.orderIds=[20,21,19]
   for(let k=0;k<3;k++)newOrder(k)
   if(tastingMenu.front()[0]!==2)throw Error('third slot hidden')
   s.memories.book[9]={i:9,card:-1,date:day(),times:3,marks:[],top:-1}
   home.navigate('bakery');render.prev='';render()
   return counts
  })
  assert.deepEqual(sample,[100,100,100])
  await p.locator('#storefront .counterBread img').first().evaluate(el=>el.decode())
  await snap('order')
  assert.match(await p.locator('#storefront .accept').first().innerText(),/×3/)
  await require('./gesture-test.cjs').guestBake(p)
  assert(await p.evaluate(()=>s.kitchenRecipe===9&&$('toriChoice').hidden))
  for(let k=0;k<12&&await p.locator('#ingredientButtons .wanted').count();k++)await tap('#ingredientButtons .wanted')
  await tap('#specialBakeButton')
  await snap('mix')
  for(let j=0;j<4;j++)await stroke(p,110,170,250,170)
  await snap('pan')
  for(const a of [[232,146],[142,172],[185,107]])await dot(...a)
  assert(await p.evaluate(()=>!s.fest.batch.marks.length&&s.kitchenHits===shapeGoal()))
  await tap('#specialBakeButton')
  await p.waitForFunction(()=>$('heatControl').classList.contains('idealHeat'))
  await tap('#heatControl');await snap('oven')
  await p.waitForSelector('#workArt[data-cake=cool]')
  assert(await p.evaluate(()=>!finishWork(Date.now(),'plain')&&!finishWork(Date.now(),1)))
  await snap('cool')
  await p.waitForSelector('#workArt[data-cake=cream]')
  assert(await p.isVisible('#kitchenStatus'))
  await stroke(p,100,105,260,105)
  await snap('cream')
  await p.reload();await tap('#resumeBakery');await require('./gesture-test.cjs').guestBake(p)
  assert(await p.evaluate(()=>s.fest.batch.cream===1&&!finishWork(Date.now(),2)))
  await stroke(p,250,155,100,155)
  await snap('spread')
  await stroke(p,100,190,250,190)
  await dot(138,122);await dot(138,122)
  assert(await p.evaluate(()=>s.fest.batch.marks.length===1&&!finishWork(Date.now(),0)))
  await dot(222,122);await snap('berries')
  await p.reload();await tap('#resumeBakery');await require('./gesture-test.cjs').guestBake(p)
  assert(await p.evaluate(()=>s.fest.batch.marks.length===2))
  await dot(180,188)
  const [pick,expected]=await p.evaluate(()=>{
   const o=order(s.activeOrder)
   if(!s.kitchenReadyAt||Date.now()-s.kitchenReadyAt>1500||s.fest.heat!==2)throw Error('fresh window')
   return [festival.target(),s.gold+bakerPath.quote(o,true,true,false,bakerPath.tipGold(o),true)]
  })
  await snap('design')
  await tap('#finishChoices button:nth-child('+(pick+1)+')')
  await require('./gesture-test.cjs').handOver(p);await p.waitForSelector('.receiptNext')
  assert.deepEqual(await p.evaluate(()=>[s.gold,s.orders,s.fest.batch.onTime,finishWork(Date.now(),1)]),[expected,1,true,false])
  const ledger=await p.locator('.receiptSplit span').evaluateAll(rows=>Object.fromEntries(rows.map(row=>[
   row.querySelector('small').textContent,Number(row.querySelector('b').textContent.replace(/\D/g,''))
  ])))
  for(const label of wk?['VIP tip','Rare cake','Perfect bake']:['VIP 팁','레어 케이크','완벽 제빵'])assert(ledger[label]>0,label)
  const total=Number((await p.innerText('.payLine strong')).replace(/\D/g,''))
  assert.equal(Object.values(ledger).reduce((sum,value)=>sum+value,0),total)
  await snap('pay')
  assert.deepEqual(errors,[])
  console.log(wk?'WebKit':'Chrome',sample,'per 2500, VIP cake, reload during cream and decoration, duplicate guards, payout',expected)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
