// Isolated test double. Excluded from the deployable package under tools/.
// Email and password are ignored. The local preview has only a demo identity.
const name='hb.tour.fixture'
const store=()=>JSON.parse(localStorage.getItem(name)||'{}')
const put=data=>localStorage.setItem(name,JSON.stringify(data))
const controls=()=>window.rankTest||{}
function user(){return {uid:'local-demo-baker'}}
export function initializeApp(){}
export function getAuth(){return {currentUser:sessionStorage.getItem(name)?user():null}}
export function onAuthStateChanged(a,callback){a.notify=callback;callback(a.currentUser)}
export async function signInWithEmailAndPassword(a){
 if(controls().authError)throw {code:'auth/invalid-credential'}
 sessionStorage.setItem(name,'1');a.currentUser=user();a.notify(a.currentUser)
 return {user:a.currentUser}
}
export const createUserWithEmailAndPassword=signInWithEmailAndPassword
export async function signOut(a){sessionStorage.removeItem(name);a.currentUser=null;a.notify(null)}
export function getFirestore(){return {}}
export const serverTimestamp=()=>Date.now()
export const doc=(db,...path)=>path.join('/')
export const collection=doc
export const where=(field,op,value)=>({field,op,value})
export const orderBy=field=>({field})
export const limit=n=>({n})
export const query=(path,...parts)=>Object.assign({path},...parts)
const snap=(path,data)=>({id:path.split('/').pop(),exists:()=>!!data,data:()=>data})
export async function getDoc(path){return snap(path,store()[path])}
export async function getDocFromServer(path){
 const options=controls()
 if(options.offline)throw Error('unavailable')
 const d=await getDoc(path)
 if(!path.startsWith('profiles/'))return d
 if(options.missing)return snap(path,null)
 if(options.cached)d.metadata={fromCache:true}
 if(options.stranger)d.id='someone-else'
 if(options.hold)await new Promise(resolve=>window.continueRank=resolve)
 return d
}
export async function getDocs(q){
 const docs=Object.entries(store()).filter(([key])=>key.startsWith(q.path+'/')).map(([key,data])=>snap(key,data))
 if(q.path==='profiles')for(let i=0;i<(controls().ahead||0);i++)
  docs.push(snap('profiles/test'+i,{nick:'Test '+i,score:100000-i,tier:1}))
 return {docs:docs.sort((a,b)=>b.data()[q.field]-a.data()[q.field]).slice(0,q.n||50)}
}
export async function getCountFromServer(q){
 const k=typeof q==='string'?{path:q}:q
 const rows=Object.entries(store()).filter(([key,row])=>key.startsWith(k.path+'/')&&(!k.op||row[k.field]>k.value))
 const count=rows.length+(controls().ahead||0)
 return {data:()=>({count})}
}
export async function runTransaction(db,work){
 const rows=store(),before=JSON.stringify(rows)
 const result=await work({
  get:async key=>snap(key,rows[key]),
  set:(key,value)=>{rows[key]=value},
  delete:key=>{delete rows[key]}
 })
 if(controls().deny)throw {code:'permission-denied'}
 if(before!==JSON.stringify(store()))throw Error('concurrent write')
 put(rows)
 return result
}
