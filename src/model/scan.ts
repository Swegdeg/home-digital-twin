import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import * as THREE from 'three'

import {validateGlb} from './glbValidation'
export {validateGlb} from './glbValidation'

export async function parseScan(blob:Blob):Promise<THREE.Group>{
 const bytes=await blob.arrayBuffer()
 validateGlb(bytes)
 const gltf=await new GLTFLoader().parseAsync(bytes,'')
 return gltf.scene
}
export function initializeScan(root:THREE.Object3D):number {
 let count=0
 root.traverse(o=>{if(o instanceof THREE.Mesh){
  count++
  // Compatibility alias for existing private surveys. Never renumber this order.
  o.userData.surveyId='F1-M-'+String(count).padStart(3,'0')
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
