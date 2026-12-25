// Compare two uncompressed sites. No external fetches and no user data.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const sharp=require('sharp')
const {chromium,webkit}=require('playwright')
const sites=process.argv.slice(2)
assert.equal(sites.length,2,'Pass the baseline and candidate directories')
const roots=sites.map(s=>path.resolve(s))
const list=root=>fs.readdirSync(root,{recursive:true}).map(f=>f.replaceAll('\\','/')).filter(f=>/\.(?:mp3|webp|png|svg|jpe?g|avif|gif|ico)$/i.test(f)).sort()
const files=list(roots[0])
assert.deepEqual(list(roots[1]),files,'Media inventory changed')
const audio=files.filter(f=>f.endsWith('.mp3')),images=files.filter(f=>!audio.includes(f))
const base='http://127.0.0.1/'
async function pixels(){
 let saved=0,changed=0
 for(const f of files){
  const [a,b]=roots.map(root=>fs.readFileSync(path.join(root,f)))
  if(a.equals(b))continue
  assert(/\.(png|webp)$/.test(f),'Must remain byte identical: '+f)
  assert(b.length<a.length,f)
  if(f.endsWith('.webp')){
   const colors=buf=>buf.subarray(38+buf.readUInt32LE(34)+(buf.readUInt32LE(34)%2))
   assert.equal(colors(a).toString('ascii',0,4),'VP8 ')
   assert(colors(a).equals(colors(b)),f+' VP8 changed')
  }
  const [first,last]=await Promise.all([a,b].map(x=>sharp(x).ensureAlpha().raw().toBuffer({resolveWithObject:true})))
  assert.deepEqual(first.info,last.info,f)
  assert(first.data.equals(last.data),f+' RGBA changed')
  changed++;saved+=a.length-b.length
 }
 console.log({images:images.length,audioUnchanged:audio.length,changed,saved})
}
async function compare(engine){
 const b=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  const p=await b.newPage({serviceWorkers:'block'})
  await p.route('**/*',r=>{
   const url=r.request().url()
   if(url===base)return r.fulfill({body:'<!doctype html><title>Decode</title>',contentType:'text/html'})
   const [,i,f]=url.match(/^http:\/\/127\.0\.0\.1\/([01])\/(.*)$/)||[]
   if(!files.includes(f))return r.abort()
   return r.fulfill({path:path.join(roots[i],f)})
  })
  await p.goto(base)
  const result=await p.evaluate(async({images,audio})=>{
   const canvas=document.createElement('canvas')
   const ctx=canvas.getContext('2d',{willReadFrequently:true})
   for(let start=0;start<images.length;start+=4){
    await Promise.all(images.slice(start,start+4).map(async file=>{
     const [a,b]=await Promise.all([0,1].map(async i=>{
      const img=new Image()
      img.src='/'+i+'/'+file
      await img.decode()
      return img
     }))
     if(!a.naturalWidth||a.naturalWidth!==b.naturalWidth||a.naturalHeight!==b.naturalHeight)throw Error(file+' dimensions')
     canvas.width=a.naturalWidth
     canvas.height=a.naturalHeight
     const sample=img=>{
      ctx.clearRect(0,0,canvas.width,canvas.height)
      ctx.drawImage(img,0,0)
      return new Uint32Array(ctx.getImageData(0,0,canvas.width,canvas.height).data.buffer)
     }
     const x=sample(a),y=sample(b)
     for(let pos=0;pos<x.length;pos++)if(x[pos]!==y[pos])throw Error(file+' pixel '+pos)
    }))
   }
   const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext
   if(!Offline)return {equal:images.length,decodedClips:'unavailable (no Web Audio)'}
   const ac=new Offline(1,1,44100)
   for(const file of audio){
    const sound=await ac.decodeAudioData(await (await fetch('/1/'+file)).arrayBuffer())
    if(!sound.duration)throw Error(file)
   }
   return {equal:images.length,decodedClips:audio.length}
  },{images,audio})
  console.log(engine.name(),result)
  assert.equal(result.equal,images.length)
  if(engine===chromium)assert.equal(result.decodedClips,audio.length)
 }finally{await b.close()}
}
;(async()=>{await pixels();await compare(chromium);await compare(webkit)})().catch(e=>{console.error(e);process.exitCode=1})
