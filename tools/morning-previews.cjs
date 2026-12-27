// Rebuild the tiny loading previews. Never overwrite the full-resolution illustrations.
const fs=require('node:fs'),sharp=require('sharp')
;(async()=>{
 const result={}
 for(const file of fs.readdirSync('assets/mornings').filter(f=>f.endsWith('.webp')).sort()){
  const tiny=await sharp('assets/mornings/'+file).resize({width:48}).webp({quality:42,effort:6}).toBuffer()
  result[file.slice(0,-5)]=tiny.toString('base64')
 }
 const reader=fs.readFileSync('breakfast.js','utf8')
 if(!/^const previews=\{.*\};$/m.test(reader))throw Error('Missing story previews')
 const data=JSON.stringify(result)
 if(data.length>8192)throw Error('Story preview budget exceeded')
 fs.writeFileSync('breakfast.js',reader.replace(/^const previews=\{.*\};$/m,'const previews='+data+';'))
 console.log(Object.keys(result).length,'scenes,',data.length,'bytes inline')
})().catch(e=>{console.error(e);process.exitCode=1})
