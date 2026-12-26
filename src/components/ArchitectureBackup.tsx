import {useEffect,useState} from 'react'
import type {ArchWall} from '../model/architecture'
import type {ArchitectureSnapshot} from '../persistence/architectureRepository'
import {architectureBackupLimit,backupChoices,createArchitectureBackup,parseArchitectureBackup,type ArchitectureBackup as Backup} from '../persistence/architectureBackup'
import {ArchitecturePreview} from './ArchitectureRecovery'

export default function ArchitectureBackup({snapshot,busy,onRestore}:{snapshot:ArchitectureSnapshot|null;busy:boolean;onRestore:(walls:ArchWall[])=>Promise<boolean>}) {
  const [backup,setBackup]=useState<Backup|null>(null)
  const [choice,setChoice]=useState('current')
  const [reviewed,setReviewed]=useState(false)
  const [includeHistory,setIncludeHistory]=useState(true)
  const [notice,setNotice]=useState('')
  const [reading,setReading]=useState(false)
  useEffect(()=>{setReviewed(false)},[snapshot?.token])
  if(!snapshot)return null
  const choices=backup?backupChoices(backup):[]
  const selected=choices.find(c=>c.id===choice)
  return <details><summary>Architectural backup and restore</summary>
    <p>Contains private architectural geometry and finishes, not scans, photos, surveys or other property records. Keep downloaded files private. Restore appends one selected snapshot as a new version; it does not merge an entire imported history.</p>
    <label><input type="checkbox" checked={includeHistory} onChange={e=>setIncludeHistory(e.target.checked)}/> Include saved history and recovery drafts</label>
    <button disabled={busy||reading} onClick={()=>{
      try{
        const blob=new Blob([JSON.stringify(createArchitectureBackup(snapshot,includeHistory),null,2)],{type:'application/json'})
        if(blob.size>architectureBackupLimit)throw Error('Backup exceeds the 50 MB restore limit. Export the current snapshot without history.')
        const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='private-architecture-backup.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
        setNotice('Private architectural backup downloaded.')
      }catch(error){setNotice(String(error))}
    }}>Download architectural backup</button>
    <label>Preview architectural backup<input type="file" accept=".json,application/json" disabled={busy||reading} onChange={async event=>{
      const file=event.target.files?.[0];event.target.value='';if(!file)return
      setBackup(null);setReviewed(false);setReading(true)
      try{
        if(file.size>architectureBackupLimit)throw Error('Backup exceeds the 50 MB restore limit')
        const parsed=parseArchitectureBackup(JSON.parse(await file.text()),snapshot.scope)
        setBackup(parsed);setChoice('current');setNotice('Backup validated. Select a snapshot, preview it and review before restoring.')
      }catch(error){setNotice(String(error))}finally{setReading(false)}
    }}/></label>
    {backup&&selected&&<section><label>Snapshot to restore<select value={choice} onChange={e=>{setChoice(e.target.value);setReviewed(false)}}>{choices.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</select></label>
      <ArchitecturePreview before={snapshot.walls} walls={selected.walls}/>
      <label><input type="checkbox" checked={reviewed} onChange={e=>setReviewed(e.target.checked)}/> I reviewed this backup snapshot and want to restore it as a new version.</label>
      <button disabled={!reviewed||busy||reading||snapshot.conflict} onClick={async()=>{if(await onRestore(selected.walls)){setBackup(null);setReviewed(false);setNotice('Backup snapshot restored as a new private version. Earlier versions are retained.')}}}>Restore backup snapshot</button>
      {snapshot.conflict&&<p>Resolve the current saved-version conflict before restoring a backup.</p>}
      <button disabled={busy} onClick={()=>{setBackup(null);setReviewed(false)}}>Cancel backup preview</button>
    </section>}
    {notice&&<p role="status">{notice}</p>}
  </details>
}
