// @vitest-environment node
import {describe,expect,it} from 'vitest'
import {ArchitectureRepository,ArchitectureConflict,parseRevision,sameWalls,type PrivateFiles,type ArchitectureRevision} from '../src/persistence/architectureRepository'
import type {ArchWall} from '../src/model/architecture'

const scope='synthetic-owner/surveys/synthetic-scan'
const wall=(id='synthetic-wall',length=3):ArchWall=>({id,level:'Synthetic level',x:0,z:0,endX:length,endZ:0,height:2.4,thickness:.12,openings:[]})
function fixture(){
  const files=new Map<string,Blob>(),writes:{path:string;upsert:boolean}[]=[]
  let failCommit=false,failCleanup=false,allowed=true,barrier:(()=>Promise<void>)|undefined
  const adapter:PrivateFiles={
    async list(folder,{limit,offset}){return {data:[...files.keys()].filter(p=>p.startsWith(folder+'/')&&!p.slice(folder.length+1).includes('/')).sort().slice(offset,offset+limit).map(p=>({name:p.slice(folder.length+1)})),error:null}},
    async download(path){return {data:files.get(path)||null,error:null}},
    async upload(path,body,options){
      writes.push({path,upsert:options.upsert})
      if(failCommit&&path.includes('/architecture-history-v1/'))return {error:Error('Synthetic interrupted commit')}
      if(files.has(path))return {error:Error('Already exists')}
      files.set(path,body)
      if(barrier&&path.includes('/architecture-history-v1/'))await barrier()
      return {error:null}
    },
    async remove(paths){if(failCleanup)return {error:Error('Synthetic cleanup failure')};paths.forEach(p=>files.delete(p));return {error:null}},
  }
  const repo=new ArchitectureRepository(adapter,scope,async()=>{if(!allowed)throw Error('Sign in again')})
  return {repo,files,writes,adapter,set failCommit(v:boolean){failCommit=v},set failCleanup(v:boolean){failCleanup=v},set allowed(v:boolean){allowed=v},set barrier(v:(()=>Promise<void>)|undefined){barrier=v}}
}
const json=(value:unknown)=>new Blob([JSON.stringify(value)],{type:'application/json'})
describe('private append-only architecture persistence',()=>{
  it('imports legacy walls without rewriting them and reloads immutable saves',async()=>{
    const f=fixture(),legacy=json([wall()]);f.files.set(scope+'/architecture-v1.json',legacy)
    const initial=await f.repo.load();expect(initial.walls).toEqual([wall()])
    const saved=await f.repo.save([wall('synthetic-wall',4)],initial)
    expect(saved.walls[0].endX).toBe(4)
    expect(f.files.get(scope+'/architecture-v1.json')).toBe(legacy)
    expect((await f.repo.load()).walls).toEqual(saved.walls)
    expect(f.writes.every(w=>!w.upsert&&w.path.startsWith(scope+'/'))).toBe(true)
    expect((await f.repo.load()).pending).toHaveLength(0)
  })
  it('recovers a privately queued edit after an interrupted commit',async()=>{
    const f=fixture(),initial=await f.repo.load();f.failCommit=true
    await expect(f.repo.save([wall()],initial)).rejects.toThrow('Synthetic interrupted commit')
    const reopened=await f.repo.load()
    expect(reopened.walls).toEqual([]);expect(reopened.pending[0].walls).toEqual([wall()])
    f.failCommit=false
    const restored=await f.repo.save(reopened.pending[0].walls,reopened,{draftId:reopened.pending[0].id})
    expect(restored.walls).toEqual([wall()]);expect((await f.repo.load()).pending).toHaveLength(0)
  })
  it('preserves stale-client edits as recovery drafts instead of overwriting a newer save',async()=>{
    const f=fixture(),stale=await f.repo.load()
    const newest=await f.repo.save([wall('remote-wall')],stale)
    await expect(f.repo.save([wall('local-wall')],stale)).rejects.toBeInstanceOf(ArchitectureConflict)
    const state=await f.repo.load()
    expect(state.walls).toEqual(newest.walls);expect(state.pending[0].walls[0].id).toBe('local-wall')
    expect(state.revisions).toHaveLength(1)
  })
  it('retains both concurrent branches and resolves only through an explicit new revision',async()=>{
    const f=fixture(),initial=await f.repo.load()
    let count=0,release!:()=>void
    const gate=new Promise<void>(resolve=>{release=resolve})
    f.barrier=async()=>{if(++count===2)release();await gate}
    const attempts=await Promise.allSettled([f.repo.save([wall('branch-a')],initial),f.repo.save([wall('branch-b')],initial)])
    expect(attempts.every(a=>a.status==='rejected'&&a.reason instanceof ArchitectureConflict)).toBe(true)
    const conflict=await f.repo.load();expect(conflict.conflict).toBe(true);expect(conflict.heads).toHaveLength(2)
    expect(conflict.heads.flatMap(h=>h.walls.map(w=>w.id)).sort()).toEqual(['branch-a','branch-b'])
    f.barrier=undefined
    const resolved=await f.repo.save([wall('branch-a'),wall('branch-b')],conflict,{resolve:true})
    expect(resolved.conflict).toBe(false);expect(resolved.revisions).toHaveLength(3)
    expect(resolved.heads[0].parents).toHaveLength(2)
  })
  it('detects changes from an older client to legacy JSON and preserves history during resolution',async()=>{
    const f=fixture();await f.repo.save([wall()],await f.repo.load())
    f.files.set(scope+'/architecture-v1.json',json([wall('old-client')]))
    const changed=await f.repo.load();expect(changed.conflict).toBe(true)
    await expect(f.repo.save(changed.heads[0].walls,changed)).rejects.toBeInstanceOf(ArchitectureConflict)
    const resolved=await f.repo.save(changed.legacy,changed,{resolve:true})
    expect(resolved.conflict).toBe(false);expect(resolved.walls[0].id).toBe('old-client')
    expect(resolved.revisions.some(r=>r.walls[0]?.id==='synthetic-wall')).toBe(true)
  })
  it('does not report a durable save as failed when journal cleanup fails',async()=>{
    const f=fixture();f.failCleanup=true
    const saved=await f.repo.save([wall()],await f.repo.load())
    expect(saved.walls).toHaveLength(1);expect((await f.repo.load()).pending).toHaveLength(0)
  })
  it('discards only the selected pending draft, never saved versions',async()=>{
    const f=fixture();f.failCommit=true
    await expect(f.repo.save([wall()],await f.repo.load())).rejects.toThrow()
    const state=await f.repo.load();await f.repo.discard(state.pending[0].id)
    expect((await f.repo.load()).pending).toHaveLength(0)
    await expect(f.repo.discard('../architecture-v1')).rejects.toThrow('Invalid recovery')
  })
  it('blocks expired access and invalid payloads before writes',async()=>{
    const f=fixture(),initial=await f.repo.load();f.allowed=false
    await expect(f.repo.save([wall()],initial)).rejects.toThrow('Sign in again')
    expect(f.writes).toHaveLength(0);f.allowed=true
    await expect(f.repo.save([{...wall(),height:NaN}],initial)).rejects.toThrow('Invalid architecture')
    expect(f.writes).toHaveLength(0)
  })
  it('rejects cross-scope, unsupported schema, cyclic and incomplete revisions',async()=>{
    const f=fixture()
    const r:ArchitectureRevision={schemaVersion:1,id:'synthetic-a',scope,createdAt:'2026-01-01T00:00:00Z',parents:[],legacyBase:[],walls:[]}
    expect(()=>parseRevision({...r,scope:'another-owner/surveys/scan'},scope)).toThrow()
    expect(()=>parseRevision({...r,schemaVersion:2},scope)).toThrow()
    f.files.set(scope+'/architecture-history-v1/synthetic-a.json',json({...r,parents:['missing']}))
    await expect(f.repo.load()).rejects.toThrow('incomplete')
    f.files.set(scope+'/architecture-history-v1/synthetic-a.json',json({...r,parents:['synthetic-b']}))
    f.files.set(scope+'/architecture-history-v1/synthetic-b.json',json({...r,id:'synthetic-b',parents:['synthetic-a']}))
    await expect(f.repo.load()).rejects.toThrow('cycle')
  })
  it('paginates history and compares object fields independent of JSON key order',async()=>{
    const f=fixture()
    for(let i=0;i<105;i++)f.files.set(scope+'/architecture-history-v1/r'+i+'.json',json({schemaVersion:1,id:'r'+i,scope,createdAt:'2026-01-01T00:00:00Z',parents:i?['r'+(i-1)]:[],legacyBase:[],walls:[wall('w'+i)]}))
    const loaded=await f.repo.load();expect(loaded.revisions).toHaveLength(105);expect(loaded.walls[0].id).toBe('w104')
    expect(sameWalls([wall()],[Object.fromEntries(Object.entries(wall()).reverse()) as ArchWall])).toBe(true)
  })
})
