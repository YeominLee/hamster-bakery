// Repack only WebP ALPH. Preserve the entire lossy VP8 stream and all decoded RGBA samples.
// Run node tools/pack-alpha.cjs [--guests] [--write] after generating art. Requires sharp.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const assert=require('node:assert/strict'),sharp=require('sharp')
const sha=b=>crypto.createHash('sha256').update(b).digest('hex')
sharp.concurrency(1)
sharp.cache(false)
const raw=b=>sharp(b).ensureAlpha().raw().toBuffer({resolveWithObject:true})

// A compressed ALPH chunk is a headerless VP8L stream with the alpha values
// in the green channel. The filter can be changed independently of VP8 colour.
async function compress(data,width,height,preprocessing,quality){
 const pixels=Buffer.alloc(width*height*3)
 for(let i=0;i<width*height;i++){
  pixels[3*i+1]=data[4*i+3]
 }
 const b=await sharp(pixels,{raw:{width,height,channels:3}}).webp({lossless:true,effort:6,quality}).toBuffer()
 assert.equal(b.toString('ascii',12,16),'VP8L')
 assert.equal(b[20],0x2f)
 const payload=b.subarray(25,20+b.readUInt32LE(16))
 const size=payload.length+1
 const chunk=Buffer.alloc(8+size+size%2)
 chunk.write('ALPH')
 chunk.writeUInt32LE(size,4)
 chunk[8]=1|preprocessing
 payload.copy(chunk,9)
 return chunk
}

async function repack(original){
 // Accept only a simple VP8X + ALPH + VP8 container. Never strip other chunks.
 if(original.toString('ascii',8,16)!=='WEBPVP8X'||original.readUInt32LE(16)!==10||
    original.toString('ascii',30,34)!=='ALPH')return
 const size=original.readUInt32LE(34),end=38+size+size%2
 if(original.toString('ascii',end,end+4)!=='VP8 '||![1,5,9,13,17,21,25,29].includes(original[38]))return
 const {data,info:{width,height}}=await raw(original)
 let alpha=await compress(data,width,height,original[38]&16,80)
 if(process.argv.includes('--guests')){
  const dense=await compress(data,width,height,original[38]&16,100)
  if(dense.length<alpha.length)alpha=dense
 }
 if(alpha.length>=end-30)return
 const next=Buffer.concat([original.subarray(0,30),alpha,original.subarray(end)])
 next.writeUInt32LE(next.length-8,4)
 const decoded=await raw(next)
 assert.equal(decoded.info.width,width)
 assert.equal(decoded.info.height,height)
 assert(decoded.data.equals(data),'RGBA mismatch')
 return next
}
async function main(){
 process.chdir(path.join(__dirname,'..'))
 const write=process.argv.includes('--write')
 const files=require('node:child_process').execFileSync('git',['ls-files','-z',process.argv.includes('--guests')?'assets/guests/*.webp':'assets/*.webp'],{encoding:'utf8'})
  .split('\0').filter(Boolean).sort((a,b)=>fs.statSync(b).size-fs.statSync(a).size)
 const changes=new Map()
 let saved=0
 async function worker(){
  while(files.length){
   const f=files.shift(),original=fs.readFileSync(f)
   const next=await repack(original)
   if(!next)continue
   saved+=original.length-next.length
   changes.set(f,{before:sha(original),after:sha(next),next})
  }
 }
 await Promise.all(Array.from({length:4},worker))
 // Validate recorded hashes before writing any file. Keep original PNG hashes and reviews.
 const manifests=new Map()
 for(const dir of ['v50','cake','finish','glaze','guests','renewal','shop']){
  const f='assets/'+dir+'/manifest.json',manifest=JSON.parse(fs.readFileSync(f,'utf8'))
  let changed=false
  for(const row of manifest.assets||manifest.images||manifest){
   for(const item of [row,row.thumbnail]){
    const change=changes.get(item?.path)
    if(!change)continue
    for(const key of ['hash','sha256'])if(key in item){
     assert.equal(item[key],change.before,item.path)
     item[key]=change.after
    }
    if('bytes' in item)item.bytes=change.next.length
    changed=true
   }
  }
  if(changed)manifests.set(f,JSON.stringify(manifest,null,2)+'\n')
 }
 if(write){
  for(const [file,{next}] of changes)fs.writeFileSync(file,next)
  for(const [file,data] of manifests)fs.writeFileSync(file,data)
 }
 console.log({write,files:changes.size,saved,manifests:manifests.size})
}
main().catch(e=>{console.error(e);process.exitCode=1})
