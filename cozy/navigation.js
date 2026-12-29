// Routing is owned by home. This layer only opens views, never settles an order.
const cozyNav=(()=>{
 const tr=(...a)=>a[li()]
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let drawer,trigger,titleNode,bench,shownReceipt
 const label=()=>tr('전체 메뉴','All menus','Все меню')
 const shop=()=>tr('빵집 홈','Bakery home','В пекарню')
 const back=()=>tr('이전 화면','Back','Назад')
 const swipeHome=()=>tr('밀어서 빵집 홈','Swipe home','Смахнуть домой')
 // A single mirrored mark keeps the arrow and its gilded tail aligned in both DOM trees.
 function arrow(left=false){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('class','navArrow')
  svg.setAttribute('viewBox','0 0 36 18')
  svg.setAttribute('aria-hidden','true')
  svg.setAttribute('focusable','false')
  svg.innerHTML=`<g stroke="none" transform="${left?'translate(36 0) scale(-1 1)':'translate(0 0)'}">
   <path fill="#dc9943" d="M4.5 4.8Q5.1 8.4 8.4 9.1Q5.1 9.9 4.5 13.4Q3.9 9.9.6 9.1Q3.9 8.4 4.5 4.8Z"/>
   <path fill="#ffd995" d="M4.5 6.8 5.4 9 4.5 10.1 3.6 9Z"/>
   <path fill="#a23e50" d="M10 9.3Q10 7.8 12.2 7.8L25.6 7.5 22.2 4.4C20.6 2.8 22.6.5 24.6 1.7L34 7.6Q36.1 9.1 34 10.7L24.6 16.6C22.6 17.8 20.6 15.5 22.2 13.9L25.6 10.9 12.2 10.7Q10 10.6 10 9.3Z"/>
   <path fill="#df6878" d="M10.7 8.9Q11.1 8 12.7 8L27.4 7.8 22.8 3.9C21.8 2.9 23 1.4 24.4 2.3L33.7 8.1Q34.7 8.9 33.6 9.5L24 15.2Q22.6 16 22.6 14.6L27.3 9.8 12.4 9.7Q10.9 9.7 10.7 8.9Z"/>
   <path d="m23.7 3.3 4.5 2.9" stroke="#ffb8ae" stroke-width="1.2" stroke-linecap="round"/>
  </g>`
  return svg
 }
 function button(cls,name,fn){
  const b=node('button',cls,name)
  b.type='button';b.onclick=fn
  return b
 }
 function title(name){
  titleNode.textContent=name
  trigger.ariaLabel=label()
  $('routeHome').ariaLabel=shop()
  if(tab!=='orders'||s.kitchenStage!==5)shownReceipt=null
 }
 // Keep the drawer and its focus intact when a reward changes during play.
 let rewardKey,dailyHint='',weeklyHint='',allHints='',weeklyOnly=false
 function markReward(el,hint){
  const badge=el.querySelector('.rewardDot')
  if(!hint){
   badge?.remove()
   el.removeAttribute('aria-description')
   el.removeAttribute('title')
   return
  }
  if(!badge){
   const dot=node('i','rewardDot')
   dot.setAttribute('aria-hidden','true')
   dot.part.add('rewardDot')
   el.append(dot)
  }
  el.setAttribute('aria-description',hint)
  el.title=hint
 }
 function drawerRewards(){
  const daily=drawer.querySelector('[data-route="daily:0"]')
  if(!daily)return
  markReward(daily.closest('details').querySelector('summary'),allHints)
  markReward(daily,dailyHint)
  markReward(drawer.querySelector('[data-route="daily:1"]'),weeklyHint)
 }
 function rewards({attendance,bonus,season,goals,special}){
  const daily=bonus||goals.length>0,weekly=season||special
  const key=[lang,attendance,daily,weekly].join('|')
  if(key===rewardKey)return
  rewardKey=key
  weeklyOnly=weekly&&!attendance&&!daily
  const check=attendance?tr('출석 보상 수령 가능','Check-in reward ready to claim','Можно забрать награду за вход'):''
  const missions=daily?tr('일일 미션 보상 수령 가능','Daily reward ready to claim','Можно забрать награду за задания дня'):''
  dailyHint=[check,missions].filter(Boolean).join(' · ')
  weeklyHint=weekly?tr('주간 미션 보상 수령 가능','Weekly reward ready to claim','Можно забрать награду за задания недели'):''
  allHints=[dailyHint,weeklyHint].filter(Boolean).join(' · ')
  markReward(storefront.spot('calendar'),allHints)
  markReward(storefront.menu,allHints)
  markReward(trigger,allHints)
  drawerRewards()
 }
 const calendarPage=()=>weeklyOnly&&!menuTour.running()?1:0
 let drawerKey
 function open(){
  if(drawer.open||!home.active)return
  const active=[...$('dock').children].findIndex(b=>b.getAttribute('aria-pressed')==='true')
  const groups=home.categories()
  const key=JSON.stringify([lang,home.guest,regalia.src(s.skin),groups])
  if(drawerKey!==key){
   build(groups)
   drawerKey=key
  }
  const current='[data-route="'+$('pagePick').value+'"]'
  drawer.querySelector('[aria-current]')?.removeAttribute('aria-current')
  drawer.querySelector(current)?.setAttribute('aria-current','page')
  drawer.querySelectorAll('.menuGroup').forEach((item,i)=>{item.open=i===active})
  drawer.showModal()
  drawer.scrollTop=0
  drawer.querySelector('.dismissMenu').focus({preventScroll:true})
  menuTour.prepare(drawer,groups)
  // Native dialog focus & details layout can each reset scroll in WebKit.
  // Scroll only this drawer and leave a guided tour in control of its target.
  if(!menuTour.running())requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(!drawer.open||menuTour.running()||document.activeElement!==drawer.querySelector('.dismissMenu'))return
   const route=drawer.querySelector('[aria-current="page"]')
   if(!route?.getClientRects().length)return
   const inset=parseFloat(getComputedStyle(drawer).paddingBottom)||0
   const overflow=route.getBoundingClientRect().bottom+inset-drawer.getBoundingClientRect().bottom
   if(overflow>0)drawer.scrollTop+=Math.ceil(overflow)
  }))
 }
 function build(groups){
  const head=node('div','menuHead')
  const heading=node('h2','',label())
  heading.id='drawerTitle'
  heading.setAttribute('aria-label',label())
  heading.append(node('small','menuKeys','← → · Home / End'))
  const x=button('dismissMenu','×',()=>drawer.close())
  x.ariaLabel=tr('닫기','Close','Закрыть')
  function openSettings(){
   home.navigate('daily',3)
   if(menuTour.running())return
   const sound=$('sfx')
   sound.focus({preventScroll:true})
   requestAnimationFrame(()=>{
    if(document.activeElement!==sound)return
    const overflow=sound.getBoundingClientRect().bottom+6-$('bottomBar').getBoundingClientRect().top
    if(overflow>0)window.scrollBy({top:Math.ceil(overflow),behavior:'instant'})
   })
  }
  const settings=button('drawerSettings','',()=>{drawer.close();openSettings()})
  settings.title=settings.ariaLabel=tr('설정','Settings','Настройки')
  settings.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"><path d="M19.8 10.1 22.4 10.4 22.4 13.6 19.8 13.9 18.9 16.1 20.5 18.2 18.2 20.5 16.1 18.9 13.9 19.8 13.6 22.4 10.4 22.4 10.1 19.8 7.9 18.9 5.8 20.5 3.5 18.2 5.1 16.1 4.2 13.9 1.6 13.6 1.6 10.4 4.2 10.1 5.1 7.9 3.5 5.8 5.8 3.5 7.9 5.1 10.1 4.2 10.4 1.6 13.6 1.6 13.9 4.2 16.1 5.1 18.2 3.5 20.5 5.8 18.9 7.9Z"/><circle cx="12" cy="12" r="3.5"/></svg>'
  head.append(artImage(regalia.src(s.skin)),heading,settings,x)
  const diary=button('menuDiary',bakeryArrival.diaryLabel(),()=>{
   drawer.close()
   bakeryArrival.openDiary()
  })
  diary.append(node('small','',bakeryArrival.version+'  ›'))
  const body=node('div','menuList')
  const act=fn=>()=>{drawer.close();fn()}
  const group=(name,icon)=>{
   const item=node('details','menuGroup')
   item.name='bakeryRoutes'
   const tag=node('summary','')
   tag.append(artImage(window.v50Files['icons/'+icon]),node('strong','',name))
   const grid=node('div','menuGrid')
   // The compact row behaves like tabs. Keep the active panel on a repeat tap.
   if(CSS.supports('selector(details::details-content)'))tag.addEventListener('click',e=>{
    if(item.open)e.preventDefault()
   })
   item.append(tag,grid)
   item.addEventListener('toggle',()=>{
    if(!item.open||!item.isConnected)return
    for(const other of body.children)if(other!==item)other.open=false
   })
   body.append(item)
   return grid
  }
  groups.forEach(({label,items,icon})=>{
   const grid=group(label,icon)
   for(const row of items){
    const route=row.id+':'+row.n
    const b=button('menuItem',row.label,act(route==='daily:3'?openSettings:()=>home.navigate(row.id,row.n)))
    b.dataset.route=route
    grid.append(b)
   }
  })
  const footer=node('div','menuExtras')
  const account=home.guest?$('trialJoin'):$('accountLink')
  const langSelect=$('language').cloneNode(true)
  langSelect.id='menuLanguage'
  langSelect.value=lang
  langSelect.ariaLabel=tr('언어','Language','Язык')
  langSelect.onchange=act(()=>{
   $('language').value=langSelect.value
   $('language').onchange()
  })
  footer.append(button('menuAccount',account.textContent,act(()=>account.click())),
   button('menuGuide',firstDay.label(),act(()=>{menuTour.pause();firstDay.describe()})),langSelect,
   button('menuAudio',tr('음악과 효과음','Music & sound','Музыка и звуки'),act(bakeryAudio.open)))
  const help=node('div','menuHelp')
  help.append(menuTour.link(),rankTour.link(),diary)
  drawer.replaceChildren(head,body,help,footer)
  drawerRewards()
 }
 function init(){
  drawer=node('dialog','')
  drawer.id='menuDrawer'
  drawer.addEventListener('close',()=>{if(!drawer.open)menuTour.dismiss()})
  drawer.setAttribute('aria-labelledby','drawerTitle')
  drawer.setAttribute('aria-keyshortcuts','Home End ArrowLeft ArrowRight')
  drawer.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||menuTour.running())return
   if(!e.target.matches('summary,.menuItem,.dismissMenu,.drawerSettings'))return
   const tabs=[...drawer.querySelectorAll('.menuGroup summary')]
   const active=tabs.findIndex(t=>t.parentElement.open)
   const index=tabs.indexOf(e.target)
   const i=index<0?Math.max(0,active):index
   const jump={ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}
   if(!Object.hasOwn(jump,e.key))return
   e.preventDefault()
   const target=tabs[jump[e.key]]
   for(const tab of tabs)tab.parentElement.open=tab===target
   target.focus()
  })
  drawer.addEventListener('click',e=>{
   if(e.target===drawer&&e.clientX<drawer.getBoundingClientRect().left)drawer.close()
  })
  document.body.append(drawer)
  $('backDot').replaceChildren(arrow(true))
  $('forwardDot').replaceChildren(arrow())
  const start=button('routeHome','',()=>{$('dock').firstElementChild.click()})
  start.id='routeHome'
  start.append(arrow(true))
  titleNode=node('strong','routeTitle')
  trigger=button('routeMenu','☰',open)
  trigger.setAttribute('aria-haspopup','dialog')
  $('pageBar').append(start,titleNode,trigger)
  bench=node('div','wayStrip benchWay')
  $('saveStatus').after(bench)
 }
 // Keep only a reference to the receipt that is already on screen.
 function receipt(){
  shownReceipt={batch:s.fest.batch,owner:s}
  const parent=$('celebrate').querySelector('.celebrate-card')
  parent.querySelector('.firstDayResult')?.remove()
  if(firstDay.status()==='on')firstDay.receipt(parent)
  else if(firstDay.status()!=='off')menuTour.offer(parent.querySelector('.receiptBody'))
  const main=button('receiptHome',tr('메인 메뉴로 돌아가기','Back to main menu','В главное меню'),toShop)
  $('celebrateClose').after(main)
  const rail=node('div','wayStrip receiptWay')
  parent.append(rail)
  hints(rail,shop(),tr('완성한 빵','My bake','Выпечка'),1,3)
 }
 function toShop(){
  $('celebrate').hidden=true
  shownReceipt=null
  home.navigate('bakery')
 }
 function available(){
  return shownReceipt?.owner===s&&shownReceipt.batch===s.fest.batch&&$('celebrate').classList.contains('breadReceipt')
 }
 function hints(el,left,right,index,count){
  const key=[left,right,index,count].join('|')
  if(el.dataset.key===key)return
  el.dataset.key=key
  const track=node('span','wayDots')
  track.setAttribute('aria-hidden','true')
  for(let i=0;i<count;i++)track.append(node('i',index===i?'here':''))
  const l=node('span','wayLeft',left),r=node('span','wayRight',right)
  l.prepend(arrow(true));r.append(arrow())
  el.replaceChildren(l,track,r)
 }
 function service(scene){
  const rail=node('div','wayStrip serviceWay')
  scene.append(rail)
  hints(rail,back(),swipeHome(),1,2)
 }
 function stage(i,st){
  if(!bench)return
  if(st!==5||i<0)shownReceipt=null
  const done=st===5
  hints(bench,done&&available()?tr('정산표','Receipt','Итоги'):back(),swipeHome(),done?2:1,3)
 }
 function bind(main,route){
  let start=null
  function view(target){
   if(!home.active||window.visualViewport?.scale>1.01||document.querySelector('dialog[open]')||
     !$('lesson').hidden||!$('tutorialModal').hidden)return
   const floor=$('serviceFloor')
   if(floor){
    if(!floor.contains(target)||!counterHall.canReturn())return
    return {panel:floor,route:floor.dataset.mode,go:()=>counterHall.returnFrom()}
   }
   if(!$('celebrate').hidden){
    if(!$('celebrate').contains(target)||!$('celebrate').classList.contains('breadReceipt'))return
    return {panel:$('celebrate').querySelector('.celebrate-card'),route:'receipt',go:dir=>dir<0?toShop():$('celebrateClose').click()}
   }
   if(!main.contains(target))return
   if(document.body.classList.contains('bakingPage')&&$('workshop').classList.contains('hasBatch')){
    const done=s.kitchenStage===5
    // Leave every part of a live recipe to the baking controls.
    if(!done&&!bench.contains(target)&&!target.closest('#benchHead'))return
    return {panel:$('orders'),route:'bench'+s.kitchenStage,go:dir=>{
     if(done&&dir<0&&available()){
      $('celebrate').hidden=false
      $('celebrate').querySelector('.receiptNext')?.focus({preventScroll:true})
     }else toShop()
    }}
   }
   if(target.closest('#workshop'))return
   return route()
  }
  function reset(){
   if(!start)return
   document.removeEventListener('touchmove',move,true)
   if(start.shift){
    const {panel,shift}=start
    panel.style.translate=''
    if(!reduced.matches)panel.animate([{translate:shift+'px 0'},{translate:'0px 0'}],{duration:150})
   }
   start=null
  }
  document.addEventListener('touchstart',e=>{
   reset()
   if(e.touches.length!==1||!e.target.closest||e.target.closest('input,select,textarea,.roomSpot,#roomItems,#contestArena,.lookList,[contenteditable=true]'))return
   const v=view(e.target)
   if(!v)return
   const p=e.touches[0]
   start={...v,x:p.clientX,y:p.clientY,target:e.target}
   document.addEventListener('touchmove',move,{passive:false,capture:true})
  },{passive:true,capture:true})
  document.addEventListener('touchcancel',reset,{passive:true,capture:true})
  function move(e){
   if(!start)return
   if(e.touches.length!==1)return reset()
   const dx=e.touches[0].clientX-start.x,dy=e.touches[0].clientY-start.y
   if(Math.abs(dy)>10&&Math.abs(dx)<=1.8*Math.abs(dy))return reset()
   if(Math.abs(dx)<9||Math.abs(dx)<=1.8*Math.abs(dy))return
   if(e.cancelable)e.preventDefault()
   if(!reduced.matches){
    start.shift=Math.max(-75,Math.min(75,dx*.45))
    start.panel.style.translate=start.shift+'px 0'
   }
  }
  document.addEventListener('touchend',e=>{
   if(!start)return
   document.removeEventListener('touchmove',move,true)
   if(e.touches.length||!e.changedTouches[0])return reset()
   const dx=e.changedTouches[0].clientX-start.x,dy=e.changedTouches[0].clientY-start.y
   if(Math.abs(dx)<54||Math.abs(dx)<=1.8*Math.abs(dy))return reset()
   const now=view(start.target)
   if(!now||now.panel!==start.panel||now.route!==start.route)return reset()
   if(e.cancelable)e.preventDefault()
   start.panel.style.translate=''
   start=null
   now.go(Math.sign(dx))
  },{passive:false,capture:true})
 }
 return {init,title,open,bind,stage,service,receipt,arrow,rewards,calendarPage}
})()
