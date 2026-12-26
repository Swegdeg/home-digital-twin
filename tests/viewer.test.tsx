import {syntheticScan} from './fixtures'
import React from 'react'
import {Blob} from 'node:buffer'
import {webcrypto} from 'node:crypto'
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest'
import {cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react'
import * as THREE from 'three'
import Viewer from '../src/Viewer'

const state=vi.hoisted(()=>({fail:true,render:vi.fn(),loads:0,dispose:vi.fn(),saveFail:false,failCommit:false,files:new Map<string,Blob>()}))
vi.mock('three',async original=>{
 const real=await original<typeof import('three')>()
 return {...real,WebGLRenderer:class {
  domElement=document.createElement('canvas');outputColorSpace=''
  constructor(){if(state.fail)throw Error('Synthetic WebGL disabled')}
  setPixelRatio(){} setSize(){} render=state.render;dispose=state.dispose
  getContext(){return {isContextLost:()=>false}}
 }}
})
vi.mock('three/addons/loaders/GLTFLoader.js',()=>({GLTFLoader:class {
 async parseAsync(){
  state.loads++
  const scene=new THREE.Group()
  const wall=new THREE.Mesh(new THREE.BoxGeometry(4,2.4,.12),new THREE.MeshStandardMaterial())
  wall.name='Synthetic Wall';scene.add(wall)
  return {scene}
 }
}}))
vi.mock('../src/supabase',()=>({BUCKET:'test-private',supabase:{
 auth:{getUser:async()=>({data:{user:{id:'synthetic-user'}}})},
 storage:{from:()=>({
  list:async(folder:string,options?:{search?:string})=>({data:[...state.files.keys()].filter(path=>path.startsWith(folder+'/')).map(path=>({name:path.slice(folder.length+1)})).filter(file=>!file.name.includes('/')&&(!options?.search||file.name.includes(options.search))),error:null}),
  download:async(path:string)=>({data:state.files.get(path),error:null}),
  remove:async(paths:string[])=>{paths.forEach(path=>state.files.delete(path));return {error:null}},
  upload:async(path:string,blob:Blob)=>{if(state.saveFail||(state.failCommit&&path.includes('/architecture-history-v1/')))return {error:new Error('Synthetic save failure')};state.files.set(path,blob);return {error:null}}
 })}

}}))
vi.mock('../src/paintCatalog',()=>({loadPaintCatalog:async()=>[],savePaintCatalog:async()=>[],sheenRoughness:{}}))
beforeEach(()=>{
 state.fail=true;state.loads=0;state.saveFail=false;state.failCommit=false;state.files.clear();state.render.mockClear();state.dispose.mockClear()
 vi.stubGlobal('ResizeObserver',class {observe(){}disconnect(){}})
 vi.stubGlobal('crypto',webcrypto)
 vi.stubGlobal('Blob',Blob)
 vi.stubGlobal('PointerEvent',MouseEvent)
 Element.prototype.setPointerCapture=()=>{}
 Element.prototype.hasPointerCapture=()=>false
 URL.createObjectURL=vi.fn(()=> 'blob:synthetic');URL.revokeObjectURL=vi.fn()
})
afterEach(()=>{cleanup();vi.unstubAllGlobals()})
const mount=()=>render(<Viewer blob={new Blob([syntheticScan()]) as unknown as globalThis.Blob} label="Synthetic test scan"/> )
describe('WebGL-independent floor plan',()=>{
 it('loads and selects scan geometry when WebGL construction fails',async()=>{
  const view=mount()
  await screen.findByText(/1 meshes/)
  expect(screen.getByText(/3D graphics are unavailable/)).toBeTruthy()
  const shape=view.container.querySelector('.plan-object')
  expect(shape).toBeTruthy()
  const entityId=shape!.getAttribute('data-plan-id')!
  expect(entityId).toMatch(/^scan:/)
  fireEvent.pointerDown(shape!,{button:0,clientX:10,clientY:10})
  fireEvent.pointerUp(shape!,{button:0,clientX:10,clientY:10})
  await screen.findByText('Selected object: Synthetic Wall')
  expect(shape!.classList.contains('selected')).toBe(true)
  await waitFor(()=>expect((screen.getByRole('button',{name:'Save survey'}) as HTMLButtonElement).disabled).toBe(false))
  fireEvent.click(screen.getByRole('button',{name:'Save survey'}))
  await screen.findByText('Saved privately')
  const path=[...state.files.keys()].find(path=>path.endsWith('/F1-M-001.json'))!
  expect(JSON.parse(await state.files.get(path)!.text()).entityId).toBe(entityId)
  expect(state.render).not.toHaveBeenCalled()
 })
 it('recovers 3D without a page reload and pauses rendering in floor-plan mode',async()=>{
  const view=mount()
  await screen.findByText(/1 meshes/)
  state.fail=false
  fireEvent.click(screen.getByRole('button',{name:'Retry 3D'}))
  await waitFor(()=>expect(view.container.querySelector('canvas')).toBeTruthy())
  expect(state.render).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button',{name:'Angled 3D'}))
  expect(state.render).toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button',{name:'Floor plan',exact:true}))
  const count=state.render.mock.calls.length
  await new Promise(resolve=>setTimeout(resolve,40))
  expect(state.render).toHaveBeenCalledTimes(count)
 })
 it('reports context loss and retains the floor plan',async()=>{
  state.fail=false
  const view=mount()
  await screen.findByText(/1 meshes/)
  const canvas=view.container.querySelector('canvas')!
  fireEvent(canvas,new Event('webglcontextlost',{cancelable:true}))
  expect(screen.getByText(/3D graphics were interrupted/)).toBeTruthy()
  expect(view.container.querySelector('.plan-object')).toBeTruthy()
  fireEvent(canvas,new Event('webglcontextrestored'))
  expect(screen.queryByText(/3D graphics were interrupted/)).toBeNull()
 })
})

const tap=(element:Element,x:number,y:number)=>{fireEvent.pointerDown(element,{button:0,clientX:x,clientY:y});fireEvent.pointerUp(element,{button:0,clientX:x,clientY:y})}
const drawingSurface=(view:ReturnType<typeof render>)=>{
 const svg=view.container.querySelector('.plan-drawing')!
 vi.spyOn(svg,'getBoundingClientRect').mockReturnValue({left:0,top:0,width:640,height:480,right:640,bottom:480,x:0,y:0,toJSON(){}})
 return svg
}
it('draws in the primary plan, saves, undoes/redoes and restores architecture on reload without WebGL',async()=>{
 let view=mount()
 await waitFor(()=>expect((screen.getByRole('button',{name:'Draw wall'}) as HTMLButtonElement).disabled).toBe(false))
 const svg=drawingSurface(view)
 fireEvent.click(screen.getByRole('button',{name:'Draw wall'}))
 tap(svg,240,240);tap(svg,400,240)
 await screen.findByText('Wall saved privately. Choose another start point.')
 expect(view.container.querySelectorAll('.plan-arch')).toHaveLength(1)
 const path=[...state.files.keys()].find(path=>path.includes('/architecture-history-v1/'))!
 expect(path.startsWith('synthetic-user/surveys/')).toBe(true)
 expect(JSON.parse(await state.files.get(path)!.text()).walls).toHaveLength(1)
 fireEvent.click(screen.getByRole('button',{name:'Undo architecture'}))
 await waitFor(()=>expect(view.container.querySelectorAll('.plan-arch')).toHaveLength(0))
 expect(JSON.parse(await state.files.get(path)!.text()).walls).toHaveLength(1)
 expect([...state.files.keys()].filter(path=>path.includes('/architecture-history-v1/'))).toHaveLength(2)
 fireEvent.click(screen.getByRole('button',{name:'Redo architecture'}))
 await waitFor(()=>expect(view.container.querySelectorAll('.plan-arch')).toHaveLength(1))
 view.unmount();view=mount()
 await waitFor(()=>expect(view.container.querySelectorAll('.plan-arch')).toHaveLength(1))
})
it('retains a drawing after save failure and does not add a history entry',async()=>{
 const view=mount()
 await waitFor(()=>expect((screen.getByRole('button',{name:'Draw wall'}) as HTMLButtonElement).disabled).toBe(false))
 const svg=drawingSurface(view)
 state.saveFail=true
 fireEvent.click(screen.getByRole('button',{name:'Draw wall'}))
 tap(svg,240,240);tap(svg,400,240)
 await screen.findByText('Wall was not saved. Your draft is retained; check the Build panel and try again.')
 expect(view.container.querySelectorAll('.plan-arch')).toHaveLength(0)
 expect((screen.getByRole('button',{name:'Undo architecture'}) as HTMLButtonElement).disabled).toBe(true)
 state.saveFail=false;tap(svg,400,240)
 await screen.findByText('Wall saved privately. Choose another start point.')
 expect(view.container.querySelectorAll('.plan-arch')).toHaveLength(1)
})

it('recovers an interrupted architecture save after remount and retains saved history',async()=>{
 let view=mount()
 await waitFor(()=>expect((screen.getByRole('button',{name:'Draw wall'}) as HTMLButtonElement).disabled).toBe(false))
 const svg=drawingSurface(view)
 state.failCommit=true
 fireEvent.click(screen.getByRole('button',{name:'Draw wall'}))
 tap(svg,240,240);tap(svg,400,240)
 await screen.findByText(/Save interrupted. Your recovery draft is stored privately/)
 expect([...state.files.keys()].filter(path=>path.includes('/architecture-pending-v1/'))).toHaveLength(1)
 view.unmount();state.failCommit=false;view=mount()
 await screen.findByRole('button',{name:'Recover draft',exact:true})
 expect(view.container.querySelectorAll('.plan-arch')).toHaveLength(0)
 fireEvent.click(screen.getByRole('button',{name:'Recover draft',exact:true}))
 await waitFor(()=>expect(view.container.querySelectorAll('.plan-arch')).toHaveLength(1))
 await waitFor(()=>expect(screen.queryByRole('button',{name:'Recover draft',exact:true})).toBeNull())
 expect(screen.getByText('Saved architectural history (1 versions)')).toBeTruthy()
 expect([...state.files.keys()].filter(path=>path.includes('/architecture-pending-v1/'))).toHaveLength(0)
})
