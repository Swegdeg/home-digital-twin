import React from 'react'
import {createRoot} from 'react-dom/client'
import Viewer from '../../src/Viewer'
import {supabase} from '../../src/supabase'
import {syntheticScan} from '../fixtures'
import '../../src/style.css'

// Isolated test-only storage. Production index.html never bundles this entry.
// Requests are handled by Playwright's per-test fake private backend. This lets
// recovery tests reload tabs without putting even synthetic records in app code.
const request=async(body:unknown)=>{
 const response=await fetch('./__synthetic-storage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 if(!response.ok)throw Error('Synthetic storage backend is unavailable')
 return response.json()
}
supabase.auth.getUser=async()=>({data:{user:{id:'synthetic-browser-user'}},error:null}) as never
supabase.storage.from=()=>({
 list:(folder:string,options?:{search?:string;offset?:number;limit?:number})=>request({operation:'list',folder,options}),
 download:async(path:string)=>{const result=await request({operation:'download',path});return {...result,data:result.data===null?null:new Blob([result.data])}},
 upload:async(path:string,blob:Blob,options:unknown)=>request({operation:'upload',path,text:await blob.text(),options}),
 remove:(paths:string[])=>request({operation:'remove',paths}),
}) as never
createRoot(document.getElementById('root')!).render(<main style={{padding:8}}><Viewer blob={new Blob([syntheticScan(new URLSearchParams(location.search).has('selection')?'Synthetic Wall':'Synthetic Floor')],{type:'model/gltf-binary'})} label="Synthetic browser scan"/></main>)
