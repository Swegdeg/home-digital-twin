import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import * as THREE from 'three'

// CPU parsing deliberately has no renderer dependency. External resources are
// disallowed so an uploaded scan cannot trigger unreviewed network requests.
export function validateGlb(bytes:ArrayBuffer):void {
 if(bytes.byteLength<20)throw Error('Invalid GLB: incomplete header')
 const header=new DataView(bytes)
 if(header.getUint32(0,true)!==0x46546c67||header.getUint32(4,true)!==2||header.getUint32(8,true)!==bytes.byteLength)throw Error('Invalid GLB v2 header')
 let offset=12,json:unknown
 while(offset<bytes.byteLength){
  if(offset+8>bytes.byteLength)throw Error('Invalid GLB chunk header')
  const length=header.getUint32(offset,true),kind=header.getUint32(offset+4,true)
  if(length%4!==0||offset+8+length>bytes.byteLength)throw Error('Invalid GLB chunk length')
  if(offset===12&&kind!==0x4e4f534a)throw Error('Invalid GLB: JSON must be the first chunk')
  if(kind===0x4e4f534a){
   if(json!==undefined)throw Error('Invalid GLB: duplicate JSON chunk')
   json=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,offset+8,length)))
  }
  offset+=8+length
 }
 if(!json||typeof json!=='object'||Array.isArray(json))throw Error('Invalid GLB scene data')
 // Reject all URI fields recursively, including extension resources. Private GLB
 // scans must be self-contained; embedded data URIs remain supported.
 const inspect=(value:unknown):void=>{
  if(!value||typeof value!=='object')return
  for(const [key,item] of Object.entries(value)){
   if(key==='uri'&&(typeof item!=='string'||!item.startsWith('data:')))throw Error('External GLB resources are unsupported. Export a self-contained GLB.')
   inspect(item)
  }
 }
 inspect(json)
}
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
