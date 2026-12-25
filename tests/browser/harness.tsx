import React from 'react'
import {createRoot} from 'react-dom/client'
import Viewer from '../../src/Viewer'
import {supabase} from '../../src/supabase'
import {syntheticScan} from '../fixtures'
import '../../src/style.css'

// Isolated test-only storage. Production index.html never bundles this entry.
const files=new Map<string,Blob>()
supabase.auth.getUser=async()=>({data:{user:{id:'synthetic-browser-user'}},error:null}) as never
supabase.storage.from=()=>({
 list:async(folder:string,options?:{search?:string})=>({data:[...files.keys()].filter(path=>path.startsWith(folder+'/')).map(path=>({name:path.slice(folder.length+1)})).filter(file=>!file.name.includes('/')&&(!options?.search||file.name.includes(options.search))),error:null}),
 download:async(path:string)=>({data:files.get(path),error:null}),
 upload:async(path:string,blob:Blob)=>{files.set(path,blob);return {error:null}}
}) as never
createRoot(document.getElementById('root')!).render(<main style={{padding:8}}><Viewer blob={new Blob([syntheticScan()],{type:'model/gltf-binary'})} label="Synthetic browser scan"/></main>)
