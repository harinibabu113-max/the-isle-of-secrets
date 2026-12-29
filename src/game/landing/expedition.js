// One same-origin, protected server cookie per browser. Never store the cookie in JS.
import { useLayoutEffect } from 'react'
let session, live, pending = Promise.resolve(), pendingCount = 0
const snapshots = new Map()
let fault = null
function show(error) {
  fault = error
  window.dispatchEvent(new CustomEvent('isle:sync', {detail: error?.message || ''}))
}
export function warn(error) { show(error) }
export function issue() { return fault }
async function request(path, method='GET', body, expected=session) {
  const headers = {}
  if (body) headers['Content-Type']='application/json'
  if (expected) headers['X-Expedition']=expected
  const r=await fetch('/api/'+path,{
    method,headers,credentials:'same-origin',cache:'no-store',
    body:body ? JSON.stringify(body) : undefined,
    signal:AbortSignal.timeout(12000)
  })
  if (r.status===404 && path==='GameSession/continue') return null
  if (!r.ok) {
    const msg=await r.text()
    let reason
    try { const d=JSON.parse(msg); reason=d.missing?.join(', ') || d.message || d.title } catch { reason=msg.slice(0,100) }
    throw Object.assign(Error(path+' ('+r.status+') '+(reason||'Check the game server.')), {status:r.status})
  }
  return r.json()
}
const queueKey=()=> 'isle:unsent:'+session
let jobs=[], running=false, switching=false
function storeJobs(){
  try {
    if (jobs.length) localStorage.setItem(queueKey(), JSON.stringify(jobs))
    else localStorage.removeItem(queueKey())
  } catch { /* in-memory queue remains usable */ }
}
// A completed checkpoint cannot be replayed. Preserve an inactive, unfinished
// checkpoint separately instead of letting it block the current expedition.
function obsolete(job, state) {
  if (job.path!=='Save' || job.method!=='PUT' || state?.gameSessionId!==session) return false
  const n=Number(job.body?.levelNumber)
  const level=state.levels.find(l=>l.levelNumber===n)
  if (!level) return false
  if (level.isCompleted) return true
  if (n===state.currentLevel || !level.isUnlocked || !Number.isInteger(state.currentLevel)) return false
  const key='isle:inactive:'+session+':'+n
  const entries=JSON.parse(localStorage.getItem(key)||'[]')
  const data=JSON.stringify(job)
  if (!entries.includes(data)) localStorage.setItem(key,JSON.stringify([...entries,data]))
  return true
}
async function send(job) {
  try {
    return await request(job.path,job.method,job.body)
  } catch(error) {
    if (job.path!=='Save' || error.status!==409) throw error
    // The server may have advanced in another tab after the initial restore.
    const current=await request('GameSession/continue')
    if (!current || !obsolete(job,current)) throw error
    return {}
  }
}
function drain(){
  if (switching || running || !jobs.length) return pending
  running=true
  pending=(async()=>{
    try {
      while (jobs.length) {
        const job=jobs[0]
        const response=await send(job)
        if(job.mustSolve && !response.isSolved) throw Error('Answer could not be verified. Reload the expedition.')
        jobs.shift()
        storeJobs()
      }
      show(null)
    } catch(error){show(error)}
    finally{running=false}
  })()
  return pending
}
function enqueue(path,body,method='PUT',mustSolve=false) {
  const job={path,body,method,mustSolve}
  jobs.push(job)
  storeJobs()
  drain()
}
export async function flush(){
  await drain()
  if (jobs.length) throw fault || Error('Save pending')
}
window.addEventListener('online',drain)
window.addEventListener('beforeunload',e=>{
  if (jobs.length || pendingCount) { e.preventDefault(); e.returnValue=true }
})
export async function restore(){
  const state=await request('GameSession/continue','GET',null,null)
  if (!state) return null
  session=state.gameSessionId
  try { jobs=JSON.parse(localStorage.getItem(queueKey())||'[]') } catch {jobs=[]}
  const remaining=jobs.filter(job=>!obsolete(job,state))
  if (remaining.length!==jobs.length) {
    jobs=remaining
    storeJobs()
  }
  if (jobs.length){
    await flush()
    return restore()
  }
  snapshots.clear()
  for (const l of state.levels) {
    if (l.checkpointData) snapshots.set(l.levelNumber,JSON.parse(l.checkpointData))
  }
  return state.selectedCharacter ? state.game : null
}
export async function start(hero){
  // Explicit New Expedition must never retry a previous expedition's rejected jobs.
  // Let an in-flight write settle. Keep unsent jobs under the previous session key.
  if (switching) throw Error('An expedition is already starting.')
  switching=true
  try {
    await pending
    if (jobs.length) {
      // Refuse to lose unsaved work if browser storage is unavailable.
      localStorage.setItem(queueKey(),JSON.stringify(jobs))
    }
    const fresh=await request('GameSession/start','POST',null,null)
    if (!fresh.gameSessionId || fresh.gameSessionId===session) throw Error('Expected a new expedition.')
    jobs=[]
    session=fresh.gameSessionId
    snapshots.clear()
    live=null
    show(null)
  } finally { switching=false }
  enqueue('GameSession/select-character',{selectedCharacter:hero})
  await flush()
}
export function intro(){enqueue('GameSession/intro-complete')}
export async function enter(n,completed){
  live=null
  await flush()
  const l=await request('Level/enter/'+n)
  if (!completed && !l.isCompleted) {
    if(l.checkpointData) snapshots.set(n,JSON.parse(l.checkpointData))
    live=n
  }
}
export function leave(){ live=null }
export function checkpoint(n){
  return live===n ? snapshots.get(n)||{} : {}
}
export function save(n,state,extra={}){
  if(live!==n) return
  const previous=snapshots.get(n)
  if (JSON.stringify(state)===JSON.stringify(previous)) return
  snapshots.set(n,state)
  const resetRoom=(n===3||n===4)&&previous?.seed!=null&&previous.seed!==state.seed
  enqueue('Save',{levelNumber:n,checkpointData:resetRoom?{...state,resetRoom:true}:state,...extra})
}
export function useCheckpoint(n,state,extra){
  useLayoutEffect(()=>{save(n,state,extra)},[n,state,extra])
}
export function attempt(n,puzzleId,answer,correct){
  if(live!==n || !String(answer).trim() || String(answer).length>512) return
  enqueue('Puzzle/verify',{levelNumber:n,puzzleId,answer:String(answer)},'POST',correct)
}
export function hint(n,stage,count){
  if(live===n) enqueue('Save',{levelNumber:n,puzzles:[{puzzleId:'stage'+stage,hintsUsed:count}]})
}
export async function verify(n,stage,answer,practice){
  if(live!==n) return practice()
  if(!String(answer).trim() || String(answer).length>512) return false
  pendingCount++
  try {
    await flush()
    const r=await request('Puzzle/verify','POST',{levelNumber:n,puzzleId:'stage'+stage,answer:String(answer)})
    return r.isSolved
  } catch(error){show(error);return false}
  finally{pendingCount--}
}
export async function complete(n) {
  if(live!==n) return
  // Stop new checkpoint writes before the server advances the active level.
  live=null
  pendingCount++
  try {
    await flush()
    await request('Level/complete','PUT',{levelNumber:n})
  } catch(error) {
    live=n
    throw error
  } finally { pendingCount-- }
}
