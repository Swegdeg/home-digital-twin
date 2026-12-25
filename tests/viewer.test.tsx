import React from 'react'
import {Blob} from 'node:buffer'
import {webcrypto} from 'node:crypto'
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest'
import {cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react'
import * as THREE from 'three'
import Viewer from '../src/Viewer'

const state=vi.hoisted(()=>({fail:true,render:vi.fn(),loads:0,dispose:vi.fn()}))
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
 load(_url:string,done:(g:{scene:THREE.Group})=>void){
  state.loads++
  const scene=new THREE.Group()
  const wall=new THREE.Mesh(new THREE.BoxGeometry(4,2.4,.12),new THREE.MeshStandardMaterial())
  wall.name='Synthetic Wall';scene.add(wall)
  Promise.resolve().then(()=>done({scene}))
 }
}}))
vi.mock('../src/supabase',()=>({BUCKET:'test-private',supabase:{
 auth:{getUser:async()=>({data:{user:{id:'synthetic-user'}}})},
 storage:{from:()=>({list:async()=>({data:[],error:null}),upload:async()=>({error:null})})}
}}))
vi.mock('../src/paintCatalog',()=>({loadPaintCatalog:async()=>[],savePaintCatalog:async()=>[],sheenRoughness:{}}))
beforeEach(()=>{
 state.fail=true;state.loads=0;state.render.mockClear();state.dispose.mockClear()
 vi.stubGlobal('ResizeObserver',class {observe(){}disconnect(){}})
 vi.stubGlobal('crypto',webcrypto)
 vi.stubGlobal('PointerEvent',MouseEvent)
 Element.prototype.setPointerCapture=()=>{}
 Element.prototype.hasPointerCapture=()=>false
 URL.createObjectURL=vi.fn(()=> 'blob:synthetic');URL.revokeObjectURL=vi.fn()
})
afterEach(()=>{cleanup();vi.unstubAllGlobals()})
const mount=()=>render(<Viewer blob={new Blob(['synthetic']) as unknown as globalThis.Blob} label="Synthetic test scan"/> )
describe('WebGL-independent floor plan',()=>{
 it('loads and selects scan geometry when WebGL construction fails',async()=>{
  const view=mount()
  await screen.findByText(/1 meshes/)
  expect(screen.getByText(/3D graphics are unavailable/)).toBeTruthy()
  const shape=view.container.querySelector('.plan-object')
  expect(shape).toBeTruthy()
  fireEvent.pointerDown(shape!,{button:0,clientX:10,clientY:10})
  fireEvent.pointerUp(shape!,{button:0,clientX:10,clientY:10})
  await screen.findByText('Selected object: Synthetic Wall')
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
