import React from 'react'
import {afterEach,beforeEach,expect,it,vi} from 'vitest'
import {act,cleanup,fireEvent,render,screen} from '@testing-library/react'
import App from '../src/App'
const state=vi.hoisted(()=>({downloads:new Map<string,(value:unknown)=>void>()}))
vi.mock('../src/Viewer',()=>({default:({blob,label}:{blob:Blob;label:string})=><div>viewer {label}:{blob.size}</div>}))
vi.mock('../src/paintCatalog',()=>({loadPaintCatalog:async()=>[],savePaintCatalog:async()=>[]}))
vi.mock('../src/supabase',()=>({BUCKET:'synthetic-private',supabase:{
 auth:{onAuthStateChange:(callback:Function)=>{queueMicrotask(()=>callback('SIGNED_IN',{user:{id:'synthetic-owner',email:'synthetic@example.invalid'}}));return {data:{subscription:{unsubscribe(){}}}}},getUser:async()=>({data:{user:{id:'synthetic-owner'}}})},
 from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:{user_id:'synthetic-owner'},error:null})})})}),
 storage:{from:()=>({list:async(folder:string)=>({data:folder==='synthetic-owner'?[{name:'scan-a.glb'},{name:'scan-b.glb'}]:[],error:null}),download:(path:string)=>new Promise(resolve=>state.downloads.set(path,resolve))})}
}}))
beforeEach(()=>state.downloads.clear())
afterEach(cleanup)
it.each([false,true])('ignores an older model download after a newer model is selected (old request error: %s)',async(fails)=>{
 render(<App/>)
 await screen.findAllByRole('button',{name:'scan-a.glb'})
 fireEvent.click(screen.getAllByRole('button',{name:'scan-a.glb'})[0])
 fireEvent.click(screen.getAllByRole('button',{name:'scan-b.glb'})[0])
 await act(async()=>{state.downloads.get('synthetic-owner/scan-b.glb')!({data:new Blob(['BB']),error:null})})
 expect(screen.getByText('viewer scan-b.glb:2')).toBeTruthy()
 await act(async()=>{state.downloads.get('synthetic-owner/scan-a.glb')!(fails?{data:null,error:Error('late failure')}:{data:new Blob(['A']),error:null})})
 expect(screen.getByText('viewer scan-b.glb:2')).toBeTruthy()
 expect(screen.queryByText(/Model could not be downloaded/)).toBeNull()
})
