import {Blob} from 'node:buffer'
import {webcrypto} from 'node:crypto'
import {afterEach,expect,it,vi} from 'vitest'
import {scanFingerprint} from '../src/persistence/scanFingerprint'
afterEach(()=>vi.unstubAllGlobals())
it('coalesces concurrent hashing and preserves existing fingerprint paths',async()=>{
 vi.stubGlobal('crypto',webcrypto)
 const blob=new Blob(['abc']) as unknown as globalThis.Blob
 const read=vi.spyOn(blob,'arrayBuffer')
 const [a,b]=await Promise.all([scanFingerprint(blob),scanFingerprint(blob)])
 expect(a).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
 expect(a).toBe(b);expect(await scanFingerprint(blob)).toBe(a);expect(read).toHaveBeenCalledTimes(1)
})
it('isolates different scan blobs and retries interrupted reads',async()=>{
 vi.stubGlobal('crypto',webcrypto)
 const blob=new Blob(['retry']) as unknown as globalThis.Blob
 const read=vi.spyOn(blob,'arrayBuffer').mockRejectedValueOnce(Error('interrupted'))
 await expect(scanFingerprint(blob)).rejects.toThrow('interrupted')
 const fingerprint=await scanFingerprint(blob)
 expect(read).toHaveBeenCalledTimes(2)
 expect(await scanFingerprint(new Blob(['different']) as unknown as globalThis.Blob)).not.toBe(fingerprint)
})
