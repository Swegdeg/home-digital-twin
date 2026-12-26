// Deliberately synthetic GLB v2 fixture; no real property geometry or metadata.
export function glb(json:unknown,binary?:Uint8Array):ArrayBuffer {
 const encoded=new TextEncoder().encode(JSON.stringify(json))
 const jsonLength=Math.ceil(encoded.length/4)*4
 const binaryLength=binary?Math.ceil(binary.length/4)*4:0
 const bytes=new ArrayBuffer(20+jsonLength+(binary?8+binaryLength:0))
 const header=new DataView(bytes)
 header.setUint32(0,0x46546c67,true);header.setUint32(4,2,true);header.setUint32(8,bytes.byteLength,true)
 header.setUint32(12,jsonLength,true);header.setUint32(16,0x4e4f534a,true)
 const jsonBytes=new Uint8Array(bytes,20,jsonLength);jsonBytes.fill(32);jsonBytes.set(encoded)
 if(binary){header.setUint32(20+jsonLength,binaryLength,true);header.setUint32(24+jsonLength,0x004e4942,true);new Uint8Array(bytes,28+jsonLength,binaryLength).set(binary)}
 return bytes
}
export function syntheticScan(name='Synthetic Floor',extras?:Record<string,unknown>):ArrayBuffer {
 const vertices=new Float32Array([0,0,0,4,0,0,0,0,3])
 return glb({asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0,name,extras}],meshes:[{primitives:[{attributes:{POSITION:0}}]}],buffers:[{byteLength:36}],bufferViews:[{buffer:0,byteOffset:0,byteLength:36}],accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3',min:[0,0,0],max:[4,0,3]}]},new Uint8Array(vertices.buffer))
}

export function syntheticInstancedScan():ArrayBuffer {
 const vertices=new Float32Array([0,0,0,4,0,0,0,0,3])
 return glb({asset:{version:'2.0'},scene:0,scenes:[{nodes:[0,1]}],nodes:[{mesh:0,name:'Synthetic duplicate'},{mesh:0,name:'Synthetic duplicate',translation:[5,0,0]}],meshes:[{primitives:[{attributes:{POSITION:0}},{attributes:{POSITION:0}}]}],buffers:[{byteLength:36}],bufferViews:[{buffer:0,byteOffset:0,byteLength:36}],accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3',min:[0,0,0],max:[4,0,3]}]},new Uint8Array(vertices.buffer))
}
