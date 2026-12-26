// Exercise the real home, personal leaderboard and visits with an offline account.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const {chromium,webkit}=require('playwright')
const engine=process.argv.includes('--webkit')?webkit:chromium
const url=process.env.BAKERY_PREVIEW||pathToFileURL(process.cwd()+'/index.html').href
const mock=fs.readFileSync('tools/rank-fixture.mjs','utf8')
async function run(){
 const b=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  for(const [locale,width,height,name,tier] of [
   ['ru',390,844,'Рыжик','Этап пекарни'],['ko',360,780,'로스티','빵집 확장'],['en',320,568,'Rusty','Bakery tier']
  ]){
   const p=await b.newPage({viewport:{width,height},locale,isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(8500)
   await p.route(/^https?:/,r=>{
    const src=r.request().url()
    if(src.startsWith('https://www.gstatic.com/firebasejs/'))
     return r.fulfill({body:mock,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}})
    return src.startsWith(url)?r.continue():r.abort()
   })
   await p.addInitScript(language=>{
    localStorage.setItem('hamster-bakery-language',language)
    localStorage.setItem('hamster-bakery-web-v01-v4-autoauth','1')
    sessionStorage.setItem('hb.tour.fixture','1')
   },locale)
   await p.goto(url)
   await require('./first-visit.cjs')(p)
   await p.waitForFunction(()=>social.user&&social.mine&&home.active)
   const state=()=>p.evaluate(()=>[s.skin,s.crew[s.skin].xp,s.room,s.orders,s.gold])
   const homeText=()=>p.evaluate(()=>{
    const q=k=>$('storefront').shadowRoot.querySelector(k).textContent
    return [q('.profile b'),q('.target b'),q('.target strong')]
   })
   const shot=key=>p.screenshot({path:'output/levels-'+engine.name()+'-'+locale+'-'+key+'.png'})
   await p.evaluate(()=>{
    s.orders=12;s.room=1;s.gold=15655818
    s.unlockedSkins.push(5);s.skin=5;growth.recruit(5);s.crew[5].xp=144
    save();render()
   })
   const initial=await state()
   assert.deepEqual(initial,[5,144,1,12,15655818])
   await shot('home')
   assert.deepEqual(await homeText(),['Lv. 6',name+' Lv.6','144/210 XP'])
   await p.tap('#storefront .target')
   const dialog=p.locator('dialog.parlor[open]')
   assert((await dialog.innerText()).includes(name+' Lv.6'))
   assert.match(await dialog.innerText(),/Lv\.7/)
   assert.match(await dialog.innerText(),/66 XP/)
   await dialog.locator('button.quiet').tap()
   await p.evaluate(async()=>{
    const k='hb.tour.fixture',data=JSON.parse(localStorage.getItem(k))
    data['profiles/'+social.user.uid]={...makePublicProfile('Local'),score:146}
    data['profiles/other']={...makePublicProfile('Other'),tier:15,score:2241}
    data['profiles/legacy']={nick:'Legacy',score:10}
    localStorage.setItem(k,JSON.stringify(data))
    home.navigate('social',1); await socialRank()
   })
   const rows=p.locator('#socialBoard .social-row')
   const self=rows.filter({hasText:'Local'}),other=rows.filter({hasText:'Other'})
   await self.scrollIntoViewIfNeeded()
   const own=await self.innerText(),their=await other.innerText()
   assert(own.includes(tier+' 1/15')&&own.includes(name+' Lv.6')&&own.includes('146'),own)
   assert(their.includes(tier+' 15/15')&&!their.includes('Lv.'),their)
   assert(!own.includes('Lv.1'))
   const legacy=await rows.filter({hasText:'Legacy'}).innerText()
   assert(!legacy.includes(tier)&&!legacy.includes('Lv.'))
   assert(await p.evaluate(()=>!Object.hasOwn(makePublicProfile('Local'),'crew')&&makePublicProfile('Local').tier===1))
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await shot('rank')
   await self.locator('button').tap()
   await p.waitForSelector('#socialVisit:not([hidden])')
   assert((await p.innerText('#socialVisit')).includes(tier+' 1/15'))
   await p.tap('#socialCloseVisit')
   assert.deepEqual(await state(),initial)
   await p.evaluate(()=>{home.navigate('bakery');s.crew[5].xp=209;render()})
   assert.deepEqual(await homeText(),['Lv. 6',name+' Lv.6','209/210 XP'])
   await p.evaluate(()=>{growth.award(5,0,false);save();render()})
   assert.deepEqual(await homeText(),['Lv. 7',name+' Lv.7','210/300 XP'])
   await p.evaluate(()=>home.navigate('social',1))
   assert((await self.innerText()).includes(name+' Lv.7'))
   await p.reload()
   await require('./first-visit.cjs')(p)
   await p.waitForFunction(()=>home.active&&social.mine)
   assert.deepEqual(await homeText(),['Lv. 7',name+' Lv.7','210/300 XP'])
   await p.evaluate(()=>{s.skin=0;render()})
   assert.equal((await homeText())[0],'Lv. 1')
   await p.evaluate(()=>home.navigate('social',1))
   assert(!(await self.innerText()).includes(name))
   assert((await self.innerText()).includes('Lv.1'))
   await p.evaluate(()=>{home.navigate('bakery');s.skin=5;s.crew[5].xp=550;render()})
   assert.equal((await homeText())[0],'Lv. 10')
   assert(!((await homeText())[1].includes('Lv.11')))
   assert.deepEqual(errors,[])
   console.log(engine.name(),locale,width,'144/209/210/550 XP, tier 1/15 & 15/15, visit, reload OK')
   await p.close()
  }
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
