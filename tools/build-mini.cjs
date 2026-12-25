// Derive only the small storefront slots from the approved source PNGs.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const sharp=require('sharp')
process.chdir(path.resolve(__dirname,'..'))
const sizes=JSON.parse(fs.readFileSync('v50.js','utf8').match(/const miniSizes=(\{.*\})/)[1])
async function build(){
 const assets=require('../assets/v50/manifest.json').assets
 let bytes=0
 for(const [key,[width]] of Object.entries(sizes)){
  const full='assets/v50/'+key+'.webp',dest='assets/v50/mini/'+key+'.webp'
  const row=assets.find(x=>x.path===full)
  assert.equal(row?.review,'approved',key)
  if(!process.argv.includes('--check')){
   const source=sharp('originals/'+key+'.png')
   const info=await source.metadata()
   assert.deepEqual([info.width,info.height],row.original)
   fs.mkdirSync(path.dirname(dest),{recursive:true})
   await source.resize({width,withoutEnlargement:true}).webp({quality:94,alphaQuality:100,effort:6,smartSubsample:true}).toFile(dest)
  }
  const pic=await sharp(dest).metadata()
  assert.equal(pic.width,width)
  assert.equal(pic.format,'webp')
  assert.equal(pic.hasAlpha,(await sharp(full).metadata()).hasAlpha,key)
  const length=fs.statSync(dest).size
  assert(length<fs.statSync(full).size)
  bytes+=length
 }
 console.log(Object.keys(sizes).length,'small WebPs verified,',bytes,'bytes')
}
build().catch(err=>{console.error(err);process.exitCode=1})
