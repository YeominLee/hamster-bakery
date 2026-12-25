// Build a static copy from tracked files. Never erase an existing directory.
const fs = require('node:fs')
const path = require('node:path')
const {execFileSync} = require('node:child_process')
const assert = require('node:assert/strict')
process.chdir(path.join(__dirname, '..'))
const config = fs.readFileSync('_config.yml','utf8')
const excluded = new Set([...config.matchAll(/^  - ([\w./-]+)\s*$/gm)].map(x=>x[1]))
for (const name of ['docs','originals','tools','output']) assert(excluded.has(name))
const tracked = execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean)
const files = new Set(tracked.filter(f=>!f.startsWith('_')&&!f.startsWith('.')&&!excluded.has(f)&&!excluded.has(f.split('/')[0])))
for (const f of files) assert(!/\.(?:cjs|md|dat|wav|py)$/i.test(f),'Add to Pages exclusions: '+f)
const mini = JSON.parse(fs.readFileSync('v50.js','utf8').match(/const miniSizes=(\{.*\})/)[1])
for(const key of Object.keys(mini))assert(files.has('assets/v50/mini/'+key+'.webp'),key)
for(const f of files)if(/\.(?:js|css|html)$/.test(f)){
  assert(!/(?:manifest|atelier)\.json\b/.test(fs.readFileSync(f,'utf8')),'Check excluded asset metadata used by '+f)
}
const sw = fs.readFileSync('sw.js','utf8')
const shell = JSON.parse(sw.match(/const SHELL=(\[.*?\])\.map/)[1].replaceAll("'",'"'))
const ready = JSON.parse(fs.readFileSync('assets/v50/ready.js','utf8').trim().slice('window.v50Files='.length,-1))
for (const f of [...shell,...Object.values(ready),'icon-512.png','attic.webp','assets/fonts/PretendardVariable.woff2','assets/fonts/Pretendard-LICENSE.txt']){
  assert(files.has(f.split('?')[0]),'Missing from release '+f)
}
assert(!shell.some(f=>/assets\/(v41|sound)\/|PretendardVariable|attic\.webp/.test(f)))
assert(!fs.readFileSync('index.html','utf8').includes('data:image/webp;base64'))
for(let i=0;i<27;i++)for(const mood of ['hello','reply','joy','sad'])assert(files.has('assets/sound/characters/'+i+'-'+mood+'.mp3'))
const bytes = paths => paths.reduce((n,f)=>n+fs.statSync(f).size,0)
// Read the index for the source estimate even on a checkout without the archive.
const indexBytes = execFileSync('git',['ls-files','--format=%(objectsize)'],{encoding:'utf8'})
  .trim().split(/\s+/).reduce((n,size)=>n+Number(size),0)
console.log({indexBytes,siteBytes:bytes([...files]),files:files.size,shell:shell.length})
if (process.argv.includes('--copy')) {
  fs.mkdirSync('output',{recursive:true})
  const dir = fs.mkdtempSync('output/site-')
  for (const f of files) {
    const dest = path.join(dir,f)
    fs.mkdirSync(path.dirname(dest),{recursive:true})
    fs.copyFileSync(f,dest,fs.constants.COPYFILE_EXCL)
  }
  console.log(dir)
}
