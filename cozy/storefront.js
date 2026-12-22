// The same stylesheet and artwork as concept A, isolated from the legacy tool panels.
const storefront=(()=>{
 let root,tools=false,last='',cards='',back
 const tr=(...values)=>values[li()]
 const find=q=>root.querySelector(q)
 const picture=key=>'<img alt="" src="'+window.v50Files[key]+'">'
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
   tools=open
   document.body.classList.toggle('shopTools',tools)
   scrollTo(0,0)
 }
 function init(){
   const host=node('div','')
   host.id='storefront'
   document.querySelector('main').prepend(host)
   root=host.attachShadow({mode:'open'})
   root.innerHTML=`
    <link rel="stylesheet" href="./cozy/bakery.css?v=61">
    <link rel="stylesheet" href="./cozy/orders.css?v=61">
    <style>
      :host{font-family:var(--game-font);line-height:normal;text-align:left}
      #bakery{width:min(100%,max(360px,50dvh),590px);max-height:1280px;
       grid-template-rows:max(54px,8.8%) minmax(0,1fr) max(226px,36%) max(64px,9.8%)}
      .heading{width:100%;font-weight:820;font-size:clamp(17px,min(5.4cqw,2.8cqh),31px);letter-spacing:-.035em}
      .purse.gold{flex:1;min-width:0;margin:0 6cqw 0 8cqw;font-variant-numeric:tabular-nums}
      .purse.compact{font-size:3.2cqw}
      .summary strong{overflow-wrap:anywhere}
      .summary span{white-space:nowrap}
      :lang(ko) .guest p{max-width:18cqw}
      .character .speech{max-width:98%}
      .hero{pointer-events:none}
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
    </style>
    <div id="bakery" data-theme="A">
     <header>
      <button class="profile"><span class="avatar"></span><b></b></button>
      <button class="purse gold">${picture('icons/coin')}<span></span></button>
      <button class="menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>
     </header>
     <section class="scene">
      <div class="room"></div><div class="counter"></div>
      <div class="props">${['furniture/1','breads/signature/9','ingredients/4','breads/signature/5'].map(picture).join('')}</div>
      <div class="canopy">${'<i></i>'.repeat(13)}</div><div class="motes">${'<i></i>'.repeat(9)}</div>
      <button class="character"><span class="speech"></span><img class="hero" alt=""></button>
      <span class="payout" role="status" aria-live="polite"></span>
      <button class="name"><svg viewBox="0 0 24 24"><path d="M12 22 3.2 13.3C-4.1 6 5.6-2.4 12 5.4 18.4-2.4 28.1 6 20.8 13.3Z"/></svg><span></span></button>
     </section>
     <section class="orders"><button class="heading"></button><div class="tickets"></div></section>
     <nav></nav>
    </div>`
   back=node('button','quiet')
   back.id='storeReturn'
   back.onclick=()=>mode(false)
   $('bakery').prepend(back)
   find('.menu').onclick=find('.gold').onclick=()=>mode(true)
   find('.heading').onclick=()=>home.navigate('orders')
   find('.profile').onclick=find('.name').onclick=()=>friendAlbum.inspect({id:s.skin})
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
 function amount(n){
   return n<1000000?n.toLocaleString('en-US'):new Intl.NumberFormat(lang,{notation:'compact',maximumFractionDigits:1}).format(n)
 }
 // Both introductory orders use the regular rate. Give the second visitor a distinct portrait.
 function visitor(o){
   const id=o.type===0&&o.id===1?3:o.type
   const c=bakerPath.customer(id)
   return {id,
    name:id===0?tr('토리','Tori','Тори'):id===3?tr('곰돌이','Bruno','Бруно'):tr(...c.title),
    line:id===0?tr('언니랑 나눠 먹을래요.','It’s for my sister and me.','Мы с сестрой поделим.'):id===3?tr('소풍에 가져갈 거예요.','For our picnic!','Возьму на пикник!'):tr(...c.line)}
 }
 function draw(active){
   document.body.classList.toggle('shopFront',active)
   if(!active){if(tools)mode(false);return}
   const key=lang+':'+s.skin
   if(last!==key){
     last=key
     const f=cozyCast.read(s.skin,li())
     find('.hero').src=regalia.src(s.skin)
     find('.avatar').innerHTML=picture('hamsters/'+s.skin+'/idle')
     find('.name span').textContent=f.name
     find('.profile').ariaLabel=f.name
     find('.menu').ariaLabel=tr('빵집 메뉴','Bakery menu','Меню пекарни')
     find('.character').ariaLabel=t('bakeLabel')
     find('.heading').textContent=tr('오늘의 주문','Today’s orders','Заказы на сегодня')
     back.textContent=tr('‹ 빵집 홈으로','‹ Bakery home','‹ В пекарню')
     find('nav').replaceChildren(...Array.from($('dock').children,(el,i)=>{
       const copy=el.cloneNode(true)
       copy.onclick=()=>i?el.click():mode(true)
       return copy
     }))
   }
   update(find('.profile b'),'Lv. '+level())
   const goldButton=find('.gold'),balance=Math.floor(s.gold).toLocaleString('en-US')
   update(goldButton.lastElementChild,balance)
   goldButton.classList.toggle('compact',balance.length>15)
   const goldLabel=tr('골드','Gold','Золото')+' '+balance
   if(goldButton.title!==goldLabel)goldButton.title=goldButton.ariaLabel=goldLabel
   const resting=s.restUntil>Date.now()
   update(find('.speech'),resting?t('resting'):s.job?t('baking'):s.skin===2?
    tr('딸기 중에 제일 예쁜 건 네 거야.','The prettiest berry is yours.','Самая красивая ягодка твоя.'):$('cozyLine').textContent)
   if($('cozySlots').children.length!==2)return
   const orders=[order(0),order(1)]
   const sig=JSON.stringify([lang,orders.map(o=>[o.id,o.type,o.i,o.qty,o.reward,o.state])])
   if(cards!==sig){
     cards=sig
     find('.tickets').replaceChildren(...orders.map((o,k)=>{
       const el=node('article',''),{id,name,line}=visitor(o)
       el.innerHTML='<div class="guest">'+picture('customers/'+id)+'<div><b>'+name+'</b><p>'+line+'</p></div></div>'+
        '<div class="dish">'+picture('breads/'+o.i)+'<b>×'+o.qty+'</b></div>'+
        '<div class="summary"><strong>'+bakerPath.dish(o)+'</strong><span>'+picture('icons/coin')+amount(o.reward)+'</span></div><button class="accept"></button>'
       const btn=el.lastElementChild
       btn.textContent=tr('주문 받기','Accept order','Принять')
       btn.classList.toggle('running',o.state==='ACCEPTED')
       btn.onclick=()=>{if(s.orderIds[k]===o.id)$('cozySlots').children[k].lastElementChild.click()}
       return el
     }))
   }
   orders.forEach((o,k)=>{
     if(o.state==='ACCEPTED')update(find('.tickets').children[k].lastElementChild,$('cozySlots').children[k].lastElementChild.textContent)
   })
 }
 return {init,draw,visitor,payout}
})()
