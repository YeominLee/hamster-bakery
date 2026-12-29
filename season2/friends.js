// Array order is the suggested popularity ranking. IDs remain original FRIENDS indexes.
const friendAlbum = (() => {
  const sum = values => values.reduce((a,b) => a+b,0)
  const rules = [
    [14,100_000_000_000,18, a=>sum(a.empire.compWins), '대회 최고 별 합계','Competition stars (best scores)','Звёзды за лучшие результаты'],
    [12,50_000_000_000,14, a=>a.signatureSeals.filter((n,i)=>n>=SIGNATURE_BREADS[i][7]).length, '시그니처 도장판 완성','Signature sets completed','Полные наборы печатей'],
    [10,20_000_000_000,12, a=>a.empire.luxuryOwned.filter(Boolean).length, '컬렉션 수집','Collect treasures','Собрать сокровища'],
    [2,5_000_000_000,50, a=>a.empire.freshOrders, '갓 구운 주문 납품','Fresh orders delivered','Свежие заказы'],
    [7,1_000_000_000,10, a=>sum(a.empire.compWins), '대회 최고 별 합계','Competition stars (best scores)','Звёзды за лучшие результаты'],
    [15,500_000_000,8, a=>a.empire.branches.filter(Boolean).length, '지점 개설 도시','Cities with branches','Города с филиалами'],
    [1,100_000_000,7, a=>a.streak, '연속 출석 일수','Daily check-in streak','Дней входа подряд'],
    [4,30_000_000,25, a=>a.empire.handmadeOrders, '수제 주문 납품','Handmade orders delivered','Заказы ручной работы'],
    [9,10_000_000,3, a=>a.empire.branches.filter(Boolean).length, '지점 개설 도시','Cities with branches','Города с филиалами'],
    [3,3_000_000,100, a=>a.orders, '주문 납품','Orders delivered','Выполненные заказы'],
    [13,1_000_000,6, a=>sum(a.signatureSeals), '시그니처 도장 모으기','Signature seals collected','Печати за выпечку'],
    [8,300_000,12, a=>new Set(a.owned).size, '장식 보유 수','Decorations owned','Предметы декора'],
    [6,100_000,10, a=>a.discovered.filter(Boolean).length, '일반 빵 발견','Bread varieties discovered','Виды обычной выпечки'],
    [11,30_000,300, a=>a.baked, '누적 제빵 수량','Breads baked','Испечено изделий'],
    [5,1_000,5, a=>a.orders, '주문 납품','Orders delivered','Выполненные заказы']
  ].map(([id,price,target,count,...labels],index)=>({id,price,target,count,labels,rank:index+1}))
  const starter={id:0,rank:0}
  const tr=(...words)=>words[li()]
  // Remember completed goals even if a streak later breaks.
  function earn(a) {
    a.friendGoals??=[]
    for(const r of rules)if(r.count(a)>=r.target&&!a.friendGoals.includes(r.id))a.friendGoals.push(r.id)
    return a
  }
  const ready=(a,r)=>a.friendGoals?.includes(r.id)||r.count(a)>=r.target
  function offer(id){
    const r=rules.find(r=>r.id===id)
    if(!r)return null
    return {price:r.price/2,eligible:ready(s,r),goal:r.labels[li()]}
  }
  function restoreFriends(raw,a) {
    // Only old saves inherit the former staff milestones.
    const ids=Array.isArray(raw.unlockedSkins)
      ? raw.unlockedSkins.filter(id=>Number.isInteger(id)&&id>0&&id<FRIENDS.length)
      : FRIENDS.flatMap((row,id)=>row[4]<=a.workers?[id]:[])
    a.unlockedSkins=[...new Set([0,...ids])]
    a.friendGoals=rules.filter(r=>Array.isArray(raw.friendGoals)&&raw.friendGoals.includes(r.id)).map(r=>r.id)
    earn(a)
    if(!a.unlockedSkins.includes(a.skin)) a.skin=0
    return a
  }
  function choose(r) {
    act(()=>{
      earn(s)
      if(!s.unlockedSkins.includes(r.id)) {
        if(!ready(s,r)||s.gold<r.price)return
        const label=name(FRIENDS[r.id]), cost=fmt(r.price)+' G'
        if(!confirm(tr(
          label+' 해금에 '+cost+'를 사용할까요? 구매 후 바로 선택됩니다.',
          'Spend '+cost+' to unlock and select '+label+'?',
          'Открыть и выбрать «'+label+'» за '+cost+'?'
        )))return
        if(!ready(s,r)||s.unlockedSkins.includes(r.id)||!spend(r.price))return
        s.unlockedSkins.push(r.id)
      }
      growth.recruit(r.id)
      s.skin=r.id
      sound('tap')
    })
  }
  let topFirst=false
  function key() {
    return [s.orders<3,s.unlockedSkins,s.crew,s.friendGoals,rules.map(r=>[Math.min(r.target,r.count(s)),s.gold>=r.price])]
  }
  function dismiss(){
    if($('friendProfile').open)$('friendProfile').close()
    $('bakerLevelUp').hidden=true
  }
  function inspect(r,preview=false){
    const id=r.id,owned=s.unlockedSkins.includes(id),lv=growth.level(id)
    if(!owned)r=rules.find(item=>item.id===id)
    if(!r)return
    const panel=$('friendProfile'),record=s.crew[id]
    const top=node('div','bioTop'),pic=node('div','bioPic')
    const showBase=lv>=8&&growth.wearing(id)
    const portrait=regalia.portrait(id,preview,preview&&showBase)
    const info=node('div','bioIntro'),heading=node('h2','',growth.nickname(id))
    heading.id='bakerName'
    portrait.loading='eager'
    pic.append(portrait)
    const close=node('button','bioClose','×')
    close.type='button';close.setAttribute('aria-label',tr('닫기','Close','Закрыть'))
    close.onclick=()=>panel.close()
    info.append(heading,node('small','',name(FRIENDS[id])),node('strong','',tr(...growth.bakers[id][1])),
      node('span','',tr('좋아하는 빵','Favourite','Любит')+' · '+name(RECIPES[growth.favorite(id)])))
    top.append(pic,info)
    const body=node('div','bioBody')
    if(owned){
      const line=node('div','bioLevel'),xp=record?.xp||0,goal=growth.thresholds[lv]
      line.append(node('strong','', 'Lv. '+lv),node('span','',goal?xp+' / '+goal+' XP':'MAX'),
       node('span','',tr('친밀도','Bond','Дружба')+' '+(s.path.bond[id]||0)+'/30'))
      const meter=node('progress','bioProgress')
      meter.max=goal||1;meter.value=goal?xp:1;meter.setAttribute('aria-label','XP')
      body.append(node('div','bioQuote','“'+memories.recall(id)+'”'))
      const actions=node('div','bondActions')
      const cuddle=node('button','',tr('쓰다듬기','Pet','Погладить'))
      cuddle.onclick=()=>{
       if(id===0&&s.skin===0)act(memories.pet)
       portrait.src=window.v50Files['hamsters/'+id+'/celebrate']
       body.querySelector('.bioQuote').textContent=tr('네 손은 참 따뜻해!','Your hands are so warm!','У тебя такие тёплые руки!')
       setTimeout(()=>{if(portrait.isConnected)portrait.src=regalia.src(id)},1500)
      }
      const album=node('button','',tr('추억 보기','Memories','Воспоминания'))
      album.onclick=()=>{panel.close();home.navigate('collect',6)}
      actions.append(cuddle,album);body.append(actions,line,meter)
    }else{
      const met=ready(s,r)
      body.append(node('strong','',r.labels[li()]+' · '+(met?r.target:Math.min(r.count(s),r.target))+' / '+r.target),
       node('div','',fmt(r.price)+' G · '+(s.gold>=r.price?tr('골드 충분','Enough gold','Золота хватает'):bakerPath.short(r.price))))
    }
    const passive=node('div','bioPerk',(lv<2?'Lv. 2 · ':'')+growth.appeal(id))
    body.append(passive)
    function control(label,fn,disabled=false){
      const b=node('button','quiet',label)
      b.type='button';b.disabled=disabled;b.onclick=fn
      return b
    }
    const unlock=tr('착용','Wear','Надеть'),remove=tr('해제','Remove','Снять')
    const gear=lv<3?growth.brooch():growth.outfit(id)
    const costume=control((lv<2?'Lv. 2 · ':record.coat?remove+' · ':unlock+' · ')+gear,()=>{
      act(()=>{record.coat=!record.coat});inspect(r)
    },lv<2)
    const badge=control((lv<5?'Lv. 5 · ':record.title?remove+' · ':unlock+' · ')+growth.title(id),()=>{
      act(()=>{record.title=!record.title});inspect(r)
    },lv<5)
    const tryOn=showBase?tr('기본 모습 보기','Base look','Без наряда'):tr('최종 의상 보기','Preview outfit','Примерить')
    const previewButton=control(preview?tr('현재 모습','Current look','Текущий вид'):tryOn,()=>inspect(r,!preview))
    previewButton.className='tryOn';previewButton.setAttribute('aria-pressed',String(preview))
    pic.append(previewButton)
    body.append(costume,badge,node('small','bioHint',tr(
     '일반 +1 · 수제 +6 · 완벽 +3 XP. 좋아하는 빵은 일반 +1, 수제 +2 추가. Lv. 3 '+growth.outfit(id)+' · Lv. 5 칭호 · Lv. 8 금장',
     'Basic +1 · Handmade +6 · Perfect +3 XP. Favourite bread adds 1 or 2 XP. Lv. 3 '+growth.outfit(id)+' · Title at 5 · Gold trim at 8',
     'Обычно +1 · Вручную +6 · Идеально +3 XP. Любимый хлеб ещё +1 или +2. Ур. 3 '+growth.outfit(id)+' · Титул 5 · Золото 8')))
    const select=control(owned?(s.skin===id?tr('선택 중','Selected','Выбран'):tr('선택','Select','Выбрать')):tr('해금','Unlock','Открыть')+' · '+fmt(r.price)+' G',()=>{
      choose(r)
      if(s.skin===id)panel.close()
    },s.skin===id||(!owned&&(!ready(s,r)||s.gold<r.price)))
    select.className='buy wide'
    const story=node('details','friendStory')
    const f=cozyCast.read(id,li())
    story.append(node('summary','',tr('친구 이야기','Baker’s story','История друга')),node('p','',f.story))
    if(owned){
     const info=node('details','letter')
     info.append(node('summary','',tr('성장과 능력','Growth & skills','Рост и навыки')),passive,body.querySelector('.bioHint'))
     body.append(info)
    }
    body.append(select,story)
    if(id===0)memories.mail(body)
    panel.replaceChildren(close,top,body)
    if(!panel.open)panel.showModal()
  }
  const expanded=new WeakSet()
  function draw() {
    const root=$('staffAlbum')
    const grid=node('div','friendGrid')
    const bar=node('div','friendBar')
    const toggle=node('button','quiet',topFirst?tr('인기순','Top picks','По популярности'):tr('쉬운 순','Easiest first','Сначала простые'))
    toggle.type='button'
    toggle.onclick=()=>{topFirst=!topFirst;draw();root.querySelector('.friendBar button').focus({preventScroll:true})}
    const count=s.unlockedSkins.length,progress=node('progress','')
    progress.max=FRIENDS.length;progress.value=count;progress.setAttribute('aria-label',t('staffAlbum'))
    const summary=node('div','friendCount')
    summary.append(node('strong','',tr('해금','Unlocked','Открыто')+' '+count+' / '+FRIENDS.length+' · '+Math.floor(100*count/FRIENDS.length)+'%'),progress)
    bar.append(summary,toggle)
    for(const r of [starter,...(topFirst?rules:[...rules].reverse())]){
      const owned=s.unlockedSkins.includes(r.id), selected=s.skin===r.id
      const card=node('article','friendCard')
      card.dataset.id=r.id
      card.dataset.tier=r.rank===0?0:Math.ceil(r.rank/3)
      card.dataset.selected=selected
      const pic=regalia.portrait(r.id)
      pic.className='portrait'
      const title=name(FRIENDS[r.id])
      const badge=node('span','friendBadge',r.rank?'#'+r.rank:tr('기본','Starter','Старт'))
      const button=node('button','friendAction')
      button.type='button'
      button.disabled=selected||(!owned&&(!ready(s,r)||s.gold<r.price))
      button.onclick=()=>choose(r)
      const bio=node('a','friendBio')
      bio.href='#friendProfile'
      bio.setAttribute('aria-haspopup','dialog')
      bio.setAttribute('aria-label',growth.nickname(r.id)+' · '+tr('성장 정보','Growth details','Развитие'))
      bio.onclick=e=>{e.preventDefault();inspect(r)}
      const level=owned?'Lv. '+growth.level(r.id)+' · ':''
      bio.append(pic,badge,node('strong','',level+growth.nickname(r.id)+' ›'),node('span','',title))
      card.append(bio)
      if(owned) {
        const xp=s.crew[r.id]?.xp||0,next=growth.thresholds[growth.level(r.id)]
        const note=node('small','',next?xp+' / '+next+' XP':'MAX')
        const meter=node('progress','')
        meter.max=next||1;meter.value=next?xp:1;meter.setAttribute('aria-label',growth.nickname(r.id)+' XP')
        card.append(note,meter)
        button.textContent=selected?tr('선택 중','Selected','Выбран'):tr('선택','Select','Выбрать')
        button.setAttribute('aria-pressed',String(selected))
      } else {
        const progress=ready(s,r)?r.target:Math.min(r.count(s),r.target)
        const detail=node('small','',r.labels[li()])
        detail.append(node('b','',fmt(progress)+' / '+fmt(r.target)))
        card.append(detail)
        const meter=node('progress','')
        meter.max=r.target
        meter.value=progress
        meter.setAttribute('aria-label',r.labels[li()])
        card.append(meter)
        button.append(ready(s,r)?tr('해금','Unlock','Открыть'):tr('도전 필요','Goal required','Нужна цель'),node('b','',fmt(r.price)+' G'))
      }
      button.setAttribute('aria-label',title+' · '+Array.from(button.childNodes,n=>n.textContent).join(' '))
      card.append(button)
      grid.append(card)
    }
    const intro=count===1&&s.skin===0&&s.orders<3&&!expanded.has(s)
    root.parentElement.classList.toggle('firstFriend',intro)
    if(!intro){root.replaceChildren(bar,grid);return}
    const hero=node('div','firstBaker')
    const pic=regalia.portrait(0)
    pic.loading='eager'
    const greet=node('button','buy',tr('보리와 교감하기','Spend time with Barley','Побыть с Колоском'))
    greet.onclick=()=>inspect(starter)
    const more=node('button','quiet',tr('다른 친구들 보기','Meet the others','Другие друзья'))
    more.onclick=()=>{expanded.add(s);root.parentElement.classList.remove('firstFriend');root.replaceChildren(bar,grid);toggle.focus()}
    hero.append(node('strong','',growth.nickname(0)),pic,node('p','',memories.recall(0)),greet,more)
    root.replaceChildren(hero,bar,grid)
  }
  function next(){
    let closest
    for(let i=rules.length-1;i>=0;i--){
      const r=rules[i]
      if(s.unlockedSkins.includes(r.id))continue
      if(ready(s,r))return r
      if(!closest)closest=r
    }
    return closest
  }
  return {draw,key,earn,restoreFriends,offer,dismiss,next,inspect}
})()
