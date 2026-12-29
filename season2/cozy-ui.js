// V6 presentation only. Gameplay, saves and the order clock stay in the original engine.
const cozyUI=(()=>{
 const tr=(...values)=>values[li()]
 const art=key=>artImage(window.v50Files[key])
 let closetKey='',heroKey=''
 function button(label,fn,cls='quiet'){
   const b=node('button',cls,label)
   b.type='button';b.onclick=fn
   return b
 }
 function init(){
   storefront.init()
   Object.assign(EXTRA,{
     welcome:['빵 10개를 팔고 첫 친구를 초대해요!','Sell 10 pastries and invite your first friend!','Продайте 10 булочек и пригласите первого друга!'],
     staffAlbum:['햄찌 친구들','Bakery friends','Друзья пекарни'],
     achievements:['추억 다이어리','Memory diary','Дневник воспоминаний'],
     aHire:['친구 20명 초대','Invite 20 friends','Пригласить 20 друзей'],
     needStaff:['친구','Friends','Друзья'],
     luxuryTitle:['패션과 인테리어 컬렉션','Fashion & décor','Мода и интерьер'],
     luxuryBought:['컬렉션에 새 보물이 생겼어요!','A new treasure for your collection!','В коллекции новое сокровище!'],
     luxuryValue:['컬렉션 점수','Collection score','Очки коллекции'],
     galleryTitle:['나의 전시실','My gallery','Моя галерея'],
     galleryHelp:['모은 물건 중 하나를 대표로 전시해요. 수익에는 영향이 없어요.','Feature an item from your collection. This does not affect income.','Выберите главный экспонат. На доход это не влияет.'],
     galleryEmpty:['컬렉션에서 첫 보물을 골라 보세요.','Pick your first treasure in the collection.','Выберите первое сокровище для коллекции.']
   })
   const closet=node('section','shop section')
   closet.id='cozyCloset'
   closet.append(node('h2',''))
   const look=node('div','');look.id='cozyLook'
   closet.append(look,$('titleShelf'))
   $('collect').append(closet)
   const board=node('section','')
   board.id='cozyBoard'
   const ribbon=node('div','boardHeading')
   const label=node('strong','');label.id='cozyHeading'
   const orders=button('',()=>home.navigate('orders'))
   orders.id='showOrders'
   ribbon.append(label,orders)
   board.append(ribbon)
   $('scene').after(board)
   const line=node('span','');line.id='cozyLine'
   const awning=node('span','awning')
   awning.setAttribute('aria-hidden','true')
   for(let i=0;i<13;i++)awning.append(node('i',''))
   $('bake').append(awning,line)
   const flowers=art('furniture/1')
   flowers.id='windowFlowers'
   $('bake').append(flowers)
   const open=button('',()=>home.navigate('orders'))
   open.id='fastOrders'
   $('journeyLinks').prepend(open)
   for(const [idx,k] of ['coin','croissant'].entries())$('stats').children[idx].prepend(art('icons/'+k))
   const visits=node('div','villageLinks')
   visits.append(button('',()=>home.navigate('contest')))
   $('journeyLinks').append(visits)
 }
 function drawBoard(){
   set('fastOrders',tr('주문','Orders','Заказы'))
   set('cozyHeading',counter.label())
   set('showOrders',counter.label()+' ›')
 }
 function drawCloset(){
   const id=s.skin,f=cozyCast.read(id,li()),level=growth.level(id)
   const key=JSON.stringify([id,lang,level,s.crew[id],s.unlockedSkins])
   if(key===closetKey)return
   closetKey=key
   $('cozyCloset').firstChild.textContent=tr('나의 옷장','My closet','Мой гардероб')
   const label=node('h3','',f.name+' · Lv. '+level)
   const look=node('div','lookFrame'),model=node('div','lookModel')
   const portrait=regalia.portrait(id),pin=art(f.accessory)
   pin.className='cozyPin'
   cozyCast.pin(pin,f,window.v50Files[f.accessory])
   model.append(portrait,pin)
   look.append(model)
   const name=node('strong','')
   const options=node('div','lookActions')
   const show=on=>{
     pin.hidden=!on
     portrait.src=on?window.v50Files['hamsters/'+id+'/'+f.state]:regalia.src(id)
     name.textContent=on?tr('미리보기','Preview','Примерка')+' · '+f.style:tr('현재 모습','Current look','Сейчас')
     preview.textContent=on?tr('돌아가기','Current look','Вернуться'):tr('코지룩 미리보기','Preview Cozy look','Примерить наряд')
     preview.setAttribute('aria-pressed',String(on))
   }
   const preview=button('',()=>show(pin.hidden))
   const dress=button(tr('의상과 칭호','Outfits & titles','Наряды и титулы'),()=>friendAlbum.inspect({id}),'buy')
   options.append(preview,dress)
   show(false)
   const list=node('div','lookList')
   for(const n of s.unlockedSkins){
     const b=button(growth.nickname(n),()=>friendAlbum.inspect({id:n}))
     b.prepend(regalia.portrait(n))
     b.setAttribute('aria-pressed',String(n===id))
     list.append(b)
   }
   $('cozyLook').replaceChildren(label,look,name,options,list)
 }
 function draw(tab,n){
   if(tab==='bakery'&&n===0){
     const key=lang+':'+s.skin
     if(heroKey!==key){
       heroKey=key
       set('cozyLine',cozyCast.read(s.skin,li()).greeting)
     }
     drawBoard()
   }
   storefront.draw(tab==='bakery'&&n===0)
   if(tab==='collect'&&n===5)drawCloset()
   if(tab==='bakery'){
     const cups=document.querySelector('.villageLinks button')
     const title=tr('대회와 랭킹','Cups & ranks','Турниры и рейтинг')
     if(cups.textContent!==title)cups.textContent=title

   }
 }
 return {init,draw}
})()
