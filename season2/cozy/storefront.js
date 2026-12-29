// The same stylesheet and artwork as concept A, isolated from the legacy tool panels.
const storefront=(()=>{
 let root,last=''
 const tr=(...values)=>values[li()]
 const find=q=>root.querySelector(q)
 const picture=key=>'<img loading="lazy" alt="" src="'+window.v50Files[key]+'">'
 const update=(el,value)=>{if(el.textContent!==value)el.textContent=value}
 let payoutTimer
 function payout(paid){
   if(!root)return
   const label='+'+fmt(paid)+' G'
   const targets=[find('.payout'),$('batchReward')]
   clearTimeout(payoutTimer)
   for(const el of targets){
     update(el,label)
     if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
       el.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none',offset:.12},
         {opacity:1,transform:'translateY(-5px)',offset:.72},{opacity:0,transform:'translateY(-17px)'}],
         {duration:1200,easing:'ease-out',fill:'none'})
   }
   payoutTimer=setTimeout(()=>targets.forEach(el=>update(el,'')),1200)
 }
 // Only one sheet is mounted. Commands use the same guarded actions as the
 // original oven and stock controls. Opening a station never spends anything.
 let sheet,sheetOwner,sheetKey
 const spots={
  calendar:['달력','Calendar','Календарь'],trophy:['대회','Cups','Турниры'],
  oven:['오븐','Oven','Печь'],shelf:['진열대','Bread case','Витрина'],
  pet:['쓰다듬기','Pet','Погладить']
 }
 function stationTitle(id){return tr(...spots[id])}
 function spot(id){return find(id==='pet'?'.character':'.spot-'+id)}
 function button(cls,text,fn){
  const b=node('button',cls,text)
  b.type='button'
  b.onclick=()=>{if(sheet?.open&&s===sheetOwner&&b.isConnected)fn()}
  return b
 }
 function closeStation(){
  if(sheet?.open)sheet.close()
 }
 function openStation(id){
  if(!home.active||document.querySelector('dialog[open]')||!$('celebrate').hidden||$('serviceFloor'))return
  if(id==='calendar')return home.navigate('daily',cozyNav.calendarPage())
  if(id==='trophy')return home.navigate('contest')
  if(!sheet){
   sheet=node('dialog','shopSheet')
   sheet.id='shopSheet'
   sheet.setAttribute('aria-labelledby','stationTitle')
   document.body.append(sheet)
   sheet.onclick=e=>{if(e.target===sheet)closeStation()}
   sheet.onclose=()=>{if(!sheet.open){sheetOwner=null;sheet.replaceChildren();coach.refresh()}}
  }
  sheetOwner=s;sheetKey=''
  sheet.dataset.station=id
  const wrap=node('div','shopCard')
  const head=node('div','stationHead')
  const title=node('h2','',stationTitle(id));title.id='stationTitle'
  const close=button('stationClose','×',closeStation)
  close.ariaLabel=tr('닫기','Close','Закрыть')
  const icon=artImage(spot(id).querySelector('img').src)
  head.append(icon,title,close)
  wrap.append(head,node('div','stationBody'))
  sheet.replaceChildren(wrap)
  sheet.showModal()
  paintStation()
  menuTour.touched(id)
  if(menuTour.running())close.classList.add('tourMark')
  coach.refresh()
 }
 function paintStation(){
  if(!sheet?.open)return
  if(sheetOwner!==s||!document.body.classList.contains('shopFront'))return closeStation()
  const oven=sheet.dataset.station==='oven'
  const busy=s.kitchenRecipe>=0&&s.kitchenStage<5
  const rest=s.restUntil>Date.now()
  const key=JSON.stringify(oven?[lang,s.selected,s.ovenLevel,$('upgrade').disabled,busy,!!s.job,rest,Math.floor(s.energy),$('signatureQuick').hidden,$('signatureQuick').disabled,!!s.fest.batch.parcel,$('nextFriend').textContent,s.journal.returnAt]:[lang,s.stock,growth.sale(),s.memories.display])
  if(key===sheetKey)return
  sheetKey=key
  const body=sheet.querySelector('.stationBody')
  const focus=body.contains(document.activeElement)?document.activeElement.classList[0]:''
  const action=(cls,label,run,off=false)=>{
   const b=button(cls,label,run);b.disabled=off
   body.append(b)
   return b
  }
  const leave=fn=>()=>{closeStation();fn()}
  const row=(i,label,value)=>{
   const item=node('div','stationLine')
   const photo=node('img','')
   photo.alt=''
   previewArt.compact(photo,'breads/'+i,'62px')
   item.append(photo,node('span','',label),node('b','',value))
   return item
  }
  body.replaceChildren()
  if(oven){
   const bread=name(RECIPES[s.selected])
   body.append(row(s.selected,bread,'Lv. '+s.ovenLevel))
   const ready=busy||s.job?.mode==='special'
   action('stationUpgrade buy',s.ovenLevel>=100?tr('최고 레벨','Max level','Макс. уровень'):
    tr('오븐 업그레이드','Upgrade oven','Улучшить печь')+' · '+fmt(ovenCost())+' G',()=>{
     $('upgrade').click();paintStation()
    },$('upgrade').disabled)
   if(s.ovenLevel<100)body.append(node('small','stationBenefit',upgradePreview(true)))
   const pair=node('div','stationPair')
   pair.append(action('stationQuick',tr('간편 굽기','Quick bake','Быстро'),leave(()=>act(()=>startBake())),!!s.job||rest||busy),
    action('stationFree',ready?tr('이어서 만들기','Resume','Продолжить'):tr('직접 만들기','Bake by hand','Вручную'),leave(()=>{
     if(s.fest.batch.parcel)counterHall.enter()
     else if(ready)home.navigate('orders',1)
     else $('freeBake').click()
    }),!!s.job&&!ready))
   body.append(pair)
   const energy=tr('체력','Energy','Силы')+' '+Math.floor(s.energy)+'/100'
   action('stationRest',energy+' · '+(rest?t('resting'):tr('쉬기','Rest','Отдых')),()=>$('rest').click(),!!s.job||rest||s.energy>=99.99)
   const links=node('div','stationPair')
   links.append(action('stationRecipes',tr('빵 고르기','Recipes','Рецепты'),leave(()=>home.navigate('bakery',2))),
    action('stationCrew',tr('직원과 오븐','Staff & oven','Команда и печь'),leave(()=>home.navigate('bakery',1))))
   body.append(links)
   if(!$('nextFriend').hidden)action('stationFriend',$('nextFriend').textContent,leave(()=>$('nextFriend').click()))
   if(s.journal.returnAt)action('stationGift',$('openDaily').textContent,leave(()=>$('openDaily').click()))
   if(!$('signatureQuick').hidden)action('stationSpecial',$('signatureQuick').textContent,leave(()=>$('signatureQuick').click()),$('signatureQuick').disabled||busy)
  }else{
   const list=node('div','stockRows')
   s.stock.forEach((qty,i)=>{
    if(qty)list.append(row(i,name(RECIPES[i]),'× '+fmt(qty)))
   })
   if(!total())list.append(node('p','emptyShelf',tr('첫 빵을 구워 진열대를 채워 봐요.','Bake a batch to fill the case.','Испеките хлеб для витрины.')))
   body.append(list)
   action('stationSell buy',tr('빵 전부 팔기','Sell all','Продать всё')+' · +'+fmt(growth.sale())+' G',()=>{
    if(!total())return
    $('sell').click()
    paintStation()
   },!total())
   action('stationOven',tr('오븐에서 굽기','Use the oven','К печи'),()=>{closeStation();openStation('oven')})
   if(s.memories.book[s.memories.display])action('stationAlbum',tr('진열한 빵 보기','Featured bake','Моя выпечка'),leave(()=>home.navigate('collect',6)))
  }
  if(focus)body.querySelector('.'+focus+':not(:disabled)')?.focus({preventScroll:true})
 }
 function init(){
   const host=node('div','')
   host.id='storefront'
   document.querySelector('main').prepend(host)
   root=host.attachShadow({mode:'open'})
   // WebKit can retain the old dvh in a hidden shadow tree after Safari resizes.
   // Stay out of the way while the player is pinching to zoom.
   function fit(){
    const viewport=window.visualViewport
    if(viewport&&Math.abs(viewport.scale-1)>.01)return
    const height=Math.floor(viewport?.height||innerHeight)
    const style=document.documentElement.style
    if(height>0&&style.getPropertyValue('--visible-height')!==height+'px')style.setProperty('--visible-height',height+'px')
   }
   fit()
   window.addEventListener('resize',fit)
   window.visualViewport?.addEventListener('resize',fit)
   window.addEventListener('pageshow',fit)
   root.innerHTML=`
    <link rel="stylesheet" href="./cozy/bakery.css?v=101">
    <link rel="stylesheet" href="./cozy/orders.css?v=101">
    <link rel="stylesheet" href="./counter.css?v=98">
    <style>
      .blink,.smile{display:none}
      .blinking .blink,.nuzzle .smile{display:block}
      .blinking .hero:not(.blink),.nuzzle .hero:not(.smile){visibility:hidden}
      .character{touch-action:pan-y pinch-zoom;-webkit-touch-callout:none}
      .character img{pointer-events:none}
      @media(prefers-reduced-motion:no-preference){
        .hero{transform-origin:center bottom;animation:inhale 4.8s ease-in-out infinite}
        @keyframes inhale{50%{transform:scale(1.006,1.018)}}
      }
      @media(prefers-reduced-motion:no-preference){
       [data-mood=wave] .hero{animation:hello 1.7s ease both}
       [data-mood=sniff] .hero{animation:sniff 1.8s ease both}
       [data-mood=doze] .hero{animation:doze 1.85s ease both}
       [data-mood=peek] .hero{animation:peek 1.65s ease both}
       @keyframes hello{25%,65%{transform:translateY(-4%) rotate(-4deg)}45%{transform:rotate(3deg)}}
       @keyframes sniff{32%,66%{transform:translate(5%,1%) rotate(6deg)}48%,78%{transform:translate(4%,-1%) rotate(4deg)}}
       @keyframes doze{35%,78%{transform:scale(1.025,.945) rotate(-4deg)}}
       @keyframes peek{35%,68%{transform:translateX(-4%) rotate(-6deg)}}
      }
      #bakery .heading{justify-content:space-between;gap:2cqw;min-height:32px;text-align:left;font-size:clamp(14px,4.15cqw,21px)}
      #bakery .heading:before,#bakery .heading:after{display:none}
      .heading>span{flex-shrink:0}
      .target{display:flex;align-items:center;gap:.32em;background:#fffaf0;color:#66442f;border:1px solid #deb89a;
        border-radius:18px;padding:1px .62em 1px .25em;font-size:clamp(11px,3.15cqw,16px);min-width:0}
      .target img{width:26px;height:26px;object-fit:contain}
      .target b{overflow-wrap:anywhere;text-align:center;line-height:1.07}
      .target strong{color:#a63c51;white-space:nowrap}
      #bakery nav{grid-template-columns:repeat(4,minmax(0,1fr))}
      #bakery .accept,#bakery .menu,#bakery .profile,#bakery .name,#bakery .gold,#bakery nav button{min-height:44px}
      .flavored{position:absolute;inset:0}
      .dish .flavored img+img{width:42%;height:48%;inset:auto 7% 0 auto}
      :host{font-family:var(--game-font);line-height:normal;text-align:left}
      :host #bakery[data-theme]{width:min(100%,max(360px,50dvh),590px);max-height:1280px;height:calc(var(--visible-height,100vh) - var(--safe-t) - var(--safe-b) - var(--tour-height,0px));
       grid-template-rows:max(54px,8.8%) minmax(0,1fr) clamp(120px,17%,168px) 22px max(64px,9.8%)}
      @media(max-width:480px){
       :host #bakery[data-theme]{width:100%;border:0}
       #bakery .heading{position:relative}
       #bakery .heading:after{content:'';display:block;position:absolute;inset:-6px 0;background:none;width:100%;height:auto}
      }
      .heading{width:100%;font-weight:820;font-size:clamp(17px,min(5.4cqw,2.8cqh),31px);letter-spacing:-.035em}
      .purse.gold{flex:1;min-width:0;margin:0 1.5cqw 0 3cqw;font-variant-numeric:tabular-nums}
      #bakery .purse.gold{container-type:inline-size;grid-template-columns:minmax(0,1fr)}
      #bakery .gold span{white-space:nowrap;font-size:min(18px,calc(164cqw / var(--digits)));letter-spacing:-.035em}
      #bakery header{padding-inline:2cqw}
      #bakery header .compact{margin:0 1.5cqw 0 3cqw;padding:0 1.6cqw 0 8.5cqw}
      #bakery .gold img{width:clamp(32px,9.4vw,48px);left:-5px}
      #bakery .gold.compact img{width:clamp(29px,8.5vw,44px)}
      #bakery .frontRail{display:flex;align-items:center;justify-content:center;gap:0;font-size:16px;line-height:1;color:#a96058;background:var(--nav);position:relative;z-index:2}
      .frontRail button{display:grid;place-items:center;min-height:24px;width:44px;touch-action:manipulation}
      .frontRail button.railDot{width:24px}
      .frontRail .railDot:nth-child(3){margin-right:6px}
      .frontRail button:active{transform:scale(.91)}
      .frontRail .navArrow{width:34px;height:17px;pointer-events:none}
      .frontRail i{width:7px;height:7px;border-radius:50%;border:1px solid #b68770}
      .frontRail [aria-current=page] i{background:#bc4760;border-color:#bc4760;box-shadow:0 0 0 2px #f9d2d0}
      @media(max-height:640px){:host #bakery[data-theme]{min-height:0;grid-template-rows:54px minmax(0,1fr) 118px 20px 58px}}
      #bakery header .menu{width:44px;min-width:44px;margin-left:6px}
      #bakery header .menu:before{inset:0}
      #bakery header .audioMenu{flex:none}
      #bakery header .profile{min-width:44px}
      .summary strong{overflow-wrap:anywhere}
      .summary span{white-space:nowrap}
      :lang(ko) .guest p{max-width:18cqw}
      .character .speech{max-width:98%}
      .hero{pointer-events:none}
      .displayBake{position:absolute;bottom:5%;right:1%;width:27%;aspect-ratio:1;min-height:44px;z-index:3;cursor:pointer}
      .displayBake:not([hidden]),.displayBake .keptPastry{display:block}
      .displayBake .keptPastry{position:absolute;inset:0}
      .displayBake img{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:100%;aspect-ratio:1;
       object-fit:contain;pointer-events:none;filter:drop-shadow(0 3px 2px #632c1380)}
      .displayBake:before{content:'';position:absolute;inset:64% -2% 1%;border-radius:50%;background:radial-gradient(#ecddbd 50%,#fff3d7 58%,#c78443 61%,#ffeac1 67%,#8c541e 69%);box-shadow:0 4px 4px #52190080}
      .displayBake .keptMark{filter:drop-shadow(0 1px 1px #7139174d)}
      .payout{position:absolute;z-index:5;bottom:24%;left:50%;translate:-50% 0;pointer-events:none;
       padding:.24em .8em;border:2px solid #eab35c;border-radius:2em;background:linear-gradient(#fffef5,#ffedb7);
       color:#874008;font-size:clamp(18px,5.6cqw,28px);font-weight:850;white-space:nowrap;
       text-shadow:0 1px white;box-shadow:0 3px 8px #66300955}
      .payout:empty{display:none}
      @container(min-width:481px) and (min-height:950px){
       .guest b,.summary{font-size:3.48cqw}.guest p{font-size:3.15cqw}
       .accept{height:5.35cqh;font-size:3.83cqw}.name,.speech{font-size:3.95cqw}
       nav button{font-size:3.28cqw}.purse{font-size:4.1cqw}.profile b{font-size:2.8cqw}
      }
      /* The host already reserves the hardware insets. Never let the old
         artwork minimum push the nav off a short or resized phone. */
      :host #bakery[data-theme]{min-height:0;padding:0}
      @container (max-height:430px){
       #bakery .scene .name{bottom:2px;min-height:44px;left:50%;translate:-50% 0;padding:0 9px;font-size:12px}
       #bakery .scene .speech{top:5px;padding:.35em .7em}
      }
      @media (orientation:landscape) and (max-height:500px) and (min-width:400px){
       :host #bakery[data-theme]{
        width:min(100%,680px);grid-template-columns:48% minmax(0,1fr);
        grid-template-rows:52px minmax(145px,1fr) 19px 52px;min-height:268px
       }
       #bakery :is(header,nav,.frontRail){grid-column:1/-1}
       #bakery header .profile{width:46px;height:46px}
       #bakery .welcomeHeading .heading small{font-size:11px}
       #bakery .orders{justify-content:center;gap:6px;padding:5px 8px}
       #bakery .welcomeHeading{flex-direction:column;gap:1px}
       #bakery .welcomeHeading .heading,#bakery .welcomeHeading .target{max-width:100%;font-size:13px}
       #bakery .welcomeHeading .heading{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center}
       #bakery .welcomeHeading .target{padding:0 9px;font-size:12px}
       #bakery .tickets{flex:0 1 74px;min-height:49px}
       #bakery .tickets .welcomeStrip{grid-template-columns:17% 1fr 17%;border-radius:15px}
       #bakery .welcomeStrip .guestName strong{font-size:15px}
       #bakery .welcomeStrip .guestName b{font-size:11px}
       #bakery nav button{flex-direction:row;gap:7px;font-size:13px}
       #bakery nav img{height:29px}
      }
      @media (orientation:landscape) and (max-height:350px) and (min-width:400px){
       :host #bakery[data-theme]{grid-template-rows:47px minmax(96px,1fr) 18px 46px;min-height:207px}
       #bakery .orders{gap:2px;padding:2px 5px 6px}
       #bakery .welcomeHeading{flex-direction:row}
       #bakery .welcomeHeading .heading,#bakery .welcomeHeading .target{max-width:50%;font-size:12px}
       #bakery .welcomeHeading .target{padding-inline:3px;flex-wrap:wrap;justify-content:center}
       #bakery .welcomeHeading .target img{display:none}
       #bakery .tickets{flex-basis:62px}
       #bakery .welcomeHeading .target,#bakery .welcomeHeading .heading{line-height:1.1}
       #bakery .welcomeStrip .guestName strong{font-size:13px}
       #bakery .welcomeStrip .guestName b{line-height:1.1}
       #bakery nav button{gap:2px;font-size:12px}
      }
      /* Keep the face and speech clear. The lower pair sit on the counter. */
      #bakery .scene{container-type:size}
      #bakery .shopMemory{position:absolute;z-index:4;top:46%;left:2.5%;transform:translateY(-50%) rotate(-5deg);padding:3px 3px 7px;width:clamp(56px,min(23cqw,26cqh),118px);min-height:44px;border:2px solid #ad6c3a;border-radius:4px;background:#fff5df;box-shadow:0 3px 6px #542b2199;cursor:pointer}
      .shopMemory img{display:block;width:100%;aspect-ratio:3/2}
      .shopMemory:before{content:'';position:absolute;height:9px;width:36%;top:-6px;left:32%;background:#f3c67fe6;transform:rotate(4deg)}
      .shopMemory[hidden]{display:none}
      #bakery .spot{position:absolute;display:flex;justify-content:center;align-items:flex-end;
       z-index:4;width:max-content;min-width:max(44px,var(--spot-size));min-height:44px;border-radius:14px;touch-action:pan-y pinch-zoom;
       padding:0;background:none;border:0;box-shadow:none;overflow:visible}
      .spot img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 3px 2px #4e240e80);pointer-events:none}
      #bakery .spot:active{scale:.94}
      #bakery .spot span{position:relative;bottom:-5px;white-space:nowrap;
       padding:2px 7px;border:1px solid #e1b477;border-radius:13px;color:#733922;background:#fff3dbeF;
       font-size:clamp(11px,3.15cqw,15px);font-weight:790;line-height:1.22;box-shadow:0 2px 3px #66301340}
      .spot-calendar,.spot-trophy{top:10%;--spot-size:min(16cqw,16cqh);height:min(17cqw,16cqh)}
      .spot-calendar{left:2.5%;--reward-inset:max(0px,50% - max(22px,var(--spot-size)/2))}.spot-trophy{right:2.5%}
      #bakery .spot-calendar span,#bakery .spot-trophy span{flex:1}
      @container (min-height:280px) and (max-height:430px){
       #bakery .scene .character .speech{top:9%}
      }
      .spot-oven,.spot-shelf{bottom:6%;--spot-size:min(27cqw,30cqh);height:min(28cqw,30cqh)}
      .spot-oven{left:1%}.spot-shelf{right:1%}
      #bakery .displayBake{width:min(21cqw,20cqh);right:2%;bottom:calc(6% + min(28cqw,30cqh))}
      #bakery .character .speech{max-width:77%;overflow-wrap:anywhere}
      #bakery .guided{outline:3px solid #dd213c;outline-offset:-4px}
      @media(prefers-reduced-motion:no-preference){
       #bakery .guided{animation:shopGuide 2.6s ease-in-out infinite}
       @keyframes shopGuide{50%{outline-color:#dd213c50}}
      }
      /* Keep the tour target between the four counter shortcuts. */
      #bakery .scene .character[part~=tourMark]{inset-inline:28%;width:44%;border-radius:42%}
      #bakery .scene .character[part~=tourMark] .hero{width:220%;max-width:none}
      #bakery .scene .character[part~=tourMark] .speech{width:max-content;max-width:152%}
      @container (max-height:300px){
       #bakery .spot-calendar,#bakery .spot-trophy{top:9%}
       #bakery .spot span{font-size:10.5px;bottom:-3px;padding:1px 4px}
       #bakery .displayBake{bottom:39%;width:15%}
      }
      @container (max-height:180px){
       #bakery .spot span,#bakery .displayBake{display:none}
       #bakery .spot-calendar,#bakery .spot-trophy{top:2%}
       #bakery .spot-shelf,#bakery .spot-oven{bottom:2%}
      }
    </style>
    <div id="bakery" data-theme="A">
     <header>
      <button class="profile"><span class="avatar"></span><b></b></button>
      <button class="purse gold">${picture('icons/coin')}<span></span></button>
      <button class="audioMenu" style="width:44px;height:44px;border-radius:50%;background:#fff8eb;color:#803a39;font-size:23px">♫</button>
      <button class="menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>
     </header>
     <section class="scene" style="--room:none">
      <div class="room">
       <svg class="windowLight" aria-hidden="true" viewBox="0 0 250 310" preserveAspectRatio="none">
        <path id="shopGlass"/>
        <defs><clipPath id="paneEdges"><use href="#shopGlass"/></clipPath></defs>
        <g clip-path="url(#paneEdges)" class="glassDamage">
         <g class="fracture">
          <path fill="#182632b8" stroke="#fcf4d9" stroke-width=".6" d="M-7 -8L-1 -4L4 -8L5 -2L11 1L5 4L2 11L-1 5L-5 7L-4 2L-10 -2L-5 -3Z"/>
          <path fill="none" stroke="#fff8e4" stroke-width=".75" d="M-7 -8L-14 -14L-14 -18L-27 -29M-1 -4L1 -19L-4 -26L-3 -33M4 -8L14 -16L16 -22L30 -28M11 1L18 -4L26 0L43 -4M5 4L14 9L15 17L26 22L33 34M2 11L-2 18L0 23L-5 36M-5 7L-15 16L-26 15L-31 22M-10 -2L-20 3L-28 0"/>
         </g>
        </g>
       </svg>
      </div><div class="counter"></div>
      <div class="shopWear" aria-hidden="true"></div>
      <div class="props"><img class="seasonal" alt=""></div>
      ${Object.entries({calendar:'assets/shop/calendar.webp',trophy:window.v50Files['icons/trophy'],
        oven:window.v50Files['icons/oven-flame'],shelf:'assets/shop/showcase.webp'}).map(([id,src])=>
        '<button type="button" class="spot spot-'+id+'" data-spot="'+id+'"><img loading="lazy" alt="" src="'+src+'"><span></span></button>').join('')}
      <button class="shopMemory" hidden></button>
      <button class="displayBake" hidden></button>
      <div class="canopy">${'<i></i>'.repeat(13)}</div><div class="motes">${'<i></i>'.repeat(9)}</div>
      <button class="character"><span class="speech"></span><img class="hero" alt=""><img class="hero blink" alt=""><img class="hero smile" alt=""><img class="hero reputationPose" alt=""></button>
      <span class="payout" role="status" aria-live="polite"></span>
      <button class="name"><svg viewBox="0 0 24 24"><path d="M12 22 3.2 13.3C-4.1 6 5.6-2.4 12 5.4 18.4-2.4 28.1 6 20.8 13.3Z"/></svg><span></span></button>
     </section>
     <section class="orders"><div class="welcomeHeading"><button class="heading"><span></span><small></small></button><button class="target"><img alt=""><b></b><strong></strong></button></div><div class="shiftRow"><div class="tickets"></div><button type="button" class="sunsetShift"></button></div></section>
     <div class="frontRail" role="group"></div>
     <nav></nav>
    </div>`
   for(const item of root.querySelectorAll('.spot'))item.onclick=()=>openStation(item.dataset.spot)
   find('.audioMenu').onclick=bakeryAudio.open
   find('.menu').onclick=find('.gold').onclick=cozyNav.open
   find('.heading').onclick=counterHall.documentPage
   window.sundown.mount(root)
   find('.target').onclick=counter.goal
   find('.profile').onclick=find('.name').onclick=()=>friendAlbum.inspect({id:s.skin})
   memories.bind(root)
   // The original renderer swaps the SVG image after home.sync, including pose changes.
   const hero=find('.hero'),source=$('heroPortrait')
   new MutationObserver(()=>{
     const src=source.getAttribute('href')
     if(src&&hero.src!==new URL(src,document.baseURI).href)hero.src=src
   }).observe(source,{attributes:true,attributeFilter:['href']})
 }
 // Both introductory orders use the regular rate. Give the second visitor a distinct portrait.
 function visitor(o){
   if(o.neighbor!=null)return counter.neighbor(o.neighbor)
   if(o.arrival)return counter.visitor(o.arrival)
   const id=counter.key(o)
   if(id>=7)return tastingMenu.visitor({card:id})
   const c=bakerPath.customer(id)
   return {id,
    name:id===0?tr('토리','Tori','Тори'):id===3?tr('곰돌이','Bruno','Бруно'):tr(...c.title),
    line:tori.invitation(o)||memories.nextVisit(id)||(id===0?tr('언니랑 나눠 먹을래요.','It’s for my sister and me.','Мы с сестрой поделим.'):id===3?tr('소풍에 가져갈 거예요.','For our picnic!','Возьму на пикник!'):tr(...c.line))}
 }
 function draw(active){
   document.body.classList.toggle('shopFront',active)
   if(!active){closeStation();return}
   paintStation()
   const shop=find('.scene')
   if(shop.dataset.tier!==String(s.room)){
    const tier=String(s.room)
    // Avoid downloading the old home art on first paint. Keep the current scene
    // visible while the next expansion loads, and ignore superseded requests.
    shop.dataset.tier=tier
    const interior=new Image()
    interior.onerror=()=>{
     if(shop.dataset.tier===tier){
      shop.style.removeProperty('--room')
      window.addEventListener('online',()=>{if(shop.dataset.tier===tier)delete shop.dataset.tier},{once:true})
     }
    }
    interior.onload=()=>{
     if(shop.dataset.tier!==tier)return
     shopRep.interior(shop,Number(tier))
     shop.style.setProperty('--room','url("'+interior.src+'")')
    }
    interior.src='assets/shop/tier-'+tier+'.webp'
   }
   memories.light(shop)
   shopRep.light(shop)
   bakebook.showcase(root)
   tori.display(find('.shopMemory'))
   const key=lang+':'+s.skin
   if(last!==key){
     last=key
     const f=cozyCast.read(s.skin,li())
     find('.hero').src=regalia.src(s.skin)
     find('.avatar').innerHTML=picture('hamsters/'+s.skin+'/idle')
     find('.name span').textContent=f.name
     find('.audioMenu').ariaLabel=tr('음악과 효과음','Music and sound','Музыка и звуки')
     find('.menu').ariaLabel=tr('빵집 메뉴','Bakery menu','Меню пекарни')
     spot('calendar').ariaLabel=stationTitle('calendar')
     find('.character').ariaLabel=f.name+' · '+stationTitle('pet')
     for(const item of root.querySelectorAll('.spot'))item.querySelector('span').textContent=stationTitle(item.dataset.spot)
     const rail=find('.frontRail'),tabs=Array.from($('dock').children)
     rail.setAttribute('aria-label',$('pager').getAttribute('aria-label'))
     const arrow=left=>{
       const b=document.createElement('button')
       b.type='button'
       const source=$(left?'backDot':'forwardDot')
       b.ariaLabel=source.ariaLabel
       b.append(cozyNav.arrow(left))
       b.onclick=()=>source.click()
       return b
     }
     rail.replaceChildren(arrow(true),...tabs.map((el,i)=>{
       const dot=document.createElement('button')
       dot.className='railDot';dot.type='button'
       dot.ariaLabel=el.textContent.trim()
       if(!i)dot.setAttribute('aria-current','page')
       dot.append(document.createElement('i'))
       dot.onclick=()=>el.click()
       return dot
     }),arrow(false))
     find('nav').replaceChildren(...tabs.map((el,i)=>{
       const copy=el.cloneNode(true)
       copy.setAttribute('aria-pressed',String(i===0))
       copy.onclick=()=>el.click()
       return copy
     }))
   }
   update(find('.profile b'),'Lv. '+growth.level(s.skin))
   setAttr(find('.profile'),'aria-label',growth.levelName())
   const goal=memories.goal()
   previewArt.compact(find('.target img'),goal.icon)
   update(find('.target b'),goal.current||goal.title)
   update(find('.target strong'),goal.progress)
   const goalHint=(goal.current?goal.current+' · ':'')+tr('다음 목표','Next goal','Дальше')+' · '+goal.title+' · '+goal.progress
   if(find('.target').ariaLabel!==goalHint)find('.target').ariaLabel=goalHint
   const run=shopRep.mission()
   const closing=sundown.clock()==='21:00'
   update(find('.heading span'),(closing?bakeryDays.label(Math.max(1,bakeryDays.week().day-1)):run||bakeryDays.week().report?.unread?tr('협회 편지','Weekly letter','Письмо'):bakeryDays.label())+' ›')
   update(find('.heading small'),closing?tr('저녁 정산','Closing time','Итоги вечера'):bakeryDays.progress())
   const goldButton=find('.gold'),balance=Math.floor(s.gold).toLocaleString('en-US')
   if(goldButton.lastElementChild.textContent!==balance){
    update(goldButton.lastElementChild,balance)
    goldButton.classList.toggle('compact',balance.length>12)
    goldButton.style.setProperty('--digits',Math.max(9,balance.length))
   }
   const goldLabel=tr('빵집','Bakery','Пекарня')+' Lv. '+level()+' · '+tr('골드','Gold','Золото')+' '+balance
   if(goldButton.title!==goldLabel)goldButton.title=goldButton.ariaLabel=goldLabel
   const resting=s.restUntil>Date.now()
   const happy=find('.character').classList.contains('nuzzle')
   if(happy&&!find('.smile').getAttribute('src'))find('.smile').src=window.v50Files['hamsters/'+s.skin+'/celebrate']
   const first=bakeCoach.active()&&s.kitchenRecipe<0
   find('#bakery').classList.toggle('firstOrder',first)
   update(find('.speech'),run?tr('우리 다시 구워 볼까?','Shall we try again?','Попробуем снова?'):shopRep.recovered()?tr('다시 웃을 수 있어요!','We did it!','У нас получилось!'):happy?keepsake.talk(Number(find('.character').dataset.petSpot)):resting?t('resting'):s.job?t('baking'):firstDay.speech()||(first?tr('아래에서 손님을 맞아 봐요!','Greet our first guest below!','Встретим гостя внизу!'):tori.remembered()||sundown.morningLine()||(s.skin===2?
    tr('딸기 중에 제일 예쁜 건 네 거야.','The prettiest berry is yours.','Самая красивая ягодка твоя.'):memories.line($('cozyLine').textContent))))
   counter.draw(find('.tickets'),true)
   window.sundown.paint()
   firstDay.homeCues(root)
   const start=find('.welcomeStrip')
   if(start)start.part.toggle('tourMark',bakeCoach.active())
 }
 return {init,draw,visitor,payout,stationTitle,spot,openStation,closeStation,get menu(){return find('.menu')}}
})()
