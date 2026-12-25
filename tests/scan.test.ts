// @vitest-environment node
import {Blob} from 'node:buffer'
import {describe,expect,it,vi} from 'vitest'
import * as THREE from 'three'
import {parseScan,initializeScan,validateGlb,disposeScene} from '../src/model/scan'
import {glb,syntheticScan} from './fixtures'
describe('CPU scan parsing',()=>{
 it('parses a real synthetic GLB without a WebGL renderer and keeps legacy survey aliases',async()=>{
  const root=await parseScan(new Blob([syntheticScan()]) as unknown as globalThis.Blob)
  expect(initializeScan(root)).toBe(1)
  const mesh=root.children[0] as THREE.Mesh
  expect(mesh.userData.surveyId).toBe('F1-M-001')
  expect(new THREE.Box3().setFromObject(mesh).getSize(new THREE.Vector3()).toArray()).toEqual([4,0,3])
  const dispose=vi.spyOn(mesh.geometry,'dispose');disposeScene(root);expect(dispose).toHaveBeenCalledOnce()
 })
 it('rejects external resource requests before loading',()=>{
  expect(()=>validateGlb(glb({asset:{version:'2.0'},buffers:[{uri:'https://example.invalid/private.bin',byteLength:4}]}))).toThrow(/self-contained/)
  expect(()=>validateGlb(glb({asset:{version:'2.0'},extensions:{custom:{uri:'../private.png'}}}))).toThrow(/self-contained/)
 })
 it('rejects truncated, wrong-version and inconsistent GLB containers',()=>{
  expect(()=>validateGlb(new ArrayBuffer(8))).toThrow()
  const wrongVersion=syntheticScan();new DataView(wrongVersion).setUint32(4,1,true)
  expect(()=>validateGlb(wrongVersion)).toThrow(/header/)
  const truncated=syntheticScan().slice(0,-4);expect(()=>validateGlb(truncated)).toThrow()
  const wrongChunk=syntheticScan();new DataView(wrongChunk).setUint32(12,0xffffffff,true)
  expect(()=>validateGlb(wrongChunk)).toThrow(/chunk length/)
 })
 it('disposes shared resources once, including textures',()=>{
  const root=new THREE.Group(),geometry=new THREE.BoxGeometry(),texture=new THREE.Texture(),material=new THREE.MeshStandardMaterial({map:texture})
  root.add(new THREE.Mesh(geometry,material),new THREE.Mesh(geometry,material))
  const gd=vi.spyOn(geometry,'dispose'),md=vi.spyOn(material,'dispose'),td=vi.spyOn(texture,'dispose')
  disposeScene(root);expect(gd).toHaveBeenCalledOnce();expect(md).toHaveBeenCalledOnce();expect(td).toHaveBeenCalledOnce()
 })
})
