// Array order is the suggested popularity ranking. IDs remain original FRIENDS indexes.
const friendAlbum = (() => {
  const sum = values => values.reduce((a,b) => a+b,0)
  const rules = [
    [14,100_000_000_000,18, a=>sum(a.empire.compWins), '대회 최고 별 합계','Competition stars (best scores)','Звёзды за лучшие результаты'],
    [12,50_000_000_000,14, a=>a.signatureSeals.filter((n,i)=>n>=SIGNATURE_BREADS[i][7]).length, '시그니처 도장판 완성','Signature sets completed','Полные наборы печатей'],
    [10,20_000_000_000,12, a=>a.empire.luxuryOwned.filter(Boolean).length, '사치품 수집','Luxury items owned','Предметы роскоши'],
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
    [5,10_000,5, a=>a.orders, '주문 납품','Orders delivered','Выполненные заказы']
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
      s.skin=r.id
      sound('tap')
    })
  }
  let topFirst=false
  function key() {
    return [s.unlockedSkins,rules.map(r=>[Math.min(r.target,r.count(s)),s.gold>=r.price])]
  }
  function draw() {
    const root=$('staffAlbum')
    const grid=node('div','friendGrid')
    const bar=node('div','friendBar')
    const toggle=node('button','quiet',topFirst?tr('인기순','Top picks','По популярности'):tr('쉬운 순','Easiest first','Сначала простые'))
    toggle.type='button'
    toggle.onclick=()=>{topFirst=!topFirst;draw();root.querySelector('.friendBar button').focus({preventScroll:true})}
    bar.append(node('strong','',tr('해금','Unlocked','Открыто')+' '+s.unlockedSkins.length+' / '+FRIENDS.length),toggle)
    for(const r of [starter,...(topFirst?rules:[...rules].reverse())]){
      const owned=s.unlockedSkins.includes(r.id), selected=s.skin===r.id
      const card=node('article','friendCard')
      card.dataset.id=r.id
      card.dataset.tier=r.rank===0?0:Math.ceil(r.rank/3)
      card.dataset.selected=selected
      const pic=node('img','portrait')
      pic.loading='lazy'
      pic.src=PORTRAITS[r.id]
      pic.alt=''
      const title=name(FRIENDS[r.id])
      const badge=node('span','friendBadge',r.rank?'#'+r.rank:tr('기본','Starter','Старт'))
      const button=node('button','friendAction')
      button.type='button'
      button.disabled=selected||(!owned&&(!ready(s,r)||s.gold<r.price))
      button.onclick=()=>choose(r)
      card.append(pic,badge,node('strong','',title))
      if(owned) {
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
    root.replaceChildren(bar,grid)
  }
  return {draw,key,earn,restoreFriends,offer}
})()
