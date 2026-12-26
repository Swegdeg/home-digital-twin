// Cache only derived identifiers, keyed by the in-memory blob identity. No private
// scan bytes or fingerprints are written into public assets or browser storage.
const fingerprints=new WeakMap<Blob,Promise<string>>()
export function scanFingerprint(blob:Blob,alreadyRead?:ArrayBuffer):Promise<string>{
 const cached=fingerprints.get(blob)
 if(cached)return cached
 const pending=(alreadyRead?Promise.resolve(alreadyRead):blob.arrayBuffer())
  .then(bytes=>crypto.subtle.digest('SHA-256',bytes))
  .then(hash=>Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join(''))
 fingerprints.set(blob,pending)
 // Transient failures must not poison future retries.
 void pending.catch(()=>{if(fingerprints.get(blob)===pending)fingerprints.delete(blob)})
 return pending
}
