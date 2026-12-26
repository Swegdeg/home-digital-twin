import {useEffect,useRef,useState} from 'react'
import {BUCKET,supabase} from '../supabase'
import type {ArchWall} from '../model/architecture'
import {scanFingerprint} from './scanFingerprint'
import {ArchitectureConflict,ArchitectureRepository,type ArchitectureSnapshot,type ArchitectureRevision} from './architectureRepository'

type Phase='loading'|'saved'|'saving'|'error'|'conflict'
const empty:ArchWall[]=[]
export function useArchitectureStore(blob:Blob) {
  const [snapshot,setSnapshot]=useState<ArchitectureSnapshot|null>(null)
  const [phase,setPhase]=useState<Phase>('loading')
  const [notice,setNotice]=useState('Loading private architecture…')
  const [generation,setGeneration]=useState(0)
  const [retry,setRetry]=useState(0)
  const repo=useRef<ArchitectureRepository|null>(null)
  const current=useRef<ArchitectureSnapshot|null>(null)
  const epoch=useRef(0),busy=useRef(false)
  const accept=(next:ArchitectureSnapshot)=>{
    current.current=next;setSnapshot(next)
    setPhase(next.conflict?'conflict':'saved')
    setNotice(next.conflict?'Saved versions differ. Review and resolve the conflict before editing.':next.pending.length?'A private recovery draft is available. Review it before continuing.':'Architecture saved privately')
  }
  useEffect(()=>{
    const active=++epoch.current
    repo.current=null;current.current=null;busy.current=true;setSnapshot(null);setPhase('loading')
    void(async()=>{
      try{
        const {data,error}=await supabase.auth.getUser()
        if(error||!data.user)throw Error('Sign in again to load architecture')
        const owner=data.user.id,scope=owner+'/surveys/'+await scanFingerprint(blob)
        const store=new ArchitectureRepository(supabase.storage.from(BUCKET),scope,async()=>{
          const auth=await supabase.auth.getUser()
          if(auth.error||auth.data.user?.id!==owner)throw Error('Sign in again; the architecture owner changed')
        })
        if(epoch.current!==active)return
        repo.current=store
        const next=await store.load()
        if(epoch.current!==active)return
        repo.current=store;accept(next);setGeneration(v=>v+1)
      }catch(error){if(epoch.current===active){setPhase('error');setNotice('Architecture load failed: '+String(error))}}
      finally{if(epoch.current===active)busy.current=false}
    })()
    return()=>{epoch.current++}
  },[blob,retry])
  const refresh=async()=>{
    if(busy.current)return
    if(!repo.current){setRetry(v=>v+1);return}
    const active=epoch.current;busy.current=true;setPhase('loading')
    try{const next=await repo.current.load();if(epoch.current===active){const changed=next.token!==current.current?.token;accept(next);if(changed)setGeneration(v=>v+1)}}
    catch(error){if(epoch.current===active){setPhase('error');setNotice('Architecture refresh failed: '+String(error))}}
    finally{if(epoch.current===active)busy.current=false}
  }
  const save=async(walls:ArchWall[],options:{resolve?:boolean;draftId?:string}={}):Promise<boolean>=>{
    if(!repo.current||!current.current||busy.current)return false
    const active=epoch.current;busy.current=true;setPhase('saving');setNotice('Saving recovery draft privately…')
    let queued:ArchitectureRevision|undefined
    try{
      const next=await repo.current.save(walls,current.current,{...options,onQueued:record=>{
        queued=record
        if(epoch.current===active)setNotice('Recovery draft stored privately. Committing architecture…')
      }})
      if(epoch.current!==active)return false
      accept(next);return true
    }catch(error){
      if(epoch.current===active){
        if(error instanceof ArchitectureConflict){accept(error.snapshot)}
        else{
          if(queued&&current.current){const next={...current.current,pending:[...current.current.pending.filter(r=>r.id!==queued!.id),queued]};current.current=next;setSnapshot(next)}
          setPhase('error')
          setNotice(queued?'Save interrupted. Your recovery draft is stored privately; review or retry it.':'Save could not confirm a private recovery draft. Keep this page open and retry. '+String(error))
        }
      }
      return false
    }finally{if(epoch.current===active)busy.current=false}
  }
  const discard=async(id:string)=>{
    if(!repo.current||busy.current)return
    const active=epoch.current;busy.current=true
    try{await repo.current.discard(id);const next=await repo.current.load();if(epoch.current===active)accept(next)}
    catch(error){if(epoch.current===active){setPhase('error');setNotice('Recovery draft could not be discarded: '+String(error))}}
    finally{if(epoch.current===active)busy.current=false}
  }
  // Reconcile on returning to this tab, without touching in-progress local form drafts.
  const refreshRef=useRef(refresh);refreshRef.current=refresh
  useEffect(()=>{const focus=()=>{void refreshRef.current()};window.addEventListener('focus',focus);return()=>window.removeEventListener('focus',focus)},[])
  return {snapshot,phase,notice,generation,walls:snapshot?.walls||empty,canEdit:!!snapshot&&!snapshot.conflict&&phase!=='loading'&&phase!=='saving',save,refresh,discard}
}
