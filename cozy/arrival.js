// Draw at native pixel resolution. Body, ears, paws and the flying scarf
// move on separate beats, so the little baker can run without a sprite sheet.
const bakeryArrival=(()=>{
 const $id=id=>document.getElementById(id)
 const layer=$id('bakeryLoad'),track=$id('ovenTrack'),runner=$id('pixelBaker')
 const ctx=runner.getContext('2d')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const release=bakeryReleases[0],version='V'+release.version
 const langs=['ko','en','ru']
 const seenKey='hb.welcome.build'
 const read=k=>{try{return localStorage.getItem(k)}catch{return null}}
 const preferred=read('hamster-bakery-language')||(navigator.language||'en').split('-')[0]
 const first=read(seenKey)!==String(release.build)
 const ui=(row,l=lang)=>row[langs.includes(l)?langs.indexOf(l):1]
 const local=/^(localhost|127\.0\.0\.1)$|\.ts\.net$/.test(location.hostname)||location.protocol==='file:'
 const journalName=['개발일지','Developer diary','Дневник разработки']
 const colours={b:'#64372d',w:'#fffaf0',c:'#f5dcc2',d:'#dfb28f',o:'#de792b',g:'#f3a13e',h:'#ffd078',p:'#fa9992',r:'#c86458',t:'#487c6c',s:'#295345',l:'#8ab59a',e:'#30191c'}
 // Facing right, with Barley's heart marking, white chef hat and green apron.
 const fur=[
 '      bbbb          bbbbbb',
 '    bbggggbb     bbbooggggbb',
 '   bghppppgob  bbggggggghhhgb',
 '   bgprrrppgobbgghhhoggoghhggb',
 '  bggprrrppogggghhhhoooghhgggb',
 '  bgggppppogggggghhhhohhhhggggb',
 '   booggooggghhhhhhhhhhgggggggb',
 '  bgggooggghhhhhhhhhhhhggggghhgb',
 '  bggghhhgggghhhheeegghhhhcwwwcb',
 ' bggghhhhggggghheweeeghhcwwwwwccbb',
 ' bogghhhggggghhheeeeeghcwwwwwwwppb',
 'bogggggggghhhhhheeeecwwwwwwwwwwrb',
 'bogggggghhpppphhcccwwwwwwwewwwcb',
 'boggggghhhppphcwwwwwwwwwwweeecb',
 'boogggggghhhhcwwwwwwwwwwwwppb',
 ' boooggggggggcwwwwwwwwwwwccbb',
 ' boooooggooooocwwwwwccccbb',
 '  bbooooooooooocccccccbb',
 '    bboooooooooooooobb',
 '      bbbbbbbbbbbbbb'
 ]
 const hat=[
 '      bbbbb',
 '  bbbbwwwwwbbbb',
 ' bwwwwwwwwwwwwwbb',
 'bwwwwwwwwwwwwwwwcb',
 'bwwwcwwwwwwwcwwwcb',
 'bcccwwwwwwwwwwcccb',
 ' bbcwwcwwwwcwwcbb',
 '   bbbbbbbbbbbb',
 '   bwwwwwwwwccb',
 '   bccccccccccb',
 '   bbbbbbbbbbbb'
 ]
 const bib=['    sss','  sslllss',' ssllllttsss',' sttltllttttsss',' sttltlttttttttsss','sttsstttttttttttts','sttssttttttttttts',' sttttttttttttss','  ssssssssssss']
 const paw=[' bbb ','bpppb','brpppb',' bbbbb']
 function pixels(shape,x,y){
  for(const [j,line] of shape.entries()){
   for(let i=0;i<line.length;i++){
    const c=colours[line[i]]
    if(c){ctx.fillStyle=c;ctx.fillRect(x+i,y+j,1,1)}
   }
  }
 }
 function leg(x,y,to,foot){
  // Fill the short leg up to the toes, including the lifted part of a stride.
  for(let j=0;j<=foot-y;j++){
   const left=x+Math.round((to-x)*j/(foot-y))
   pixels(['bgggb'],left,y+j)
  }
  pixels(paw,to,foot)
 }
 function pose(n){
  const y=[1,0,-1,0,1,0,-1,0][n]
  const stride=[-4,-3,0,3,4,3,0,-3][n]
  ctx.clearRect(0,0,46,38)
  leg(17,27+y,18-stride,n<4?33:31)
  leg(21,27+y,21+stride,n<4?31:33)
  pixels(paw,28+Math.round(stride*.6),26+y)
  pixels([' bb','bwwb','bccb',' bb'],4,24+y)
  pixels(fur,7,10+y)
  pixels(hat,19,1+y+(n===3||n===7?1:0))
  pixels(['sss','slts','ssttsss','  ssttts','    ssss'],2,22-y)
  pixels(bib,11,24+y)
  pixels(paw,22-stride,26+y+(n<4?1:0))
  if(n===2||n===6){
   ctx.fillStyle=colours.o;ctx.fillRect(3,33,2,2);ctx.fillRect(0,30,1,1)
  }
 }
 const hero=$id('welcomeCast'),start=performance.now()
 let phase=.1,loaded=false,ready=false,progress=0,last=-1,previous=start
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
 if(first){
  hero.onload=()=>artDone(true)
  hero.onerror=()=>artDone(false)
  hero.src='assets/renewal/welcome-16.webp?v=44'
 }else artDone(true)
 function run(now){
  const age=Math.max(0,now-start)
  if(ready&&loaded)phase=1
  const dt=Math.max(0,now-previous);previous=now
  progress=reduce.matches?phase:Math.min(phase,progress+dt/(first?1350:450))
  const n=reduce.matches?0:Math.floor(age/86)%8
  if(ctx&&n!==last){pose(n);last=n}
  const pct=Math.floor(progress*100)
  track.style.setProperty('--baked',pct+'%')
  track.setAttribute('aria-valuenow',String(pct))
  if(progress<1)requestAnimationFrame(run)
  else{
   layer.hidden=true
   if(first)welcome()
  }
 }
 function finish(){
  ready=true;step(.89)
  if(!loaded)setTimeout(()=>artDone(hero.naturalWidth>0),2800)
 }
 function welcome(){
  const panel=$id('arrival')
  const options=[...panel.querySelectorAll('[lang]')]
  let selected=lang
  function refresh(){
   const tr=(...a)=>ui(a,selected)
   panel.lang=selected
   $id('arrivalTitle').textContent=tr('방문해주셔서 감사합니다!','Thanks for stopping by!','Спасибо, что заглянули!')
   $id('arrivalHint').textContent=tr('언어를 선택해주세요','Choose your language','Выберите язык')
   $id('arrivalVersion').textContent=version+(local?tr(' 미리보기',' Preview',' · Тест'):'')
   $id('arrivalNotes').textContent=ui(journalName,selected)+' ›'
   $id('arrivalSummary').textContent=ui(release.summary,selected)
   $id('arrivalEnter').textContent=tr('한국어로 계속하기','Continue in English','Продолжить на русском')
   hero.alt=tr('보리와 햄찌 친구들 16명이 환영해요','All 16 hamster bakers welcome you','Вас встречают все 16 хомячков')
   options.forEach(b=>b.setAttribute('aria-pressed',String(b.lang===selected)))
  }
  for(const b of options)b.onclick=()=>{selected=b.lang;refresh()}
  $id('arrivalNotes').onclick=()=>openDiary(selected)
  $id('arrivalEnter').onclick=()=>{
   $id('gateLanguage').value=selected
   $id('gateLanguage').onchange()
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
 return {step,finish,openDiary,version,diaryLabel:()=>ui(journalName)}
})()
