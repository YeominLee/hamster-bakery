// The same stylesheet and artwork as concept A, isolated from the legacy tool panels.
const storefront=(()=>{
 let root,tools=false,last='',back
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
 function mode(open){
   if(tools===open)return
   tools=open
   document.body.classList.toggle('shopTools',tools)
   home.paintPager()
   scrollTo(0,0)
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
    <link rel="stylesheet" href="./counter.css?v=90">
    <style>
      .scene:after{content:'';position:absolute;inset:0;background:var(--sky);pointer-events:none;z-index:1;transition:background 2s}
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
      :host #bakery[data-theme]{width:min(100%,max(360px,50dvh),590px);max-height:1280px;height:calc(min(var(--usable),var(--visible-height,100vh) - var(--safe-t) - var(--safe-b)) - var(--tour-height,0px));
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
      #bakery .frontRail{display:flex;align-items:center;justify-content:center;gap:10px;font-size:16px;line-height:1;color:#a96058;background:var(--nav)}
      .frontRail .navArrow{width:34px;height:17px;pointer-events:none}
      .frontRail i{width:7px;height:7px;border-radius:50%;border:1px solid #b68770}
      .frontRail i:first-of-type{background:#bc4760;border-color:#bc4760;box-shadow:0 0 0 2px #f9d2d0}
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
       #bakery .scene .name{bottom:2px;min-height:44px;left:4px;translate:none;padding:0 9px;font-size:12px}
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
    </style>
    <div id="bakery" data-theme="A">
     <header>
      <button class="profile"><span class="avatar"></span><b></b></button>
      <button class="purse gold">${picture('icons/coin')}<span></span></button>
      <button class="audioMenu" style="width:44px;height:44px;border-radius:50%;background:#fff8eb;color:#803a39;font-size:23px">♫</button>
      <button class="menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>
     </header>
     <section class="scene">
      <div class="room"></div><div class="counter"></div>
      <div class="props"><img class="seasonal" alt="">${['breads/signature/9','ingredients/4','breads/signature/5'].map(key=>'<img loading="lazy" alt="" data-prop="'+key+'">').join('')}</div>
      <button class="displayBake" hidden></button>
      <div class="canopy">${'<i></i>'.repeat(13)}</div><div class="motes">${'<i></i>'.repeat(9)}</div>
      <button class="character"><span class="speech"></span><img class="hero" alt=""><img class="hero blink" alt=""><img class="hero smile" alt=""></button>
      <span class="payout" role="status" aria-live="polite"></span>
      <button class="name"><svg viewBox="0 0 24 24"><path d="M12 22 3.2 13.3C-4.1 6 5.6-2.4 12 5.4 18.4-2.4 28.1 6 20.8 13.3Z"/></svg><span></span></button>
     </section>
     <section class="orders"><div class="welcomeHeading"><button class="heading"><span></span><small></small></button><button class="target"><img alt=""><b></b><strong></strong></button></div><div class="tickets"></div></section>
     <div class="frontRail" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
     <nav></nav>
    </div>`
   for(const prop of root.querySelectorAll('[data-prop]'))previewArt.compact(prop,prop.dataset.prop)
   const rail=find('.frontRail')
   rail.prepend(cozyNav.arrow(true));rail.append(cozyNav.arrow())
   back=node('button','quiet')
   back.id='storeReturn'
   back.onclick=()=>mode(false)
   $('bakery').prepend(back)
   find('.audioMenu').onclick=bakeryAudio.open
   find('.menu').onclick=find('.gold').onclick=cozyNav.open
   find('.heading').onclick=counterHall.documentPage
   find('.target').onclick=counter.goal
   find('.profile').onclick=find('.name').onclick=()=>friendAlbum.inspect({id:s.skin})
   memories.bind(root)
   find('.character').onclick=()=>$('bake').click()
   // The original renderer swaps the SVG image after home.sync, including pose changes.
   const hero=find('.hero'),source=$('heroPortrait')
   new MutationObserver(()=>{
     const src=source.getAttribute('href')
     if(src&&hero.src!==new URL(src,document.baseURI).href)hero.src=src
   }).observe(source,{attributes:true,attributeFilter:['href']})
   $('dock').addEventListener('click',e=>{
     if(e.target.closest('button')===$('dock').firstElementChild)mode(false)
   },true)
 }
 // Both introductory orders use the regular rate. Give the second visitor a distinct portrait.
 function visitor(o){
   if(o.neighbor!=null)return counter.neighbor(o.neighbor)
   if(o.arrival)return counter.visitor(o.arrival)
   if(o.familiar>=7)return tastingMenu.visitor({card:o.familiar})
   if(o.card>=7)return tastingMenu.visitor(o)
   const id=counter.key(o)
   const c=bakerPath.customer(id)
   return {id,
    name:id===0?tr('토리','Tori','Тори'):id===3?tr('곰돌이','Bruno','Бруно'):tr(...c.title),
    line:tori.invitation(o)||memories.nextVisit(id)||(id===0?tr('언니랑 나눠 먹을래요.','It’s for my sister and me.','Мы с сестрой поделим.'):id===3?tr('소풍에 가져갈 거예요.','For our picnic!','Возьму на пикник!'):tr(...c.line))}
 }
 function draw(active){
   document.body.classList.toggle('shopFront',active)
   if(!active){if(tools)mode(false);return}
   memories.light(find('.scene'))
   bakebook.showcase(root)
   const key=lang+':'+s.skin
   if(last!==key){
     last=key
     const f=cozyCast.read(s.skin,li())
     find('.hero').src=regalia.src(s.skin)
     find('.avatar').innerHTML=picture('hamsters/'+s.skin+'/idle')
     find('.name span').textContent=f.name
     find('.profile').ariaLabel=f.name
     find('.audioMenu').ariaLabel=tr('음악과 효과음','Music and sound','Музыка и звуки')
     find('.menu').ariaLabel=tr('빵집 메뉴','Bakery menu','Меню пекарни')
     find('.character').ariaLabel=t('bakeLabel')
     back.textContent=tr('‹ 빵집 홈으로','‹ Bakery home','‹ В пекарню')
     find('nav').replaceChildren(...Array.from($('dock').children,(el,i)=>{
       const copy=el.cloneNode(true)
       copy.setAttribute('aria-pressed',String(i===0))
       copy.onclick=()=>el.click()
       return copy
     }))
   }
   update(find('.profile b'),'Lv. '+growth.level(s.skin))
   const goal=memories.goal()
   previewArt.compact(find('.target img'),goal.icon)
   update(find('.target b'),goal.title)
   update(find('.target strong'),goal.progress)
   update(find('.heading span'),(bakeryDays.week().report?.unread?tr('협회 편지','Weekly letter','Письмо'):bakeryDays.label())+' ›')
   update(find('.heading small'),bakeryDays.progress())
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
   update(find('.speech'),happy?keepsake.talk(Number(find('.character').dataset.petSpot)):resting?t('resting'):s.job?t('baking'):first?tr('아래에서 손님을 맞아 봐요!','Greet our first guest below!','Встретим гостя внизу!'):s.skin===2?
    tr('딸기 중에 제일 예쁜 건 네 거야.','The prettiest berry is yours.','Самая красивая ягодка твоя.'):memories.line($('cozyLine').textContent))
   counter.draw(find('.tickets'),true)
   const start=find('.welcomeStrip')
   if(start)start.part.toggle('tourMark',bakeCoach.active()&&!tools)
 }
 return {init,draw,visitor,payout,manage:mode}
})()
