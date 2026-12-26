// @vitest-environment node
import {expect,it} from 'vitest'
import {backupChoices,createArchitectureBackup,parseArchitectureBackup} from '../src/persistence/architectureBackup'
import type {ArchitectureSnapshot,ArchitectureRevision} from '../src/persistence/architectureRepository'
import type {ArchWall} from '../src/model/architecture'
const scope='synthetic-owner/surveys/synthetic-scan'
const wall=(length:number):ArchWall=>({id:'synthetic-wall',level:'Synthetic level',x:0,z:0,endX:length,endZ:0,height:2.4,thickness:.12,openings:[]})
function snapshot():ArchitectureSnapshot {
 const head:ArchitectureRevision={schemaVersion:1,id:'synthetic-version',scope,createdAt:'2026-01-01T00:00:00Z',parents:[],legacyBase:[wall(2)],walls:[wall(3)]}
 const pending={...head,id:'synthetic-draft',parents:[head.id],walls:[wall(4)]}
 return {scope,legacy:[wall(2)],walls:head.walls,revisions:[head],heads:[head],pending:[pending],conflict:false,token:'synthetic-token'}
}
it('round-trips architecture with legacy baseline, saved revisions and recovery drafts',()=>{
 const original=snapshot(),before=JSON.stringify(original)
 const backup=createArchitectureBackup(original)
 expect(parseArchitectureBackup(JSON.parse(JSON.stringify(backup)),scope)).toEqual(backup)
 expect(backupChoices(backup).map(c=>c.walls[0].endX)).toEqual([3,2,3,4])
 expect(JSON.stringify(original)).toBe(before)
})
it('supports standalone current-snapshot backups without dangling parents',()=>{
 const backup=createArchitectureBackup(snapshot(),false)
 expect(backup.revisions).toEqual([]);expect(backup.pending).toEqual([])
 expect(backup.legacy[0].endX).toBe(3)
 expect(parseArchitectureBackup(backup,scope).walls[0].endX).toBe(3)
})
it.each([
 {kind:'unknown'},{schemaVersion:2},{scope:'different-owner/surveys/scan'},
 {walls:[{...wall(1),height:-1}]},{heads:['missing-version']},
 {walls:[wall(99)]},{exportedAt:'unknown'},
])('rejects malformed, wrong-owner/scan or inconsistent backups: %j',patch=>{
 const backup={...createArchitectureBackup(snapshot()),...patch}
 expect(()=>parseArchitectureBackup(backup,scope)).toThrow('Invalid architectural backup')
})
it('rejects incomplete revision graphs and duplicate recovery drafts',()=>{
 const backup=createArchitectureBackup(snapshot())
 expect(()=>parseArchitectureBackup({...backup,revisions:[{...backup.revisions[0],parents:['missing']}]},scope)).toThrow()
 expect(()=>parseArchitectureBackup({...backup,pending:[backup.pending[0],backup.pending[0]]},scope)).toThrow()
 expect(()=>parseArchitectureBackup({...backup,pending:[{...backup.pending[0],parents:['missing']}]},scope)).toThrow()
})
