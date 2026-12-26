// Isolated shop days. The comparison uses both identity and the actual guest art.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const engine=process.argv.includes('--webkit')?webkit:chromium
const url=process.env.BAKE_PREVIEW||require('node:url').pathToFileURL(process.cwd()+'/index.html').href
async function run(){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  const errors=[]
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'ko-KR',reducedMotion:'reduce',serviceWorkers:'block'})
  p.setDefaultTimeout(11000)
  p.on('pageerror',e=>errors.push(e.message))
  await p.route(/^https?:/,r=>r.request().url().startsWith(url)?r.continue():r.abort())
  await p.goto(url);await require('./first-visit.cjs')(p)
  const tap=q=>p.locator(q).first().tap()
  await tap('#trial')
  const open=async()=>{
   await tap('#storefront .accept')
   await p.waitForSelector('.startGuestBake')
   return p.locator('.guestBadge b').innerText()
  }
  assert.equal(await open(),'토리')
  await tap('.hallBack')
  assert.equal(await open(),'토리')
  assert.deepEqual(await p.evaluate(()=>bakeryDays.week().guests),[])
  await tap('.hallChoices .turnAway');await tap('.confirmDecline')
  await p.waitForSelector('.startGuestBake')
  assert.notEqual(await p.locator('.guestBadge b').innerText(),'토리')
  await p.reload();await tap('#resumeBakery')
  assert.deepEqual(await p.evaluate(()=>bakeryDays.week().guests),[0])
  assert.notEqual(await open(),'토리')
  await tap('.hallBack')
  const results=await p.evaluate(()=>{
   const orig=s,random=Math.random
   const check=(ok,label)=>{if(!ok)throw Error(label)}
   const start=()=>{
    s=fresh();s.tasting.next=7;s.tasting.seasonDay=day();ensureOrders()
    s.memories.counter.week.max=3
   }
   const serve=k=>{
    const o=order(k)
    if(!acceptOrder(k,o.id))throw Error('could not accept')
    s.stock[o.i]=o.qty
    check(deliverOrder(k)&&!deliverOrder(k),'payment guard')
   }
   const force=(k,id)=>{
    const wait=s.memories.counter.waiting,ticket=s.orderIds[k]
    s.tasting.cards[k]=-1;s.tasting.regulars[k]=-1
    wait[k]=id>=27?{id:ticket,neighbor:id}:id>=11?{id:ticket,friend:id-11,by:null}:{id:ticket,regular:id}
   }
   try{
    let seed=1327
    Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
    for(let id=0;id<counter.total;id++){
     start();force(0,id)
     const first=order(0),art=counter.portrait(first,false)
     check(counter.key(first)===id,'identity '+id)
     serve(0)
     force(0,(id+1)%counter.total);serve(0)
     force(0,id)
     const before=order(0)
     check(counter.key(before)!==id&&counter.portrait(before,false)!==art,'repeat '+id)
     const price=orderBase(before.i,before.qty,before.type)
     check(before.reward===price,'daily swap changed price')
     check(acceptOrder(0,before.id,Date.now(),true),'timed')
     const due=s.orderDue[0]
     s=normalize(JSON.parse(JSON.stringify(s)))
     check(s.orderDue[0]===due&&counter.key(order(0))===counter.key(before),'resume '+id)
     s.stock[before.i]=before.qty
     check(deliverOrder(0),'replacement delivery')
     check(bakeryDays.week().day===2&&!bakeryDays.week().guests.length,'rollover')
     force(0,id)
     check(counter.key(order(0))===id,'next day '+id)
    }
    start();force(0,27)
    check(acceptOrder(0,order(0).id,Date.now(),true),'expiry setup')
    ensureOrders(s.orderDue[0]+1);ensureOrders()
    force(0,27)
    check(counter.key(order(0))!==27&&bakeryDays.week().visits===1&&s.orders===0,'expired repeat')
    start();force(0,12);serve(0)
    s.memories.counter.pending={friend:1,by:3}
    s.orderRecipe[0]=0;s.orderKind[0]=1;counter.arrive(0,true)
    check(s.memories.counter.pending?.friend===1&&counter.key(order(0))!==12,'invitation should wait')
    const old=JSON.parse(JSON.stringify(s))
    delete old.memories.counter.week.guests
    s=normalize(old);force(0,12)
    check(counter.key(order(0))!==12,'previous build migration')
    start();s.memories.counter.people.forEach((b,id)=>{if(id!==0)b.declines=3})
    force(0,0);serve(0)
    check(bakeryDays.week().day===2&&!order(0).closed,'exhausted pool stranded')
    let count=0,days=0
    for(let n=0;n<12;n++){
     s=fresh();ensureOrders();tastingMenu.welcome()
     const a=s.memories.counter
     a.rep=100;a.week.max=7
     a.people.forEach(b=>{b.chat.talk=100;b.heart=90})
     for(let d=1;d<=15;d++){
      const ids=new Set(),faces=new Set()
      for(let i=0;i<7;i++){
       ensureOrders()
       const k=tastingMenu.front()[0],o=order(k),id=counter.key(o),pic=counter.portrait(o,false)
       check(!o.closed&&!ids.has(id)&&!faces.has(pic),'duplicate at '+[n,d,i,id,pic])
       ids.add(id);faces.add(pic);count++
       if(i===1&&d%4===0){check(counter.decline(k,o.id),'decline');counter.medal(3)}
       else serve(k)
       if(i===2)s=normalize(JSON.parse(JSON.stringify(s)))
       check(bakeryDays.week().day===d+Number(i===6),'unexpected day')
      }
      days++
     }
    }
    return {identities:counter.total,count,days}
   }finally{Math.random=random;s=orig}
  })
  assert.deepEqual(results,{identities:31,count:1260,days:180})
  assert.deepEqual(errors,[])
  console.log(engine.name(),results,'unique guests and portraits, decline, expiry, pending intro, reload, migration, next day OK')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
