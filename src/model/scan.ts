import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import * as THREE from 'three'
import {scanFingerprint} from '../persistence/scanFingerprint'
import type {ScanSource} from './sceneIndex'

import {validateGlb} from './glbValidation'
export {validateGlb} from './glbValidation'

export async function parseScan(blob:Blob):Promise<THREE.Group>{
 const bytes=await blob.arrayBuffer()
 validateGlb(bytes)
 const gltf=await new GLTFLoader().parseAsync(bytes,'')
 let fingerprint:string
 try{fingerprint=await scanFingerprint(blob,bytes)}catch(error){disposeScene(gltf.scene);throw error}
 let count=0
 gltf.scene.traverse(object=>{
  if(!(object instanceof THREE.Mesh))return
  delete object.userData.surveyId
  delete object.userData.entityId
  const association=gltf.parser?.associations.get(object) as {nodes?:number;meshes?:number;primitives?:number}|undefined
  let node=association?.nodes,ancestor:THREE.Object3D|null=object.parent
  while(node===undefined&&ancestor){node=gltf.parser?.associations.get(ancestor)?.nodes;ancestor=ancestor.parent}
  const values=[node,association?.meshes,association?.primitives]
  const locator=values.every(n=>typeof n==='number'&&Number.isInteger(n)&&n>=0)?`node:${node}:mesh:${association!.meshes}:primitive:${association!.primitives}`:null
  // Assign compatibility aliases before any display-layer reordering or reconstruction.
  object.userData.homeTwinSource={fingerprint,locator,legacySurveyId:'F1-M-'+String(++count).padStart(3,'0')} satisfies ScanSource
 })
 return gltf.scene
}
export function initializeScan(root:THREE.Object3D):number {
 let count=0
 root.traverse(o=>{if(o instanceof THREE.Mesh){
  count++
  // Compatibility alias for existing private surveys. Never renumber this order.
  o.userData.surveyId=(o.userData.homeTwinSource as ScanSource|undefined)?.legacySurveyId||'F1-M-'+String(count).padStart(3,'0')
  o.userData.originalPosition=o.position.clone()
  o.userData.originalScale=o.scale.clone()
  o.userData.originalQuaternion=o.quaternion.clone()
 }})
 return count
}
export function disposeScene(root:THREE.Object3D):void {
 const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>(),textures=new Set<THREE.Texture>()
 root.traverse(o=>{if(o instanceof THREE.Mesh){geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m)}})
 for(const m of materials){for(const value of Object.values(m))if(value instanceof THREE.Texture)textures.add(value);m.dispose()}
 for(const g of geometries)g.dispose()
 for(const t of textures)t.dispose()
}
