import {parseWalls,type ArchWall} from '../model/architecture'
import {parseRevision,revisionHeads,sameWalls,stableJson,type ArchitectureRevision,type ArchitectureSnapshot} from './architectureRepository'

export const architectureBackupLimit=50*1024*1024
export type ArchitectureBackup={
  kind:'home-digital-twin-architecture';schemaVersion:1;scope:string;exportedAt:string
  legacy:ArchWall[];revisions:ArchitectureRevision[];pending:ArchitectureRevision[]
  heads:string[];walls:ArchWall[]
}
export function createArchitectureBackup(snapshot:ArchitectureSnapshot,includeHistory=true):ArchitectureBackup {
  // A snapshot-only backup makes the current walls its standalone baseline.
  const value:ArchitectureBackup={kind:'home-digital-twin-architecture',schemaVersion:1,scope:snapshot.scope,exportedAt:new Date().toISOString(),
    legacy:includeHistory?snapshot.legacy:snapshot.walls,revisions:includeHistory?snapshot.revisions:[],pending:includeHistory?snapshot.pending:[],heads:includeHistory?snapshot.heads.map(r=>r.id):[],walls:snapshot.walls}
  return parseArchitectureBackup(JSON.parse(JSON.stringify(value)),snapshot.scope)
}
export function parseArchitectureBackup(input:unknown,scope:string):ArchitectureBackup {
  const fail=()=>new Error('Invalid architectural backup or different owner/scan. No stored records were changed.')
  if(!input||typeof input!=='object'||Array.isArray(input))throw fail()
  const v=input as Record<string,unknown>
  if(v.kind!=='home-digital-twin-architecture'||v.schemaVersion!==1||v.scope!==scope||typeof v.exportedAt!=='string'||!Number.isFinite(Date.parse(v.exportedAt))||!Array.isArray(v.revisions)||!Array.isArray(v.pending)||!Array.isArray(v.heads)||!v.heads.every(id=>typeof id==='string'))throw fail()
  try{
    const legacy=parseWalls(v.legacy),walls=parseWalls(v.walls)
    const revisions=v.revisions.map(r=>parseRevision(r,scope)),pending=v.pending.map(r=>parseRevision(r,scope))
    const heads=revisionHeads(revisions)
    const savedIds=new Set(revisions.map(r=>r.id))
    if(pending.some(r=>r.parents.some(id=>!savedIds.has(id))))throw fail()
    if(new Set(pending.map(r=>r.id)).size!==pending.length||stableJson([...v.heads].sort())!==stableJson(heads.map(h=>h.id).sort()))throw fail()
    const conflicting=heads.length>1||heads.some(r=>!sameWalls(r.legacyBase,legacy))
    if(!sameWalls(walls,!conflicting&&heads.length===1?heads[0].walls:legacy))throw fail()
    return input as ArchitectureBackup
  }catch{throw fail()}
}
export function backupChoices(backup:ArchitectureBackup):{id:string;label:string;walls:ArchWall[]}[] {
  return [
    {id:'current',label:'Current snapshot from backup',walls:backup.walls},
    {id:'legacy',label:'Legacy baseline from backup',walls:backup.legacy},
    ...backup.revisions.map(r=>({id:'version-'+r.id,label:'Saved '+new Date(r.createdAt).toLocaleString()+' · '+r.id.slice(0,8),walls:r.walls})),
    ...backup.pending.map(r=>({id:'draft-'+r.id,label:'Recovery draft '+new Date(r.createdAt).toLocaleString()+' · '+r.id.slice(0,8),walls:r.walls})),
  ]
}
