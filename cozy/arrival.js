const bakeryArrival=(()=>{
 const $id=id=>document.getElementById(id)
 const layer=$id('bakeryLoad'),track=$id('ovenTrack'),runner=$id('pixelBaker')
 const ctx=runner.getContext('2d')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const release=bakeryReleases[0],version='V'+release.version
 const langs=['ko','en','ru']
 const seenKey='hb.welcome.build'
 const read=k=>{try{return localStorage.getItem(k)}catch{return null}}
 const savedLang=read('hamster-bakery-language')
 // A localized site link selects this visit without rewriting an existing preference.
 const requested=new URLSearchParams(location.search).getAll('lang')
 const linkedLang=requested.length===1&&['en','ru'].includes(requested[0])?requested[0]:null
 const preferred=linkedLang||(langs.includes(savedLang)?savedLang:(navigator.language||'en').split('-')[0].toLowerCase())
 if(linkedLang)document.documentElement.lang=linkedLang
 // Older installs can have a bakery but no welcome marker. Only inspect key names.
 function visited(){
  if(read(seenKey)||langs.includes(savedLang))return true
  try{
   return Object.keys(localStorage).some(k=>k==='hb.together.local.1'||k==='hb.studio.local.1'||k==='hamster-bakery-web-v01'||
    k.startsWith('hamster-bakery-web-v01-account-'))
  }catch{return false}
 }
 const first=!visited()
 const ui=(row,l=lang)=>row[langs.includes(l)?langs.indexOf(l):1]
 const local=/^(localhost|127\.0\.0\.1)$|\.ts\.net$/.test(location.hostname)||location.protocol==='file:'
 const journalName=['개발일지','Developer diary','Дневник разработки']
 // Hand-painted pixel layers. Coordinates are whole pixels, including on
 // high-density displays. Both arms and the loaf move as one little hug.
 const palette={
  k:'#64342e',b:'#934326',d:'#be5d27',o:'#eb8235',g:'#ffa94e',h:'#ffd27c',
  l:'#ffedb9',w:'#fffdf1',c:'#fbe3c4',s:'#e3b38f',p:'#ffa69d',r:'#ef777b',
  j:'#ffc5b8',e:'#452329',m:'#8a3842',a:'#ed5069',t:'#28544c',v:'#468875',
  u:'#80bba1',i:'#d2ead1',x:'#ffffff'
 }
 function bar(color,x,y,w=1,h=1){
  ctx.fillStyle=palette[color];ctx.fillRect(x,y,w,h)
 }
 function stamp(x,y,rows){
  rows.forEach((line,j)=>{
   for(let i=0;i<line.length;i++)if(line[i]!==' ')bar(line[i],x+i,y+j)
  })
 }
 function oval(color,x,y,rx,ry){
  for(let j=-ry;j<=ry;j++){
   const r=Math.floor((rx+.4)*Math.sqrt(1-(j/(ry+.4))**2))
   bar(color,x-r,y+j,2*r+1)
  }
 }
 const heart=[' aa aa ','axpapaa','apppaaa',' aaaaa ','  aaa  ','   a   ']
 const tuft=[' ddd ddd ','ddooddddb','dddddddbb',' dddddbb ','  dddbb  ','   dbb   ','    b    ']
 const eye=['  eeee  ',' eeeeeb ',' exxeeee','eexxeeeb','eeeeeeeb',' eebdbb ','  ebbd  ']
 const pink=[' pppppp ','pjjppppp','prrprrpp',' pppppp ']
 function face(){
  for(const x of [16,47]){
   oval('k',x,17,7,7);oval('g',x,17,6,6)
   oval('r',x,17,4,4);oval('p',x,18,4,3)
   bar('h',x-3,12,5);bar('j',x-2,15,2)
  }
  // Wide cheeks with a cream muzzle, Bori's little forehead heart and happy eyes.
  oval('k',32,26,21,15);oval('k',32,31,23,12)
  oval('o',32,26,20,14);oval('c',32,31,22,10)
  oval('g',32,25,19,13);oval('g',32,29,21,9)
  oval('h',31,23,15,10);oval('g',33,24,15,10)
  oval('w',23,33,11,6);oval('w',43,33,9,6);oval('w',34,34,12,6)
  oval('w',35,30,6,4)
  stamp(30,18,tuft)
  stamp(20,23,eye);stamp(40,23,eye)
  stamp(14,30,pink);stamp(45,30,pink)
  stamp(30,29,[
   '   rrrr   ',
   '   rppp   ',
   '    kk    ',
   'e  eeee  e',
   ' eeemmeee ',
   '  emmmme  ',
   '  eaprre  ',
   '   eeee   '])
  stamp(16,23,[' hh ','hh  ','h   '])
  // Puffy white toque with a pleated band.
  for(const [x,y,r] of [[23,10,6],[31,8,6],[40,10,6]])oval('k',x,y,r,r)
  for(const [x,y,r] of [[23,10,5],[31,8,5],[40,10,5]])oval('c',x,y,r,r)
  for(const [x,y,r] of [[23,10,4],[31,8,5],[39,10,4]])oval('w',x,y,r,r)
  bar('c',25,10,1,3);bar('c',36,9,1,4)
  bar('k',22,13,20,5);bar('c',23,14,18,3);bar('w',24,14,15,2)
  bar('s',24,16,15)
  // Pink bow tucked against the ear, as in Bori’s portrait.
  stamp(12,13,[' aa      aa ','apjpa  apjpa','ajpppaapppja','apprrjjrrppa',' aaappppaa  ','   aprra    ','  ap  rpa   '])
 }
 function hug(){
  // Golden bâtard with three pale scores and a toasted lower crust.
  oval('k',36,47,16,9);oval('d',36,47,15,8)
  oval('o',36,46,15,7);oval('g',36,45,14,6)
  oval('h',36,44,12,4)
  for(const x of [28,35,42])stamp(x,40,['   dd','  ddl',' ddlh','ddlh ','blh  ','dl   '])
  bar('l',28,48,2);bar('l',39,47,2);bar('h',33,50,2);bar('h',44,48)
  bar('o',33,52,5)
  // The paws wrap over the rim and stay locked to it throughout the stride.
  for(const side of [-1,1]){
   const x=36+side*14
   oval('k',x,47,5,4);oval('c',x,47,4,3);oval('w',x,47,4,2)
   oval('j',x-side*2,47,2,2)
   bar('r',x-side*3,47,2);bar('p',x-side*3,49,2)
  }
 }
 function apron(){
  oval('k',31,48,18,13);oval('o',31,48,17,12)
  oval('g',31,47,16,11)
  oval('t',31,51,16,10);oval('v',31,51,15,9)
  oval('u',32,52,13,7);oval('v',33,51,12,7)
  bar('i',23,58,17);bar('u',22,57,18)
  for(const x of [17,46]){
   oval('k',x,44,5,5);oval('o',x,44,4,4);oval('g',x,43,4,3)
  }
  stamp(16,52,['  vu',' vtu',' vt ','  v '])
 }
 // The planted foot tracks back along the rail while its partner lifts
 // and swings forward. Keep both toes visible as the feet pass one another.
 const swing=[4,3,1,0,-2,-3,-4,-3,-1,1,3,4]
 const lift= [0,0,0,0,0,0,0,1,2,3,2,1]
 function foot(x,n,far){
  const heel=x+swing[n],floor=66-lift[n]
  for(let y=55;y<floor-2;y++){
   const pos=x+Math.round((heel-x)*(y-55)/(floor-57))
   bar('k',pos-4,y,9);bar(far?'o':'g',pos-3,y,7)
   bar(far?'s':'w',pos,y,4)
  }
  oval('k',heel+1,floor-3,4,3);oval(far?'s':'c',heel+1,floor-3,3,2)
  oval('k',heel+3,floor-2,4,2);oval(far?'p':'j',heel+3,floor-2,3,1)
  bar('r',heel+4,floor-3)
 }
 function pose(n){
  const bob=[0,1,0,-1,-2,-1][n%6]
  ctx.clearRect(0,0,runner.width,runner.height)
  foot(39,(n+6)%12,true)
  foot(21,n,false)
  ctx.save()
  ctx.translate([0,1,1,1,1,0,0,-1,-1,-1,-1,0][n],bob)
  apron()
  face()
  hug()
  ctx.restore()
  const y=17-n
  if(n>0&&n<11)stamp(57,y,heart)
  stamp(3,32+Math.floor(n/4),[' h ','hlh',' h '])
 }
 const hero=$id('welcomeCast')
 let phase=.1,loaded=false,ready=false,progress=0,last=-1,previous=null
 const step=n=>{phase=Math.max(phase,n)}
 const status=$id('bootText')
 const labels=['오븐을 데우고 있어요','Warming the oven','Разогреваем печь']
 status.textContent=ui(labels,preferred)
 track.setAttribute('aria-label',status.textContent)
 function artDone(ok){
  if(loaded){if(ok)hero.hidden=false;return}
  loaded=true
  if(!ok)hero.hidden=true
  step(.69)
 }
 hero.onload=()=>artDone(true)
 hero.onerror=()=>artDone(false)
 hero.src='assets/renewal/welcome-16.webp?v=48'
 function run(now){
  if(ready&&loaded)phase=1
  // Parsing the rest of the page can delay the first paint on a busy phone.
  const dt=Math.min(90,Math.max(0,now-(previous??now)));previous=now
  progress=reduce.matches?phase:Math.min(phase,progress+dt/(first?1350:450))
  // Keep the stride in sync with distance, even when assets are still loading.
  const n=reduce.matches?3:Math.floor(progress*(first?36:24))%12
  if(ctx&&n!==last){pose(n);last=n}
  const pct=Math.floor(progress*100)
  track.style.setProperty('--baked',pct+'%')
  track.setAttribute('aria-valuenow',String(pct))
  if(progress<1)requestAnimationFrame(run)
  else{
   layer.hidden=true
   window.sundown.arrive()
  }
 }
 function finish(){
  ready=true;step(.89)
  if(!loaded)setTimeout(()=>artDone(hero.naturalWidth>0),2800)
 }
 function welcome(){
  const panel=$id('arrival')
  if(!first){
   panel.classList.add('returning')
   panel.querySelector('.languageChips').remove()
   $id('arrivalHint').remove()
  }
  const options=[...panel.querySelectorAll('.languageChips button')]
  const highlights=$id('arrivalHighlights')
  highlights.hidden=first||!release.highlights?.length
  $id('arrivalSummary').hidden=!highlights.hidden
  let selected=lang
  function refresh(){
   const tr=(...a)=>ui(a,selected)
   panel.lang=selected
   $id('arrivalTitle').textContent=first?tr('방문해주셔서 감사합니다!','Thanks for stopping by!','Спасибо, что заглянули!'):
    tr('다시 만나서 반가워요!','Welcome back!','С возвращением!')
   if(first)$id('arrivalHint').textContent=linkedLang?tr('언어 변경','Change language','Изменить язык'):tr('언어를 선택해주세요','Choose your language','Выберите язык')
   $id('arrivalVersion').textContent=version+(local?tr(' 미리보기',' Preview',' · Тест'):'')
   $id('arrivalNotes').textContent=ui(journalName,selected)+' ›'
   $id('arrivalSummary').textContent=ui(release.summary,selected)
   if(!highlights.hidden)highlights.replaceChildren(...release.highlights.map(row=>node('li','',ui(row,selected))))
   $id('arrivalEnter').textContent=first?tr('한국어로 계속하기','Continue in English','Продолжить на русском'):
    tr('확인','OK','Хорошо')
   hero.alt=tr('보리와 햄찌 친구들 16명이 환영해요','All 16 hamster bakers welcome you','Вас встречают все 16 хомячков')
   options.forEach(b=>b.setAttribute('aria-pressed',String(b.lang===selected)))
  }
  for(const b of options)b.onclick=()=>{selected=b.lang;refresh()}
  $id('arrivalNotes').onclick=()=>openDiary(selected)
  $id('arrivalEnter').onclick=()=>{
   if(first){
    $id('gateLanguage').value=selected
    $id('gateLanguage').onchange()
   }
   try{localStorage.setItem(seenKey,String(release.build))}catch{}
   panel.close()
  }
  panel.oncancel=e=>{e.preventDefault();$id('arrivalEnter').click()}
  refresh()
  $id('arrivalTitle').tabIndex=-1
  $id('arrivalTitle').autofocus=true
  panel.showModal()
  panel.scrollTop=0
 }
 function openDiary(locale=lang){
  const book=$id('devDiary')
  const tr=(...a)=>ui(a,locale)
  book.lang=locale
  $id('diaryTitle').textContent=ui(journalName,locale)
  $id('diaryClose').ariaLabel=tr('닫기','Close','Закрыть')
  $id('diaryClose').onclick=()=>book.close()
  const pages=bakeryReleases.map((entry,i)=>{
   const page=node('details','diaryPage'),summary=node('summary',''),list=node('ul','')
   const tag=local&&!i?tr(' 미리보기',' Preview',' · Тест'):''
   summary.append(node('small','','V'+entry.version+tag),node('strong','',ui(entry.title,locale)))
   for(const note of entry.notes)list.append(node('li','',ui(note,locale)))
   page.append(summary,list);page.open=!i
   return page
  })
  $id('diaryEntries').replaceChildren(...pages)
  book.showModal()
  book.scrollTop=0
 }
 layer.hidden=false
 requestAnimationFrame(run)
 return {step,finish,openDiary,version,linkedLang,diaryLabel:()=>ui(journalName)}
})()
