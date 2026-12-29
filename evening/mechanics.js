import {postcards} from './postcards.js'
export const recipes=['cookie','loaf','croissant','base1','base2','base4','base5','base6','base8','base9','top3-2','top5-1','top6-1','base11']
export const piece=()=>({shape:0,done:false,heat:0,out:false,trim:false,flip:false,strokes:0,icing:-1})
export const batch=recipe=>({recipe,mix:0,work:0,pal:0,pans:[piece(),piece()],turn:false,slots:[null,null],wrap:null})
export const fresh=()=>({day:0,scene:'order',asked:false,b:batch(0),album:[],finished:false,pal:0})
export function quality(p){
 if(p.heat<1)return 'raw'
 if(p.heat>=2.05)return 'burnt'
 if(p.heat>=1.77&&!p.trim)return 'dark'
 if(p.part)return p.part==='tips'?'crisp':'soft'
 return p.heat+(.44*(p.shape-.5))-(p.trim?.42:0)>=1.375?'crisp':'soft'
}
export function bake(b,day,delta){
 b.pans.forEach((p,i)=>{
  if(p.out)return
  const place=day===0?1: i===Number(b.turn)?(b.gentle?1.07:1.24):.82
  // Milk protects the crumb. Butter and cocoa deepen the crust.
  const base=[8.1,6.7,9.2,8.4,7.7,6.9,7.3,8.2,9.7,9.4,7.5,7.9,8,9.6][b.recipe]
  const ease=(b.special?1.18:1)*(p.heat>=1?1+(b.ovenMargin||0):1)
  const speed=[1,1.12,1.05][b.mix]/ease*(.77+p.shape*.57)*place*(p.flip?.86:1)/base
  p.heat=Math.min(2.05,p.heat+speed*delta)
  if(p.heat>=2.05)p.out=true
 })
}
export function result(b,day){
 const [first,second]=b.slots.map(n=>b.pans[n])
 const a=quality(first),z=quality(second)
 if([a,z].includes('dark'))return 'dark'
 if(day===1){
  if(first.shape>.62)return 'wide'
  if(b.wrap!=='vent')return 'mist'
  return z==='crisp'?'perfect':'soft'
 }
 if(a===z)return a
 return a===(day===2?'soft':'crisp')?'perfect':'swap'
}
export function valid(s){
 const num=(v,m)=>Number.isFinite(v)&&v>=0&&v<=m
 const idx=(v,limit)=>Number.isInteger(v)&&num(v,limit)
 const ok=b=>b&&idx(b.mix,2)&&num(b.work,1)&&idx(b.pal,15)&&recipes[b.recipe]&&Number.isInteger(b.recipe)&&b.pans?.length===2&&b.pans.every(p=>idx(p.icing+1,3)&&num(p.heat,2.05)&&num(p.shape,1))&&b.slots?.length===2&&b.slots.every(n=>[null,0,1].includes(n))
 const entry=(m,i)=>m&&m.day===i&&ok(m.b)&&[0,1].every(x=>m.b.slots.includes(x))
 return !!(s&&idx(s.pal,15)&&Number.isInteger(s.day)&&num(s.day,postcards.length-1)&&['order','prep','shape','oven','finish','pack','bite','letter','read','end'].includes(s.scene)&&ok(s.b)&&Array.isArray(s.album)&&s.album.length<=postcards.length&&s.album.every(entry)&&(!['bite','letter','read'].includes(s.scene)||s.album[s.day]))
}
