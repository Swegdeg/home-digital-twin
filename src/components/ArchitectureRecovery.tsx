import {useEffect,useState} from 'react'
import {architectureDiff,sameWalls,stableJson,type ArchitectureSnapshot,type ArchitectureRevision} from '../persistence/architectureRepository'
import {wallLength,type ArchWall} from '../model/architecture'

export function ArchitecturePreview({before,walls}:{before:ArchWall[];walls:ArchWall[]}) {
  const diff=architectureDiff(before,walls)
  return <details><summary>Preview: {walls.length} walls · {diff.added} added · {diff.changed} changed · {diff.removed} removed</summary>
    <p>Scan-local meters; verification status is unchanged. Review geometry and finishes before applying.</p>
    <div style={{maxHeight:240,overflow:'auto'}}>{walls.map(w=><p key={w.id}><strong>{w.id.slice(0,12)}</strong> · {w.level}<br/>
      ({w.x.toFixed(2)}, {w.z.toFixed(2)}) → ({w.endX.toFixed(2)}, {w.endZ.toFixed(2)}) · length {wallLength(w).toFixed(2)} m · height {w.height.toFixed(2)} m · thickness {w.thickness.toFixed(3)} m · {w.openings.length} openings
      {(w.surfaces?.a?.paint||w.surfaces?.b?.paint)&&<span> · finishes A: {w.surfaces?.a?.paint?.name||'unchanged/unassigned'}; B: {w.surfaces?.b?.paint?.name||'unchanged/unassigned'}</span>}</p>)}</div>
  </details>
}
function RecoveryDraft({draft,snapshot,busy,onSave,onDiscard}:{draft:ArchitectureRevision;snapshot:ArchitectureSnapshot;busy:boolean;onSave:(walls:ArchWall[],options?:{resolve?:boolean;draftId?:string})=>Promise<boolean>;onDiscard:(id:string)=>Promise<void>}) {
  const [reviewed,setReviewed]=useState(false)
  useEffect(()=>{setReviewed(false)},[snapshot.token])
  const changed=snapshot.conflict||!sameWalls(draft.legacyBase,snapshot.legacy)||stableJson([...draft.parents].sort())!==stableJson(snapshot.heads.map(h=>h.id).sort())
  return <article style={{padding:10,border:'1px solid var(--line)',borderRadius:10}}>
    <strong>Recovery draft · {new Date(draft.createdAt).toLocaleString()}</strong>
    <ArchitecturePreview before={snapshot.walls} walls={draft.walls}/>
    {changed&&<><p>Saved architecture changed since this draft. Applying it creates a reviewed resolution; all saved versions remain in history.</p><label><input type="checkbox" checked={reviewed} onChange={e=>setReviewed(e.target.checked)}/> I reviewed the differences and want to use this draft.</label></>}
    <button disabled={busy||(changed&&!reviewed)} onClick={()=>void onSave(draft.walls,{resolve:snapshot.conflict,draftId:draft.id})}>{changed?'Recover reviewed draft':'Recover draft'}</button>
    <button disabled={busy} onClick={()=>{if(window.confirm('Discard this recovery draft? Saved versions will not be removed.'))void onDiscard(draft.id)}}>Discard recovery draft</button>
  </article>
}
export default function ArchitectureRecovery({snapshot,busy,onSave,onDiscard}:{snapshot:ArchitectureSnapshot|null;busy:boolean;onSave:(walls:ArchWall[],options?:{resolve?:boolean;draftId?:string})=>Promise<boolean>;onDiscard:(id:string)=>Promise<void>}) {
  if(!snapshot)return null
  return <div style={{display:'grid',gap:8}}>
    {snapshot.pending.map(draft=><RecoveryDraft key={draft.id} draft={draft} snapshot={snapshot} busy={busy} onSave={onSave} onDiscard={onDiscard}/>)}
    {snapshot.conflict&&<section role="alert"><h3>Review conflicting saved architecture</h3><p>No saved version has been overwritten. Choose a version only after reviewing it. A resolution preserves every earlier revision.</p>
      {snapshot.heads.map(head=><article key={head.id}><strong>Saved version {head.id.slice(0,8)} · {new Date(head.createdAt).toLocaleString()}</strong><ArchitecturePreview before={snapshot.legacy} walls={head.walls}/><button disabled={busy} onClick={()=>void onSave(head.walls,{resolve:true})}>Resolve using version {head.id.slice(0,8)}</button></article>)}
      <ArchitecturePreview before={snapshot.heads[0]?.walls||[]} walls={snapshot.legacy}/><button disabled={busy} onClick={()=>void onSave(snapshot.legacy,{resolve:true})}>Resolve using legacy architecture</button>
    </section>}
    {!!snapshot.revisions.length&&<details><summary>Saved architectural history ({snapshot.revisions.length} versions)</summary><p>Restoring creates a new version. History is private and is retained.</p>
      {[...snapshot.revisions].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).map(revision=><article key={revision.id} style={{padding:'8px 0'}}><strong>{new Date(revision.createdAt).toLocaleString()} · {revision.id.slice(0,8)}</strong><ArchitecturePreview before={snapshot.walls} walls={revision.walls}/><button disabled={busy||snapshot.conflict||sameWalls(snapshot.walls,revision.walls)} onClick={()=>void onSave(revision.walls)}>Restore version {revision.id.slice(0,8)}</button></article>)}
    </details>}
  </div>
}
