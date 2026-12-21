// node v50-build.cjs [originals directory | --p5] [--approve=hamsters/0/pin,customers/0] [--strict]
const fs=require('node:fs'), sharp=require('sharp'), crypto=require('node:crypto')
const root='assets/v50/', html=fs.readFileSync('index.html','utf8')
const lines=html.split('\n')
function table(name){
 const line=lines.find(x=>x.startsWith('const '+name+'='))
 return require('node:vm').runInNewContext(line.slice(line.indexOf('=')+1))
}
const rows=[], ready={}, hashes=new Map()
const designs=[
'plump golden heart tuft, teal apron and toque|knead dough on a board',
'round shaggy cream sleepy eyes moon cap|brush milk loaf',
'petite white silky pointed cheeks pink beret|pipe cream on strawberry cake',
'pear shaped grey velvet wide ears blue mitts|pull croissants from oven',
'small sable freckles berry scarf|arrange blueberries on tart',
'broad russet wiry brow leather bib|slide baguette on peel',
'slim silver speckled spectacles lab coat|weigh sourdough starter',
'fluffy pearl star hairpin dimpled cheeks|glaze donuts',
'chestnut curly moustache suspenders|place chocolate chips on cookies',
'athletic striped tan bushy brows khaki vest|twist pretzel',
'tiny champagne down rose wreath|dust floral macarons',
'stocky cinnamon plush square snout striped smock|stretch pizza dough',
'black longhair pointed violet hat pale eyebrows|stir chocolate batter',
'oval ivory satin amber eyes gold apron|weave apple pie lattice',
'round caramel mane ruby crown|stamp royal biscuits',
'tall black white blaze sleek tuxedo|slice bagel']
function add(group,id,r,state=null,detail=''){
 const path=root+group+'/'+id+(state?'/'+state:'')+'.webp'
 rows.push({group,id,name:r.slice(1,4),state,path,method:null,size:null,review:'pending',status:'missing',
 prompt:'Single premium cozy miniature, warm cinematic upper left light, realistic textures, 1024px+, no lettering. '+r[2]+' '+detail})
}
table('FRIENDS').forEach((r,i)=>{
 const [look,action]=designs[i].split('|')
 for(const state of ['idle','baking','celebrate'])add('hamsters',i,r,state,
 'adorable hamster '+look+' '+({idle:'standing smiling',baking:action,celebrate:'cheering with finished bake'})[state]+(state==='idle'?'':' reference idle.png'))
})
for(const [key,g] of Object.entries({RECIPES:'breads',SIGNATURE_BREADS:'breads/signature',INGREDIENTS:'ingredients',LUXURIES:'luxury',PROPERTY:'property',BRANCHES:'branches',ACQS:'acquisitions',PROJECTS:'projects',STOCKS:'stocks',COMPETITIONS:'competitions',TOOL_ROWS:'tools'}))
 table(key).forEach((r,i)=>add(r[2]==='Private island'?'islands':g,i,r,null,
 g==='luxury'?'isometric diorama, price '+r[5]:g.startsWith('breads')?'macro bakery photography, detailed crumb, crust and ingredients':''))
const decor=table('DECORS')
table('CATS').forEach((c,i)=>table('STYLES').forEach((s,j)=>decor.push([table('ICONS')[i][j],...s.map((v,k)=>v+' '+c[k+1])])))
decor.forEach((r,i)=>add('furniture',i,r,null,r[0]))
for(const file of fs.readdirSync('assets/v41').filter(x=>x.endsWith('.svg')))add('icons',file.slice(0,-4),['','',file.slice(0,-4)])
for(const key of ['REAL_WORK','REAL_BUILDINGS'])table(key).forEach((_,i)=>add('backgrounds',key+i,['','',key+' '+i]))
for(const key of ['REAL_BACKGROUND','REAL_SLEEP','REAL_GALLERY','app-icon'])add('backgrounds',key,['','',key])
const classic=rows.length
for(const [state,level] of Object.entries({pin:2,mantle:3,honor:5,master:8})){
 table('FRIENDS').forEach((r,id)=>{
  add('hamsters',id,r,state,designs[id].split('|')[0]+' level '+level+' '+state+' outfit. Reference idle.png.')
  rows.at(-1).level=level
 })
}
const customers=fs.readFileSync('path.js','utf8').match(/const customers=(\[[\s\S]*?\n \])/)
require('node:vm').runInNewContext(customers[1]).forEach((c,id)=>add('customers',id,['',...c.title],null,c.line[1]))
const embedded=[]
for(const key of ['REAL_WORK','REAL_BUILDINGS','PORTRAITS','BREAD_ART','SIGNATURE_ART','LUXURY_ART','REAL_HERO','REAL_SLEEP','REAL_GALLERY','REAL_BACKGROUND']){
 const list=[].concat(table(key))
 list.forEach((url,id)=>{
  const data=Buffer.from(url.split(',')[1],'base64')
  embedded.push({key,id,data})
 })
}
async function checkCutout(buf){
 const image=sharp(buf),info=await image.metadata()
 if(!info.hasAlpha)return false
 const data=await image.extractChannel('alpha').raw().toBuffer()
 let partial=0,solid=0,edge=0
 for(let i=0;i<data.length;i++){
  const a=data[i]
  if(a>8&&a<247)partial++
  if(a>=247)solid++
  if(a>=32&&(i%info.width===0||i%info.width===info.width-1||i<info.width||i>=data.length-info.width))edge++
 }
 return solid>data.length*.18&&solid<data.length*.9&&partial<data.length*.12&&edge<.03*(info.width+info.height)
}
async function run(){
 const legacy=[]
 for(const {key,id,data} of embedded){
  const {width,height}=await sharp(data).metadata()
  const hash=crypto.createHash('sha256').update(data).digest('hex')
  const prior=legacy.find(a=>a.hash===hash)
  legacy.push({key,id,width,height,hash,duplicateOf:prior&&[prior.key,prior.id]})
 }
 const incremental=process.argv.includes('--p5'),dir=incremental?'originals':process.argv.slice(2).find(x=>!x.startsWith('--'))
 const approve=new Set(process.argv.find(x=>x.startsWith('--approve='))?.slice(10).split(',')||[])
 const errors=[],sources=new Map()
 const prompts=fs.existsSync(root+'illustrations.json')?JSON.parse(fs.readFileSync(root+'illustrations.json')):{}
 const old=fs.existsSync(root+'manifest.json')?JSON.parse(fs.readFileSync(root+'manifest.json')).assets:[]
 for(const [index,a] of rows.entries()){
  const key=a.path.slice(root.length,-5),extra=index>=classic
  const previous=old.find(x=>x.path===a.path)
  const reviewed=extra&&approve.delete(key)
  if(extra){
   if(incremental&&process.argv.some(x=>x.startsWith('--approve='))&&!reviewed&&previous?.status!=='generated')continue
   a.prompt=prompts[key]?.prompt||previous?.prompt||a.prompt
  }
  const src=dir+'/'+a.path.slice(root.length,-4)+'png'
  if(dir&&fs.existsSync(src)){
   const img=sharp(src),m=await img.metadata()
   if(Math.min(m.width,m.height)<1024)throw Error(src)
   const digest=crypto.createHash('sha256').update(fs.readFileSync(src)).digest('hex')
   if(sources.has(digest))throw Error('Duplicate sources '+src+' '+sources.get(digest))
   sources.set(digest,src)
   if(extra)a.sourceHash=digest
   if(!incremental||(extra&&(previous?.sourceHash!==digest||!fs.existsSync(a.path)))){
    fs.mkdirSync(require('path').dirname(a.path),{recursive:true})
    await img.resize({width:a.group==='icons'?192:a.group==='customers'?512:768,withoutEnlargement:true}).webp(extra?{quality:90,alphaQuality:95}:{quality:90}).toFile(a.path)
   }
   a.original=[m.width,m.height]
  }else if(reviewed||(incremental&&previous?.status==='generated'))throw Error('Missing source '+src)
  if(!fs.existsSync(a.path))continue
  const buf=fs.readFileSync(a.path),m=await sharp(buf).metadata()
  const hash=crypto.createHash('sha256').update(buf).digest('hex')
  const prior=previous?.hash===hash&&(!a.sourceHash||previous.sourceHash===a.sourceHash)?previous:null
  if(extra){
   a.sourceHash??=prior?.sourceHash
   if(!a.sourceHash||!await checkCutout(buf)){errors.push([a.path,'check transparency or source']);continue}
  }
  a.original??=prior?.original
  if(m.format!=='webp'||!a.original||Math.min(...a.original)<1024||Math.min(m.width,m.height)<(a.group==='icons'?128:512)||hashes.has(hash)||(['hamsters','breads','icons'].includes(a.group)&&(await sharp(buf).stats()).isOpaque)){
   errors.push([a.path,hashes.get(hash)]);continue
  }
  hashes.set(hash,a.path)
  Object.assign(a,{hash,size:[m.width,m.height],method:key==='hamsters/11/mantle'?'original PNG with background alpha cleanup → sharp WebP':extra?'individual imagegen PNG → sharp WebP':'individual PNG → sharp WebP',status:'generated',review:reviewed?'approved':prior?.review||'pending'})
  if(a.review==='approved')ready[key]=a.path
 }
 if(approve.size)throw Error('Unknown review keys '+[...approve].join(','))
 const missing=old.filter(a=>!rows.some(b=>a.path===b.path&&a.name[0]===b.name[0]))
 console.log({total:rows.length,generated:hashes.size,missingIDs:missing.length,errors,emoji: new Set(html.match(/\p{Extended_Pictographic}/gu)).size,svg:rows.filter(a=>a.group==='icons').length})
 if(errors.length||missing.length)throw Error('Check inventory')
 fs.mkdirSync(root,{recursive:true})
 fs.writeFileSync(root+'manifest.json',JSON.stringify({version:'5.0-preview',assets:rows,legacy,emoji:[...new Set(html.match(/\p{Extended_Pictographic}/gu))]},null,2)+'\n')
 fs.writeFileSync(root+'ready.js','window.v50Files='+JSON.stringify(ready)+';\n')
 if(process.argv.includes('--strict')&&rows.some(a=>a.status==='missing'||a.review!=='approved'))process.exitCode=1
}
run().catch(e=>{console.error(e.message);process.exitCode=1})
