import {picture,raw} from './season.js'
import {quality,recipes} from './mechanics.js'
const icons={
 arrow:'<path d="M4 12H20M13 5l7 7-7 7"/>',
 back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
 close:'<path d="M6 6l12 12m-12 0L18 6"/>',
 music:'<path d="M9 18V6l11-2v12M9 9l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2.5" fill="currentColor"/><ellipse cx="17" cy="16" rx="3" ry="2.5" fill="currentColor"/>',
 mute:'<path d="M9 18V6l11-2v12M9 9l11-2M3 3l18 18"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/>',
 book:'<path d="M3 5Q7 3 12 6Q17 3 21 5V20Q17 18 12 21Q7 18 3 20ZM12 6V21M6 9l3 .8M6 13l3 .8M18 9l-3 .8M18 13l-3 .8"/>',
 mail:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m3 7 9 7 9-7"/>',
 swap:'<path d="M3 7h18l-5-5M21 17H3l5 5"/>',
 rotate:'<path d="M20 10a8.3 8.3 0 1 0-.7 7M20 4v6h-6"/>',
 globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
 bell:'<path d="M4 17c4-4 0-12 8-12s4 8 8 12H4ZM10 20q2 2 4 0M11 5q1-4 2 0"/>',
 mitt:'<path fill="#8b4e72" d="M6 21v-3L2 10q0-3 3-2l2 2V5C7 0 18 0 18 6v8l-1 4v3Z"/><path d="M6 17h11M8 9l7 7m-6 0 8-8" stroke-width="1"/>',
 fire:'<path d="M11 2q7 4 6 11l3-3q4 9-7 12 4-5-1-9 .6 5-3 5l-1-4q-2 4 2 8-11-3-5-14 0 4 3 4 4-5 3-10" fill="#ffa62a" stroke="#ffe69c"/>',
 plate:'<ellipse cx="12" cy="13" rx="10" ry="6"/><ellipse cx="12" cy="12" rx="6" ry="3"/>',
 up:'<path d="M5 13l7-7 7 7M5 20l7-7 7 7"/>',
 heart:'<path d="M12 20 4 12C-3 4 8 0 12 8c4-8 15-4 8 4Z" fill="currentColor"/>',
 ask:'<path d="M3 12a9 8 0 1 1 4 6L3 21l1-5q-1-2-1-4Z"/><path d="M9.5 9a2.7 2.7 0 1 1 4 2.3L12 13m0 2.5v.1"/>',
 train:'<rect x="4" y="3" width="16" height="16" rx="4"/><path d="M4 12h16M8 19l-3 3m11-3 3 3M8 15h1m6 0h1M10 6h4"/>',
 moon:'<path d="M19 15a8 8 0 0 1-9-11 9 9 0 1 0 9 11Z"/>',
 chair:'<path d="M6 12V5a6 3 0 0 1 12 0v7M5 12h14v3H5zM7 15l-1 6m11-6 1 6M12 6v5"/>',
 check:'<path d="m4 12 5 5L20 6"/>'
}
export const icon=k=>'<svg viewBox="0 0 24 24" class="icon" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>'
const boriScenes=new Set(['bori','baker','yay','paws','table'])
export const artSrc=k=>'art/'+k+'.webp'+(k==='chair'?'?v=bori2b':boriScenes.has(k)?'?v=bori2':'')
export const art=(k,c='',alt='')=>'<img class="'+c+'" src="'+artSrc(k)+'" alt="'+alt+'" draggable="false">'
export function clock(big=false){
 const wheat='<g id="ear" fill="#f6cb7d"><path d="M40 70Q9 66 4 33" stroke="#ecc07c" fill="none" stroke-width="1.3"/>'+Array.from({length:6},(_,n)=>'<path transform="translate('+(6+n*n*.95)+' '+(40+n*8-n*n*.62)+') rotate('+(-48+n*8)+')" d="M0 0Q-6-4-3-11Q2-7 0 0M1 1Q3-7 9-6Q7 1 1 1"/>').join('')+'</g>'
 return '<svg viewBox="0 0 140 78" class="'+(big?'clock large':'clock')+'" aria-hidden="true">'+wheat+'<use href="#ear" transform="translate(140 0) scale(-1 1)"/><circle cx="70" cy="41" r="34" fill="#54291b" stroke="#d39345" stroke-width="2"/><circle cx="70" cy="41" r="30" fill="#fff0cb" stroke="#ffd894" stroke-width="4"/><circle cx="70" cy="41" r="28" fill="none" stroke="#8d5531"/>'+Array.from({length:12},(_,n)=>'<path d="M70 16v4" stroke="#7d4427" stroke-width="2" transform="rotate('+n*30+' 70 41)"/>').join('')+'<path d="M70 24v17" stroke="#493126" stroke-linecap="round" stroke-width="3"/><path d="M70 41v12" stroke="#493126" stroke-linecap="round" stroke-width="4"/><circle cx="70" cy="41" r="3.4" fill="#a44824"/></svg>'
}
export function chips(){
 const offsets=[[31,28],[28,62],[45,43],[55,72],[60,20],[70,40],[70,60],[43,19],[21,45],[46,57]]
 return '<span class="chips">'+offsets.map(([x,y],j)=>'<img alt="" src="art/chip.webp" style="left:'+x+'%;top:'+y+'%;transform:rotate('+j*69+'deg);width:'+(j%2?14:18)+'%">').join('')+'</span>'
}
const pct=x=>Math.round(x*100)+'%'
export function bread(b,i){
 const p=b.pans[i],id=b.recipe
 const pic=picture(id,p.icing,p.layer)
 return '<div class="pastry kind'+id+'" data-id="'+i+'" aria-hidden="true"><div class="loaf" style="--cut:url(art/'+pic+'.webp)">'+
  art(pic,'doneFood')+
  (raw[id]?art(raw[id],'rawFood'):'')+(id===0&&p.icing<0?chips():'')+
  '<i class="browning"></i><i class="shine"></i></div></div>'
}
export function shade(el,b,i){
 if(!el)return
 const p=b.pans[i],r=b.recipe,h=p.heat,d=p.shape
 const css=el.style,clamp=x=>Math.min(1,Math.max(0,x))
 css.setProperty('--wide',pct((r===0?.67+.32*d:r===1?.69+.28*d:.76+.23*d)*(p.trim?.88:1)))
 css.setProperty('--rise',String(r===0?.97-.25*d:r===1?1.05-.26*d:1.13-.32*d))
 css.setProperty('--raw',String(clamp(1.15-h*1.25)))
 css.setProperty('--heat',String(raw[r]?clamp(.99*h):1))
 css.setProperty('--pale',String(clamp(h)*.82+.18))
 css.setProperty('--light',String(1.22-.21*clamp(h)-.16*clamp((h-1)*1.9)-.52*clamp((h-1.52)*1.9)))
 css.setProperty('--glow',String(clamp(1.15-h)*.6))
 css.setProperty('--brown',String(clamp((h-(r===1?.48:1.12))*(r===1?.63:.76))))
 css.setProperty('--black',String(1-.82*clamp((h-1.6)*2.5)))
 el.classList.toggle('trimmed',!!p.trim)
 el.classList.toggle('toasted',!!p.flip)
 el.classList.toggle('tips',p.part==='tips')
 el.classList.toggle('middle',p.part==='middle')
}
export function shadeAll(b,base=document){
 base.querySelectorAll('.pastry').forEach(el=>shade(el,b,+el.dataset.id))
}
export function dust(container){
 for(let i=0;i<19;i++){
  const fleck=document.createElement('i')
  fleck.style.cssText='left:'+Math.random()*99+'%;top:'+Math.random()*100+'%;animation-delay:-'+Math.random()*12+'s;animation-duration:'+(8+Math.random()*9)+'s'
  container.append(fleck)
 }
}
export function crumbs(target,n=10,flour=false){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const rect=target.getBoundingClientRect(),area=document.getElementById('particles'),r=area.getBoundingClientRect()
 for(let j=0;j<n;j++){
  const item=document.createElement('i'),a=Math.random()*Math.PI*2,L=rect.width*(.35+Math.random()*.38)
  item.style.cssText='left:'+(rect.left+rect.width*.5-r.left)+'px;top:'+(rect.top+rect.height*.52-r.top)+'px;background:'+(flour?'#fff6d7':j%3===0?'#a25222':'#ffcf6e')
  area.append(item)
  const x=L*Math.cos(a),y=L*Math.sin(a)*.68
  item.animate([{opacity:.96,transform:'translate('+x*.45+'px,'+y*.45+'px)'},{opacity:1,offset:.55,transform:'translate('+x+'px,'+y+'px) rotate(65deg)'},{opacity:0,transform:'translate('+1.15*x+'px,'+(y+20)+'px) rotate(150deg)'}],{duration:420+Math.random()*240,easing:'ease-out'}).onfinish=()=>item.remove()
 }
}
