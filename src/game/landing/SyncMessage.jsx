import {useState,useEffect} from 'react'
import {issue} from './expedition'
export default function SyncMessage(){
  const [error,setError]=useState(()=>issue()?.message)
  useEffect(()=>{
    const fn=e=>setError(e.detail)
    window.addEventListener('isle:sync',fn)
    return ()=>window.removeEventListener('isle:sync',fn)
  },[])
  if(!error) return null
  return <aside role="alert" style={{position:'fixed',zIndex:99999,top:12,left:'50%',transform:'translateX(-50%)',background:'#271f18',color:'#ffe4ac',padding:'12px 18px',border:'1px solid #b59b68',borderRadius:8}}>
    Expedition sync paused. {error} <button onClick={()=>location.reload()}>Reload and retry</button>
  </aside>
}
