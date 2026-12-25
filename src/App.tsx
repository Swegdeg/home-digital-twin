import { Component, lazy, Suspense, type ReactNode, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { Box, Home, Layers, LockKeyhole, LogOut, Menu, Upload, ShieldCheck, AlertTriangle, X } from 'lucide-react'
import { BUCKET, supabase } from './supabase'
const Viewer=lazy(()=>import('./Viewer'))
import {validateGlb} from './model/glbValidation'
class ViewerBoundary extends Component<{children:ReactNode},{error:string}>{state={error:''};static getDerivedStateFromError(error:unknown){return {error:String(error)}}render(){return this.state.error?<section className="viewer-wrap" style={{padding:24}}><h2>Model viewer could not start</h2><p>{this.state.error}</p><p>Your stored scan has not been changed. Try reopening the model or check browser WebGL settings.</p><button className="primary" onClick={()=>this.setState({error:''})}>Retry viewer</button></section>:this.props.children}}

import {loadPaintCatalog,savePaintCatalog,type PaintColor} from './paintCatalog'
function MaterialsLibrary(){const [rows,setRows]=useState<PaintColor[]>([]);const [query,setQuery]=useState('');const [brand,setBrand]=useState('All');const [status,setStatus]=useState('Loading catalog…');const [ready,setReady]=useState(false);const [page,setPage]=useState(0);useEffect(()=>{let live=true;loadPaintCatalog().then(r=>{if(live){setRows(r);setStatus('');setReady(true)}}).catch(e=>{if(live)setStatus(String(e))});return()=>{live=false}},[]);const matches=rows.filter(p=>(brand==='All'||p.brand===brand)&&(p.name+' '+p.code).toLowerCase().includes(query.toLowerCase()));return <section className="viewer-wrap survey-form" style={{padding:20,display:'grid',gap:12}}><h2>Materials library</h2><small>{rows.length} privately cached paint colors</small><label>Import paint catalog<input disabled={!ready} type="file" accept=".json,application/json" onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;setReady(false);setStatus('Importing…');void(async()=>{try{const r=await savePaintCatalog([...rows,...JSON.parse(await f.text())]);setRows(r);setPage(0);setStatus('Catalog saved privately')}catch(e){setStatus(String(e))}finally{setReady(true)}})()}}/></label><label>Manufacturer<select value={brand} onChange={e=>{setBrand(e.target.value);setPage(0)}}>{['All','Sherwin-Williams','Valspar'].map(b=><option key={b}>{b}</option>)}</select></label><label>Search colors<input value={query} onChange={e=>{setQuery(e.target.value);setPage(0)}} placeholder="Name or color code"/></label><small role="status">{status}</small><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(135px,1fr))',gap:10}}>{matches.slice(page*48,page*48+48).map(p=><div key={p.brand+p.code} style={{border:'1px solid #40566a',borderRadius:10,overflow:'hidden'}}><div style={{height:76,background:p.hex}}/><div style={{padding:10}}><strong>{p.name}</strong><small style={{display:'block'}}>{p.brand} · {p.code}</small><small>{p.hex}{p.lrv!==undefined?' · LRV '+p.lrv:''}</small></div></div>)}</div><small>{matches.length} matches · Page {page+1} of {Math.max(1,Math.ceil(matches.length/48))}</small><div style={{display:'flex',gap:10}}><button disabled={page===0} onClick={()=>setPage(p=>p-1)}>Previous</button><button disabled={(page+1)*48>=matches.length} onClick={()=>setPage(p=>p+1)}>Next</button></div></section>}

type Issue = {id:string; title:string; room:string; priority:string; status:string; notes:string}
function IssueRegister({uid}:{uid:string}) {
  const [items,setItems]=useState<Issue[]>([])
  const [draft,setDraft]=useState<Issue>({id:'',title:'',room:'',priority:'Medium',status:'Open',notes:''})
  const [ready,setReady]=useState(false)
  const [notice,setNotice]=useState('Loading issues…')
  const [saving,setSaving]=useState(false)
  const folder=uid+'/surveys/issues'
  useEffect(()=>{
    let live=true
    void (async()=>{
      try{
        const bucket=supabase.storage.from(BUCKET)
        const all:Issue[]=[]
        for(let offset=0;;offset+=100){
          const result=await bucket.list(folder,{limit:100,offset})
          if(result.error)throw result.error
          for(const file of result.data.filter(x=>x.name.endsWith('.json'))){
            const d=await bucket.download(folder+'/'+file.name)
            if(d.error)throw d.error
            all.push(JSON.parse(await d.data.text()))
          }
          if(result.data.length<100)break
        }
        if(live){setItems(all);setReady(true);setNotice('')}
      }catch(e){if(live)setNotice('Unable to load issues: '+String(e instanceof Error?e.message:e))}
    })()
    return ()=>{live=false}
  },[folder])
  const save=async(e:FormEvent)=>{
    e.preventDefault()
    if(!ready||saving||!draft.title.trim()||!draft.room.trim())return
    setSaving(true)
    const record={...draft,id:draft.id||crypto.randomUUID()}
    try{
      const result=await supabase.storage.from(BUCKET).upload(folder+'/'+record.id+'.json',new Blob([JSON.stringify(record)],{type:'application/json'}),{upsert:true,contentType:'application/json'})
      if(result.error)throw result.error
      setItems(old=>[...old.filter(x=>x.id!==record.id),record])
      setDraft({id:'',title:'',room:'',priority:'Medium',status:'Open',notes:''})
      setNotice('Issue saved privately.')
    }catch(e){setNotice('Save failed: '+String(e instanceof Error?e.message:e))}
    finally{setSaving(false)}
  }
  return <section className="viewer-wrap survey-form" style={{padding:16,display:'grid',gap:12}}>
    <h2>Property issue register</h2>
    <p>{items.filter(x=>x.status!=='Resolved').length} unresolved issues</p>
    {items.map(item=><div key={item.id} style={{borderTop:'1px solid #40566a',padding:'12px 0'}}><strong>{item.title}</strong><p>{item.room} · {item.priority} · {item.status}</p><p>{item.notes}</p><button onClick={()=>setDraft(item)} disabled={saving}>Edit issue</button></div>)}
    <form onSubmit={save} style={{display:'grid',gap:10}}>
      <strong>{draft.id?'Edit issue':'New issue'}</strong>
      <label>Issue title<input required value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label>
      <label>Room / location<input required value={draft.room} onChange={e=>setDraft({...draft,room:e.target.value})}/></label>
      <label>Priority<select value={draft.priority} onChange={e=>setDraft({...draft,priority:e.target.value})}>{['Low','Medium','High','Urgent'].map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Status<select value={draft.status} onChange={e=>setDraft({...draft,status:e.target.value})}>{['Open','Inspection needed','Planned','In progress','Resolved'].map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Observations / next steps<textarea value={draft.notes} onChange={e=>setDraft({...draft,notes:e.target.value})}/></label>
      <button disabled={!ready||saving} type="submit">{saving?'Saving…':'Save issue'}</button>
      <button type="button" disabled={saving} onClick={()=>setDraft({id:'',title:'',room:'',priority:'Medium',status:'Open',notes:''})}>Clear form</button>
    </form><small role="status">{notice}</small>
  </section>
}
type SystemAsset = {id:string; title:string; room:string; system:string; status:string; notes:string}
function SystemsRegister({uid}:{uid:string}) {
  const [items,setItems]=useState<SystemAsset[]>([])
  const [draft,setDraft]=useState<SystemAsset>({id:'',title:'',room:'',system:'Electrical',status:'Unverified',notes:''})
  const [ready,setReady]=useState(false)
  const [notice,setNotice]=useState('Loading systems…')
  const [saving,setSaving]=useState(false)
  const folder=uid+'/surveys/systems'
  useEffect(()=>{
    let live=true
    void (async()=>{
      try{
        const bucket=supabase.storage.from(BUCKET)
        const all:SystemAsset[]=[]
        for(let offset=0;;offset+=100){
          const result=await bucket.list(folder,{limit:100,offset})
          if(result.error)throw result.error
          for(const file of result.data.filter(x=>x.name.endsWith('.json'))){
            const d=await bucket.download(folder+'/'+file.name)
            if(d.error)throw d.error
            all.push(JSON.parse(await d.data.text()))
          }
          if(result.data.length<100)break
        }
        if(live){setItems(all);setReady(true);setNotice('')}
      }catch(e){if(live)setNotice('Unable to load systems: '+String(e instanceof Error?e.message:e))}
    })()
    return ()=>{live=false}
  },[folder])
  const save=async(e:FormEvent)=>{
    e.preventDefault()
    if(!ready||saving||!draft.title.trim()||!draft.room.trim())return
    setSaving(true)
    const record={...draft,id:draft.id||crypto.randomUUID()}
    try{
      const result=await supabase.storage.from(BUCKET).upload(folder+'/'+record.id+'.json',new Blob([JSON.stringify(record)],{type:'application/json'}),{upsert:true,contentType:'application/json'})
      if(result.error)throw result.error
      setItems(old=>[...old.filter(x=>x.id!==record.id),record])
      setDraft({id:'',title:'',room:'',system:'Electrical',status:'Unverified',notes:''})
      setNotice('SystemAsset saved privately.')
    }catch(e){setNotice('Save failed: '+String(e instanceof Error?e.message:e))}
    finally{setSaving(false)}
  }
  return <section className="viewer-wrap survey-form" style={{padding:16,display:'grid',gap:12}}>
    <h2>Building systems inventory</h2>
    <p>{items.length} documented assets</p>
    {items.map(item=><div key={item.id} style={{borderTop:'1px solid #40566a',padding:'12px 0'}}><strong>{item.title}</strong><p>{item.room} · {item.system} · {item.status}</p><p>{item.notes}</p><button onClick={()=>setDraft(item)} disabled={saving}>Edit asset</button></div>)}
    <form onSubmit={save} style={{display:'grid',gap:10}}>
      <strong>{draft.id?'Edit asset':'New system asset'}</strong>
      <label>SystemAsset name / identifier<input required value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label>
      <label>Room / location<input required value={draft.room} onChange={e=>setDraft({...draft,room:e.target.value})}/></label>
      <label>Building system<select value={draft.system} onChange={e=>setDraft({...draft,system:e.target.value})}>{['Electrical','Plumbing','HVAC','Structural'].map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Status<select value={draft.status} onChange={e=>setDraft({...draft,status:e.target.value})}>{['Unverified','Observed','Professionally verified','Needs inspection'].map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Observed details / connections / inspection notes<textarea value={draft.notes} onChange={e=>setDraft({...draft,notes:e.target.value})}/></label>
      <button disabled={!ready||saving} type="submit">{saving?'Saving…':'Save asset'}</button>
      <button type="button" disabled={saving} onClick={()=>setDraft({id:'',title:'',room:'',system:'Electrical',status:'Unverified',notes:''})}>Clear form</button>
    </form><small role="status">{notice}</small>
  </section>
}
type Model = { name: string; path: string; size?: number }
function PropertyOverview({uid,models,onModel,onNavigate}:{uid:string;models:Model[];onModel:(m:Model)=>void;onNavigate:(p:string)=>void}){
 const [stats,setStats]=useState<{issues:number;open:number;systems:number;colors:number}|null>(null)
 const [status,setStatus]=useState('Loading private records…')
 useEffect(()=>{let live=true;const read=async(folder:string)=>{const rows:any[]=[];for(let offset=0;;offset+=100){const r=await supabase.storage.from(BUCKET).list(uid+'/surveys/'+folder,{limit:100,offset});if(r.error)throw r.error;for(const f of r.data.filter(x=>x.name.endsWith('.json'))){const d=await supabase.storage.from(BUCKET).download(uid+'/surveys/'+folder+'/'+f.name);if(d.error)throw d.error;rows.push(JSON.parse(await d.data.text()))}if(r.data.length<100)return rows}};void Promise.all([read('issues'),read('systems'),loadPaintCatalog()]).then(([i,a,c])=>{if(live){setStats({issues:i.length,open:i.filter(x=>x.status!=='Resolved').length,systems:a.length,colors:c.length});setStatus('')}}).catch(e=>{if(live)setStatus('Unable to load dashboard: '+String(e))});return()=>{live=false}},[uid])
 return <section style={{display:'grid',gap:20}}><div><span className="eyebrow">PROPERTY WORKSPACE</span><h2 style={{margin:'8px 0'}}>Your home at a glance</h2><small>Private records and existing-condition models</small></div><div className="info-row" style={{margin:0}}>{[[models.length,'Uploaded scans'],[stats?.open??'—','Unresolved issues'],[stats?.systems??'—','Documented systems'],[stats?.colors??'—','Cached paint colors']].map(([n,label])=><div key={label}><strong style={{fontSize:28}}>{n}</strong><span>{label}</span></div>)}</div><small role="status">{status}</small><section className="viewer-wrap" style={{padding:18}}><h3>Property models</h3>{models.length?models.map(m=><button className="model-link" key={m.path} onClick={()=>onModel(m)}><Box size={20}/><span>{m.name}</span></button>):<p>No scans uploaded yet.</p>}</section><section className="viewer-wrap" style={{padding:18}}><h3>Workspaces</h3>{[['model','Digital twin'],['issues','Property issues'],['systems','Building systems'],['materials','Materials library']].map(([p,l])=><button key={p} className="nav-item" onClick={()=>onNavigate(p)}>{l} ›</button>)}</section></section>
}
const MAX_BYTES = 50 * 1024 * 1024
export default function App() {
  const currentUser = useRef<string | null>(null)
  const modelRequest = useRef(0)
  const [session, setSession] = useState<Session | null>(null)
  const [booting, setBooting] = useState(true)
  const [allowed, setAllowed] = useState(false)
  const [checking, setChecking] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [models, setModels] = useState<Model[]>([])
  const [active, setActive] = useState<Model | null>(null)
  const [blob, setBlob] = useState<Blob | null>(null)
  const [overviewOpen,setOverviewOpen]=useState(true)
  const [materialsOpen,setMaterialsOpen]=useState(false)
  const [issuesOpen,setIssuesOpen]=useState(false)
  const [systemsOpen,setSystemsOpen]=useState(false)
  const [sidebar, setSidebar] = useState(false)
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      const id = next?.user.id ?? null
      if (currentUser.current !== id) {
        modelRequest.current++
        currentUser.current = id
        setAllowed(false); setChecking(Boolean(id)); setBlob(null); setActive(null); setModels([]); setMessage('')
      }
      setSession(next)
      setBooting(false)
    })
    return () => data.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    if (!session?.user?.id) { setChecking(false); return }
    let live = true
    setChecking(true)
    supabase.from('allowed_users').select('user_id').eq('user_id', session.user.id).maybeSingle()
      .then(({ data, error }) => {
        if (!live) return
        setAllowed(Boolean(data && !error))
        setChecking(false)
        if (error) setMessage('Security setup is incomplete. Apply the Supabase SQL setup before signing in.')
      })
    return () => { live = false }
  }, [session?.user?.id])
  useEffect(() => { if (allowed && session) void refresh() }, [allowed, session?.user?.id])
  async function refresh() {
    const id = (await supabase.auth.getUser()).data.user?.id
    if (!id) return
    const { data, error } = await supabase.storage.from(BUCKET).list(id, { limit: 100, sortBy: { column: 'name', order: 'asc' } })
    if (error) { setMessage('Unable to list models. Check the private storage bucket and security policies.'); return }
    if (currentUser.current !== id) return
    setModels((data || []).filter(f => f.name.toLowerCase().endsWith('.glb')).map(f => ({ name: f.name, path: id + '/' + f.name, size: f.metadata?.size })))
  }
  async function signIn(e: FormEvent) {
    e.preventDefault(); setBusy(true); setMessage('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setMessage('Unable to sign in. Check your credentials.')
    setBusy(false)
  }
  async function load(model: Model) {
    const request = ++modelRequest.current
    setMessage(''); setActive(model); setBlob(null);setOverviewOpen(false);setIssuesOpen(false);setSystemsOpen(false);setMaterialsOpen(false)
    const { data, error } = await supabase.storage.from(BUCKET).download(model.path)
    if (request !== modelRequest.current || currentUser.current !== model.path.split('/')[0]) return
    if (error || !data) { setMessage('Model could not be downloaded. Check storage permissions.'); return }
    setBlob(data)
    setSidebar(false)
  }
  async function upload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''
    if (!file.name.toLowerCase().endsWith('.glb')) { setMessage('Select a .glb model file.'); return }
    if (file.size > MAX_BYTES) { setMessage('Model exceeds the initial 50 MB limit.'); return }
    const userId = session?.user?.id
    if (!userId || !allowed) return
    setBusy(true); setMessage('')
    try { validateGlb(await file.arrayBuffer()) }
    catch(error) { setBusy(false); setMessage('Upload rejected: '+(error instanceof Error?error.message:String(error))); return }
    const safeName = file.name.replace(/[^a-zA-Z0-9_.-]/g, '_')
    const { error } = await supabase.storage.from(BUCKET).upload(userId + '/' + safeName, file, { contentType: 'model/gltf-binary', upsert: false })
    setBusy(false)
    if (error) { setMessage(error.message.includes('already exists') ? 'A model with that filename already exists. Rename your new version before uploading.' : 'Upload failed. Check Supabase Storage permissions and limits.'); return }
    setMessage('Model uploaded to private storage.')
    await refresh()
  }
  if (booting || (session && checking)) return <div className="splash"><Box size={42}/><p>Opening private workspace…</p></div>
  if (!session) return <main className="login"><div className="login-brand"><div className="brand-icon"><Home size={27}/></div><h1>Home Digital Twin</h1><p>Private property and renovation workspace</p></div><form className="login-card" onSubmit={signIn}><div className="login-top"><LockKeyhole size={23}/><h2>Private access</h2></div><p>Sign in with your authorized account to view your home.</p><label>Email<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required /></label><label>Password<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required /></label><button disabled={busy} type="submit" className="primary">{busy?'Signing in…':'Sign in securely'}</button>{message&&<p role="alert" className="error">{message}</p>}</form><footer><ShieldCheck size={15}/> Home models are stored privately, not on GitHub Pages.</footer></main>
  if (!allowed) return <main className="login"><div className="login-card"><ShieldCheck size={30}/><h2>Account authorization required</h2><p>Your account is signed in, but has not been added to the owner's allowlist. No home data has been loaded.</p>{message&&<p className="error">{message}</p>}<button className="primary" onClick={()=>supabase.auth.signOut()}>Sign out</button></div></main>
  return <div className="shell"><aside className={'sidebar '+(sidebar?'open':'')}><div className="side-head"><div className="side-brand"><div className="brand-icon small"><Home size={19}/></div><div><b>Home Digital Twin</b><small>Private workspace</small></div></div><button className="mobile-close" onClick={()=>setSidebar(false)} aria-label="Close navigation"><X size={20}/></button></div><div className="nav-section"><span className="eyebrow">WORKSPACE</span><button className={"nav-item "+(overviewOpen?"active":"")} onClick={()=>{setOverviewOpen(true);setIssuesOpen(false);setSystemsOpen(false);setMaterialsOpen(false);setSidebar(false)}}><Home size={18}/> Overview</button><button className={"nav-item "+(!overviewOpen&&!issuesOpen&&!systemsOpen&&!materialsOpen?"active":"")} onClick={()=>{setOverviewOpen(false);setIssuesOpen(false);setSystemsOpen(false);setMaterialsOpen(false);setSidebar(false)}}><Box size={18}/> Digital twin</button><button className={"nav-item "+(issuesOpen?"active":"")} onClick={()=>{setOverviewOpen(false);setIssuesOpen(true);setSystemsOpen(false);setMaterialsOpen(false);setSidebar(false)}}><AlertTriangle size={18}/> Issues and repairs</button><button className={"nav-item "+(systemsOpen?"active":"")} onClick={()=>{setOverviewOpen(false);setSystemsOpen(true);setIssuesOpen(false);setMaterialsOpen(false);setSidebar(false)}}><Layers size={18}/> Building systems</button><button className={"nav-item "+(materialsOpen?"active":"")} onClick={()=>{setOverviewOpen(false);setMaterialsOpen(true);setIssuesOpen(false);setSystemsOpen(false);setSidebar(false)}}><Layers size={18}/> Materials library</button><div className="section-heading" style={{padding:"18px 12px 6px"}}>SCAN MANAGEMENT</div></div><div className="side-models"><div className="section-heading"><span>YOUR MODELS</span><span>{models.length}</span></div>{models.length===0?<p className="empty">No models uploaded yet.</p>:models.map(m=><button key={m.path} className={'model-link '+(active?.path===m.path?'selected':'')} onClick={()=>void load(m)}><Box size={16}/><span title={m.name}>{m.name}</span></button>)}</div><div className="side-foot"><div className="account"><ShieldCheck size={16}/><span title={session.user.email}>{session.user.email}</span></div><button className="signout" onClick={()=>void supabase.auth.signOut()}><LogOut size={16}/> Sign out</button></div></aside>{sidebar&&<button className="scrim" onClick={()=>setSidebar(false)} aria-label="Close menu"/>}<main className="main"><header className="topbar"><button className="menu-button" onClick={()=>setSidebar(true)} aria-label="Open menu"><Menu size={23}/></button><div><h1>{overviewOpen?"Overview":materialsOpen?"Materials":systemsOpen?"Building systems":issuesOpen?"Property issues":"Digital Twin"}</h1><p>Private property workspace</p></div><label className={'upload '+(busy?'disabled':'')}><Upload size={17}/><span>{busy?'Uploading…':'Upload GLB'}</span><input aria-label="Upload a private GLB model" type="file" accept=".glb,model/gltf-binary" onChange={upload} disabled={busy}/></label></header><div className="content">{message&&<div role="status" className="notice"><AlertTriangle size={17}/>{message}<button onClick={()=>setMessage('')} aria-label="Dismiss notification"><X size={16}/></button></div>}{!overviewOpen&&!blob&&!materialsOpen&&!systemsOpen&&!issuesOpen&&<div className="page-intro"><div><span className="eyebrow">PROPERTY MODEL</span><h2>{active?.name||'Your home, in 3D'}</h2><p>Securely view your LiDAR scans and begin planning renovations.</p></div><div className="private-pill"><LockKeyhole size={15}/> Private access</div></div>}{overviewOpen?<PropertyOverview uid={session.user.id} models={models} onModel={m=>void load(m)} onNavigate={page=>{setOverviewOpen(false);setIssuesOpen(page==="issues");setSystemsOpen(page==="systems");setMaterialsOpen(page==="materials")}}/>:materialsOpen?<MaterialsLibrary/>:systemsOpen?<SystemsRegister uid={session.user.id}/>:issuesOpen?<IssueRegister uid={session.user.id}/>:blob&&active?<ViewerBoundary key={active.path}><Suspense fallback={<section className="viewer-wrap" role="status" style={{padding:24}}>Opening model workspace…</section>}><Viewer blob={blob} label={active.name}/></Suspense></ViewerBoundary>:<div className="blank"><div className="blank-icon"><Box size={38}/></div><h3>{active?'Loading model…':'Your first model belongs here'}</h3><p>{active?'Downloading your private scan.':'Upload your first-floor Polycam GLB scan to start exploring the house in 3D.'}</p><label className={'primary upload-big '+(busy?'disabled':'')}><Upload size={17}/> {busy?'Uploading…':'Upload first-floor GLB'}<input type="file" accept=".glb,model/gltf-binary" onChange={upload} disabled={busy}/></label></div>}{!overviewOpen&&!blob&&!materialsOpen&&!systemsOpen&&!issuesOpen&&<div className="info-row"><div><strong>Existing condition</strong><span>Scans are reference geometry, not verified measurements.</span></div><div><strong>Garage</strong><span>Incomplete — awaiting additional scan.</span></div><div><strong>Security</strong><span>Models are fetched only after authorization.</span></div></div>}</div></main></div>
}
