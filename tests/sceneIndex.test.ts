// @vitest-environment node
import * as THREE from 'three'
import {expect,it} from 'vitest'
import {parseScan,initializeScan,disposeScene} from '../src/model/scan'
import {ScanSceneIndex} from '../src/model/sceneIndex'
import {syntheticInstancedScan,syntheticScan} from './fixtures'

it('resolves stable source IDs and original survey aliases across reparse and scene reordering',async()=>{
 const bytes=syntheticInstancedScan(),a=await parseScan(new Blob([bytes])),b=await parseScan(new Blob([bytes]))
 initializeScan(a)
 const first=new ScanSceneIndex(a)
 expect(first.entities.size).toBe(4)
 expect([...first.entities.values()].every(e=>e.identityStability==='source-association')).toBe(true)
 b.children.reverse();for(const child of b.children)child.children.reverse()
 initializeScan(b)
 const second=new ScanSceneIndex(b)
 expect([...first.entities.keys()].sort()).toEqual([...second.entities.keys()].sort())
 for(const entity of first.entities.values()){
  expect(second.resolve(entity.id)?.legacySurveyId).toBe(entity.legacySurveyId)
  expect(second.resolve(entity.legacySurveyId)?.id).toBe(entity.id)
  expect(entity.verification).toBe('unverified')
 }
 disposeScene(a);disposeScene(b)
})
it('scopes identity to exact source bytes rather than names or runtime UUIDs',async()=>{
 const a=await parseScan(new Blob([syntheticScan()])),b=await parseScan(new Blob([syntheticInstancedScan()]))
 initializeScan(a);initializeScan(b)
 const first=new ScanSceneIndex(a),second=new ScanSceneIndex(b)
 expect([...first.entities.keys()].some(id=>second.entities.has(id))).toBe(false)
 const e=[...first.entities.values()][0]
 expect(e.id).not.toContain(e.mesh.uuid)
 disposeScene(a);disposeScene(b)
})
it('explicitly labels missing source associations as a legacy fallback',()=>{
 const root=new THREE.Group(),mesh=new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial())
 mesh.userData.homeTwinSource={fingerprint:'synthetic-fingerprint',legacySurveyId:'F1-M-001',locator:null};root.add(mesh)
 const index=new ScanSceneIndex(root)
 expect(index.resolve('F1-M-001')?.identityStability).toBe('legacy-fallback')
 const duplicate=mesh.clone();root.add(duplicate)
 expect(()=>new ScanSceneIndex(root)).toThrow('Ambiguous scan source identifiers')
 disposeScene(root)
})
it('does not trust identifiers injected through imported GLB extras',async()=>{
 const root=await parseScan(new Blob([syntheticScan('Synthetic Wall',{surveyId:'spoofed',entityId:'spoofed',homeTwinSource:{fingerprint:'spoofed',locator:'spoofed'}})]))
 const mesh=root.children[0]
 expect(mesh.userData.surveyId).toBeUndefined();expect(mesh.userData.entityId).toBeUndefined()
 initializeScan(root)
 const entity=[...new ScanSceneIndex(root).entities.values()][0]
 expect(entity.legacySurveyId).toBe('F1-M-001')
 expect(entity.id).not.toContain('spoofed');disposeScene(root)
})
