import {parseWalls, type ArchWall} from '../model/architecture'

export interface PrivateFiles {
  list(folder:string, options:{limit:number;offset:number}):Promise<{data:{name:string}[]|null;error:unknown}>
  download(path:string):Promise<{data:Blob|null;error:unknown}>
  upload(path:string, body:Blob, options:{upsert:false;contentType:string}):Promise<{error:unknown}>
  remove(paths:string[]):Promise<{error:unknown}>
}
export type ArchitectureRevision = {
  schemaVersion:1; id:string; scope:string; createdAt:string
  parents:string[]; legacyBase:ArchWall[]; walls:ArchWall[]
}
export type ArchitectureSnapshot = {
  scope:string;
  legacy:ArchWall[]; revisions:ArchitectureRevision[]; heads:ArchitectureRevision[]
  pending:ArchitectureRevision[]; walls:ArchWall[]; conflict:boolean; token:string
}
export class ArchitectureConflict extends Error {
  constructor(public snapshot:ArchitectureSnapshot) {
    super('Architecture changed in another session. Review saved versions before saving.')
  }
}
// Stable comparison, not a security digest. Object key order must not cause false conflicts.
export function stableJson(value:unknown):string {
  if(Array.isArray(value))return '['+value.map(stableJson).join(',')+']'
  if(value&&typeof value==='object')return '{'+Object.entries(value).filter(([,v])=>v!==undefined).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>JSON.stringify(k)+':'+stableJson(v)).join(',')+'}'
  return JSON.stringify(value)??'null'
}
export const sameWalls=(a:ArchWall[],b:ArchWall[])=>stableJson(a)===stableJson(b)
const safeId=(value:unknown):value is string=>typeof value==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(value)
export function parseRevision(value:unknown,scope:string):ArchitectureRevision {
  if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid architecture revision')
  const v=value as Record<string,unknown>
  if(v.schemaVersion!==1||!safeId(v.id)||v.scope!==scope||typeof v.createdAt!=='string'||!Number.isFinite(Date.parse(v.createdAt))||!Array.isArray(v.parents)||!v.parents.every(safeId)||v.parents.includes(v.id)||new Set(v.parents).size!==v.parents.length)throw Error('Invalid architecture revision or scope')
  parseWalls(v.legacyBase);parseWalls(v.walls)
  return value as ArchitectureRevision
}

/** Immutable files provide durable recovery without a mutable last-writer-wins head.
 * A racing save can create a second head, never replace an existing revision.
 * Legacy JSON remains an untouched baseline and old-client changes are detected.
 */
export class ArchitectureRepository {
  private revisionsFolder:string
  private pendingFolder:string
  constructor(private files:PrivateFiles,readonly scope:string,private assertAccess:()=>Promise<void>) {
    if(!/^[a-zA-Z0-9_-]+\/surveys\/[a-zA-Z0-9_-]+$/.test(scope))throw Error('Invalid private architecture scope')
    this.revisionsFolder=scope+'/architecture-history-v1'
    this.pendingFolder=scope+'/architecture-pending-v1'
  }
  private async names(folder:string):Promise<string[]> {
    const names:string[]=[]
    for(let offset=0;;offset+=100){
      const result=await this.files.list(folder,{limit:100,offset})
      if(result.error)throw result.error
      if(!result.data)throw Error('Private architecture listing returned no data')
      names.push(...result.data.filter(f=>f.name.endsWith('.json')).map(f=>f.name))
      if(result.data.length<100)return names
    }
  }
  private async read(path:string):Promise<unknown> {
    const result=await this.files.download(path)
    if(result.error)throw result.error
    if(!result.data)throw Error('Private architecture file is missing; refresh and retry')
    return JSON.parse(await result.data.text())
  }
  private async records(folder:string):Promise<ArchitectureRevision[]> {
    const names=await this.names(folder),records:ArchitectureRevision[]=[]
    for(let i=0;i<names.length;i+=8){
      records.push(...await Promise.all(names.slice(i,i+8).map(async name=>{
        if(!safeId(name.slice(0,-5)))throw Error('Invalid architecture revision filename')
        const record=parseRevision(await this.read(folder+'/'+name),this.scope)
        if(name!==record.id+'.json')throw Error('Architecture revision ID does not match its file')
        return record
      })))
    }
    return records
  }
  async load():Promise<ArchitectureSnapshot> {
    await this.assertAccess()
    const [legacyNames,revisions,drafts]=await Promise.all([this.names(this.scope),this.records(this.revisionsFolder),this.records(this.pendingFolder)])
    const legacy=legacyNames.includes('architecture-v1.json')?parseWalls(await this.read(this.scope+'/architecture-v1.json')):[]
    const byId=new Map(revisions.map(r=>[r.id,r]))
    const heads=revisionHeads(revisions)
    if(drafts.some(r=>r.parents.some(parent=>!byId.has(parent))))throw Error('Recovery draft history is incomplete; refresh before editing')
    const conflict=heads.length>1||heads.some(r=>!sameWalls(r.legacyBase,legacy))
    const pending=drafts.filter(r=>!byId.has(r.id))
    // Never choose one conflicting branch based on its timestamp.
    const walls=!conflict&&heads.length===1?heads[0].walls:legacy
    const token=stableJson({legacy,heads:heads.map(r=>r.id)})
    return {scope:this.scope,legacy,revisions,heads,pending,walls,conflict,token}
  }
  private async put(folder:string,record:ArchitectureRevision):Promise<void> {
    parseRevision(record,this.scope)
    const result=await this.files.upload(folder+'/'+record.id+'.json',new Blob([JSON.stringify(record)],{type:'application/json'}),{upsert:false,contentType:'application/json'})
    if(result.error)throw result.error
  }
  async discard(id:string):Promise<void> {
    await this.assertAccess()
    if(!safeId(id))throw Error('Invalid recovery draft ID')
    const result=await this.files.remove([this.pendingFolder+'/'+id+'.json'])
    if(result.error)throw result.error
  }
  async save(walls:ArchWall[],expected:ArchitectureSnapshot,options:{resolve?:boolean;draftId?:string;onQueued?:(record:ArchitectureRevision)=>void}={}):Promise<ArchitectureSnapshot> {
    parseWalls(walls)
    await this.assertAccess()
    const record:ArchitectureRevision={schemaVersion:1,id:crypto.randomUUID(),scope:this.scope,createdAt:new Date().toISOString(),parents:expected.heads.map(r=>r.id),legacyBase:structuredClone(expected.legacy),walls:structuredClone(walls)}
    // Queue before the final commit. An interrupted or failed second write is recoverable.
    await this.put(this.pendingFolder,record)
    options.onQueued?.(record)
    const current=await this.load()
    if(current.token!==expected.token||(!options.resolve&&current.conflict))throw new ArchitectureConflict(current)
    await this.assertAccess()
    await this.put(this.revisionsFolder,record)
    const saved=await this.load()
    // Cleanup failure cannot turn a successful durable commit into a reported failed save.
    // A matching committed ID excludes leftovers from pending recovery on subsequent loads.
    try{await this.discard(record.id)}catch{/* harmless committed journal remains private */}
    let removedDraft=false
    if(options.draftId)try{await this.discard(options.draftId);removedDraft=true}catch{/* retain recoverable draft */}
    if(saved.conflict||saved.heads.length!==1||saved.heads[0].id!==record.id)throw new ArchitectureConflict(saved)
    return removedDraft?{...saved,pending:saved.pending.filter(r=>r.id!==options.draftId)}:saved
  }
}

export function architectureDiff(before:ArchWall[],after:ArchWall[]) {
  const old=new Map(before.map(w=>[w.id,w])),next=new Map(after.map(w=>[w.id,w]))
  return {
    added:after.filter(w=>!old.has(w.id)).length,
    changed:after.filter(w=>old.has(w.id)&&!sameWalls([old.get(w.id)!],[w])).length,
    removed:before.filter(w=>!next.has(w.id)).length,
  }
}

export function revisionHeads(revisions:ArchitectureRevision[]):ArchitectureRevision[] {
  const byId=new Map(revisions.map(r=>[r.id,r]))
  if(byId.size!==revisions.length)throw Error('Duplicate architecture revisions')
  const children=new Map<string,string[]>(),remaining=new Map<string,number>()
  for(const r of revisions){
    remaining.set(r.id,r.parents.length)
    for(const parent of r.parents){
      if(!byId.has(parent))throw Error('Architecture history is incomplete; refresh before editing')
      children.set(parent,[...(children.get(parent)||[]),r.id])
    }
  }
  const queue=revisions.filter(r=>!r.parents.length).map(r=>r.id)
  for(let i=0;i<queue.length;i++)for(const child of children.get(queue[i])||[]){
    const count=remaining.get(child)!-1;remaining.set(child,count);if(!count)queue.push(child)
  }
  if(queue.length!==revisions.length)throw Error('Architecture history contains a cycle')
  return revisions.filter(r=>!children.has(r.id)).sort((a,b)=>a.id.localeCompare(b.id))
}
