import {loadPaintCatalog,savePaintCatalog, sheenRoughness, type PaintColor,type PaintAssignment,type Sheen} from './paintCatalog'
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Move, Maximize2, RotateCcw, Ruler } from 'lucide-react'

import { supabase, BUCKET } from './supabase'
type ProductSpec={brand:string;model:string;kind:string;source:string;width:number;height:number;depth:number;clearance:number;color:string;asset?:string;replace:boolean}
const emptyProduct=():ProductSpec=>({brand:'',model:'',kind:'Refrigerator',source:'',width:0,height:0,depth:0,clearance:0,color:'#aab1b8',replace:false})
const validProduct=(p:ProductSpec)=>[p.width,p.height,p.depth].every(n=>Number.isFinite(n)&&n>0&&n<=10000)&&Number.isFinite(p.clearance)&&p.clearance>=0&&p.clearance<=10000
function proceduralProduct(p:ProductSpec){
  const g=new THREE.Group(),w=p.width/1000,h=p.height/1000,d=p.depth/1000
  const body=new THREE.MeshStandardMaterial({color:p.color,metalness:.35,roughness:.45})
  const dark=new THREE.MeshStandardMaterial({color:0x20262c,roughness:.65})
  const box=(a:number,b:number,c:number,x:number,y:number,z:number,m:THREE.Material)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),m);mesh.position.set(x,y,z);g.add(mesh)}
  box(w,h,d,0,0,0,body)
  const front=d/2+.001
  if(p.kind==='Television'){box(w*.96,h*.94,.002,0,0,front,dark)}
  else if(p.kind==='Refrigerator'){box(w*.008,h*.96,.002,0,0,front,dark);box(w*.96,h*.008,.002,0,-h*.2,front,dark);box(w*.025,h*.28,.015,-w*.045,h*.15,front,body);box(w*.025,h*.28,.015,w*.045,h*.15,front,body)}
  else if(['Washer','Dryer'].includes(p.kind)){const door=new THREE.Mesh(new THREE.CylinderGeometry(Math.min(w,h)*.29,Math.min(w,h)*.29,.015,40),dark);door.rotation.x=Math.PI/2;door.position.set(0,-h*.08,front);g.add(door);box(w*.85,h*.09,.004,0,h*.4,front,dark)}
  else if(['Range','Microwave','Dishwasher'].includes(p.kind)){box(w*.82,h*.45,.004,0,-h*.06,front,dark);box(w*.85,h*.04,.018,0,h*.23,front,body)}
  return g
}
type RoomRegion={id:string;name:string;level:string;points:[number,number][];height:number}
type ScanOverlay={id:string;name:string;path:string;level:string;x:number;y:number;z:number;angle:number;opacity:number;visible:boolean}
type SpatialData={rooms:RoomRegion[];elevations:Record<string,number>;overlays?:ScanOverlay[];alignment?:{x:number;y:number;z:number;angle:number}}
const emptySpatial=():SpatialData=>({rooms:[],elevations:{'First floor':0}})
const polygonArea=(p:[number,number][])=>Math.abs(p.reduce((a,v,i)=>{const q=p[(i+1)%p.length];return a+v[0]*q[1]-q[0]*v[1]},0))/2
const simplePolygon=(p:[number,number][])=>{
 const cross=(a:number[],b:number[],c:number[])=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
 const on=(a:number[],b:number[],c:number[])=>Math.abs(cross(a,b,c))<1e-9&&c[0]>=Math.min(a[0],b[0])-1e-9&&c[0]<=Math.max(a[0],b[0])+1e-9&&c[1]>=Math.min(a[1],b[1])-1e-9&&c[1]<=Math.max(a[1],b[1])+1e-9
 for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-6)return false;for(let j=i+1;j<p.length;j++){if(j===i+1||(i===0&&j===p.length-1))continue;const c=p[j],d=p[(j+1)%p.length];if((cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0)||on(a,b,c)||on(a,b,d)||on(c,d,a)||on(c,d,b))return false}}
 return true
}
const perimeter=(p:[number,number][])=>p.reduce((a,v,i)=>{const q=p[(i+1)%p.length];return a+Math.hypot(v[0]-q[0],v[1]-q[1])},0)
type Opening={id:string;kind:'Door'|'Window'|'Pass-through';offset:number;width:number;height:number;sill:number}
type WallSurface={accent?:boolean;room:string;paint?:PaintAssignment;material?:string;condition?:string}
type ArchWall={surfaces?:{a?:WallSurface;b?:WallSurface};id:string;level:string;x:number;z:number;endX:number;endZ:number;height:number;thickness:number;openings:Opening[]}
const newWall=():ArchWall=>({id:crypto.randomUUID(),level:'First floor',x:0,z:0,endX:3,endZ:0,height:2.44,thickness:.114,openings:[]})
function wallLength(w:ArchWall){return Math.hypot(w.endX-w.x,w.endZ-w.z)}
function wallValid(w:ArchWall){const l=wallLength(w);return [w.x,w.z,w.endX,w.endZ,w.height,w.thickness].every(Number.isFinite)&&l>.01&&w.height>.01&&w.thickness>.01&&w.openings.every(o=>[o.offset,o.width,o.height,o.sill].every(Number.isFinite)&&o.offset>=0&&o.width>0&&o.height>0&&o.sill>=0&&o.offset+o.width<=l&&o.sill+o.height<=w.height)&&w.openings.every((o,i)=>w.openings.slice(i+1).every(p=>o.offset+o.width<=p.offset||p.offset+p.width<=o.offset||o.sill+o.height<=p.sill||p.sill+p.height<=o.sill))}
type Added = {rotation?:number;id:string; name:string; size:[number,number,number]; position:[number,number,number]}
type Correction = {rotation?:number;offset:[number,number,number]; scale:[number,number,number]; hidden:boolean}
const defaultCorrection = ():Correction => ({offset:[0,0,0],scale:[1,1,1],hidden:false})
type Survey = {wallLink?:{wallId:string;face:'a'|'b'};proposedPaint?:PaintAssignment;productSpec?:ProductSpec;correction?:Correction;material?:string; finish?:string; existingColor?:string; product?:string;room:string; category:string; measurements:string; condition:string; notes:string; verified:boolean}
const classify = (name:string) => {
  const rules = [['Joint',/joint/i],['Ceiling',/ceiling/i],['Floor',/floor/i],['Window',/window/i],['Door',/door/i],['Wall',/wall/i],['Cabinet',/cabinet|cupboard/i],['Appliance',/appliance|oven|stove|refrigerator|dishwasher|microwave|washer|dryer/i],['Fixture',/sink|toilet|bathtub|fixture/i],['Furniture',/chair|table|sofa|couch|stool|furniture/i]] as const
  return rules.find(([,pattern])=>pattern.test(name))?.[0] ?? ''
}
const blank = ():Survey => ({room:'',category:'',measurements:'',condition:'Unknown',notes:'',verified:false})
interface Props { blob: Blob; label: string }

type PlanPoint=[number,number]
type PlanItem={id:string;name:string;kind:string;points:PlanPoint[]}
type PlanCamera={zoom:number;x:number;y:number}
type PlanDimension={id:string;a:PlanPoint;b:PlanPoint;offset:number;approx?:boolean}
const planDistance=(a:PlanPoint,b:PlanPoint)=>Math.hypot(b[0]-a[0],b[1]-a[1])
const planFeet=(m:number)=>{const inches=Math.round(m*39.37007874);return Math.floor(inches/12)+"′ "+inches%12+"″"}
function FloorPlan({items,walls,rooms,selectedId,onSelect,onWall,resetToken}:{items:PlanItem[];walls:ArchWall[];rooms:RoomRegion[];selectedId?:string;onSelect:(id:string)=>void;onWall:(wall:ArchWall)=>void;resetToken:number}){
  const svgRef=useRef<SVGSVGElement>(null)
  const [camera,setCamera]=useState<PlanCamera>({zoom:1,x:0,y:0})
  const cameraRef=useRef(camera)
  const [size,setSize]=useState({width:640,height:480})
  const [measurements,setMeasurements]=useState(true)
  const [furniture,setFurniture]=useState(false)
  const [dragging,setDragging]=useState(false)
  const pointers=useRef(new Map<number,PlanPoint>())
  const gesture=useRef<{start:PlanPoint;target:string|null;wall:boolean;moved:boolean}|null>(null)
  const update=(next:PlanCamera)=>{cameraRef.current=next;setCamera(next)}
  const fit=()=>update({zoom:1,x:0,y:0})
  useEffect(()=>{fit()},[resetToken])
  useEffect(()=>{
    const el=svgRef.current;if(!el)return
    const observer=new ResizeObserver(()=>{const r=el.getBoundingClientRect();setSize({width:Math.max(1,r.width),height:Math.max(1,r.height)})})
    observer.observe(el);return()=>observer.disconnect()
  },[])
  const visible=items.filter(p=>p.kind==='Floor'||furniture||['Wall','Door','Window'].includes(p.kind))
  const points=[...visible.flatMap(p=>p.points),...walls.flatMap(w=>[[w.x,w.z],[w.endX,w.endZ]] as PlanPoint[]),...rooms.flatMap(r=>r.points)].filter(p=>p.every(Number.isFinite))
  const minX=points.length?Math.min(...points.map(p=>p[0])):0,maxX=points.length?Math.max(...points.map(p=>p[0])):1
  const minY=points.length?Math.min(...points.map(p=>p[1])):0,maxY=points.length?Math.max(...points.map(p=>p[1])):1
  const baseW=Math.max(1,maxX-minX)+2,baseH=Math.max(1,maxY-minY)+2
  const center:PlanPoint=[(minX+maxX)/2,(minY+maxY)/2]
  const boundsRef=useRef({baseW,baseH})
  boundsRef.current={baseW,baseH}
  const scaleAt=(c:PlanCamera)=>{const r=svgRef.current?.getBoundingClientRect();const b=boundsRef.current;return Math.max(.00001,Math.min((r?.width||1)/b.baseW,(r?.height||1)/b.baseH)*c.zoom)}
  const zoomAt=(factor:number,at?:PlanPoint,from?:PlanPoint)=>{
    const c=cameraRef.current,r=svgRef.current?.getBoundingClientRect();if(!r)return
    const zoom=Math.max(.35,Math.min(12,c.zoom*factor))
    const old=from||at||[r.left+r.width/2,r.top+r.height/2],next=at||old
    const mid:PlanPoint=[r.left+r.width/2,r.top+r.height/2]
    const s=scaleAt(c),ns=s*zoom/c.zoom
    update({zoom,x:c.x+(old[0]-mid[0])/s-(next[0]-mid[0])/ns,y:c.y+(old[1]-mid[1])/s-(next[1]-mid[1])/ns})
  }
  const pan=(dx:number,dy:number)=>{const c=cameraRef.current,s=scaleAt(c);update({...c,x:c.x-dx/s,y:c.y-dy/s})}
  useEffect(()=>{
    const el=svgRef.current;if(!el)return
    const wheel=(e:WheelEvent)=>{e.preventDefault();const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?el.clientHeight:1);zoomAt(Math.exp(-Math.max(-250,Math.min(250,delta))*.003),[e.clientX,e.clientY])}
    el.addEventListener('wheel',wheel,{passive:false});return()=>el.removeEventListener('wheel',wheel)
  },[])
  const endPointer=(e:ReactPointerEvent<SVGSVGElement>,cancel=false)=>{
    if(!pointers.current.has(e.pointerId))return
    const g=gesture.current,hadMultiple=pointers.current.size>1
    pointers.current.delete(e.pointerId)
    if(!cancel&&!hadMultiple&&!pointers.current.size&&g&&!g.moved&&g.target){
      if(g.wall){const w=walls.find(w=>w.id===g.target);if(w)onWall(w)}else onSelect(g.target)
    }
    if(!pointers.current.size){gesture.current=null;setDragging(false)}
    else if(g)g.moved=true
    if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)
  }
  const w=baseW/camera.zoom,h=baseH/camera.zoom
  const left=center[0]+camera.x-w/2,top=center[1]+camera.y-h/2
  const scale=Math.max(.00001,Math.min(size.width/w,size.height/h))
  const font=Math.min(.65,Math.max(.045,12/scale))
  const dimensions:PlanDimension[]=[]
  if(points.length){
    dimensions.push({id:'overall-x',a:[minX,minY],b:[maxX,minY],offset:-.65,approx:items.length>0},{id:'overall-y',a:[maxX,minY],b:[maxX,maxY],offset:-.65,approx:items.length>0})
  }
  for(const wall of walls) {
    const a:PlanPoint=[wall.x,wall.z],b:PlanPoint=[wall.endX,wall.endZ],l=planDistance(a,b)
    if(l<.001)continue
    dimensions.push({id:'wall-'+wall.id,a,b,offset:Math.max(.18,wall.thickness/2+.12)})
    for(const o of wall.openings){const dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l;dimensions.push({id:'opening-'+wall.id+'-'+o.id,a:[a[0]+dx*o.offset,a[1]+dy*o.offset],b:[a[0]+dx*(o.offset+o.width),a[1]+dy*(o.offset+o.width)],offset:-Math.max(.18,wall.thickness/2+.12)})}
  }
  for(const p of visible){
    if(!['Wall','Door','Window'].includes(p.kind)||p.points.length<4)continue
    const edges=p.points.map((a,i)=>({a,b:p.points[(i+1)%p.points.length]})).sort((s,t)=>planDistance(t.a,t.b)-planDistance(s.a,s.b))
    const edge=edges[0];if(planDistance(edge.a,edge.b)<.12)continue
    dimensions.push({id:'scan-'+p.id,...edge,offset:.14,approx:true})
  }
  const occupied:{x:number;y:number;w:number;h:number}[]=[]
  const dimensionMarks=measurements?dimensions.flatMap(d=>{
    const l=planDistance(d.a,d.b);if(l<.001||!Number.isFinite(l))return []
    const nx=-(d.b[1]-d.a[1])/l,ny=(d.b[0]-d.a[0])/l
    const a:PlanPoint=[d.a[0]+nx*d.offset,d.a[1]+ny*d.offset],b:PlanPoint=[d.b[0]+nx*d.offset,d.b[1]+ny*d.offset]
    const label=(d.approx?'~':'')+planFeet(l),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2
    const box={x,y,w:font*(label.length*.62+1),h:font*1.45}
    if(x<left||x>left+w||y<top||y>top+h||l*scale<24||occupied.some(o=>Math.abs(o.x-x)<(o.w+box.w)/2&&Math.abs(o.y-y)<(o.h+box.h)/2))return []
    occupied.push(box)
    const tick=4/scale,dir=d.offset<0?-1:1
    return [<g key={d.id} className="plan-dimension">
      <line x1={d.a[0]} y1={d.a[1]} x2={a[0]+nx*tick*dir} y2={a[1]+ny*tick*dir}/>
      <line x1={d.b[0]} y1={d.b[1]} x2={b[0]+nx*tick*dir} y2={b[1]+ny*tick*dir}/>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]}/>
      {[a,b].map((p,i)=><line key={i} x1={p[0]-tick*(nx-ny)*.65} y1={p[1]-tick*(ny+nx)*.65} x2={p[0]+tick*(nx-ny)*.65} y2={p[1]+tick*(ny+nx)*.65}/>)}
      <text x={x} y={y} fontSize={font*.9} textAnchor="middle" dominantBaseline="central">{label}</text>
    </g>]
  }):[]
  const poly=(p:PlanPoint[])=>p.map(q=>q.join(',')).join(' ')
  const gridStep=scale>150?.25:scale>65?.5:scale>25?1:scale>10?2:5
  const scaleMeters=[.01,.02,.05,.1,.2,.5,1,2,5,10,20,50,100].reduce((best,m)=>Math.abs(m*scale-65)<Math.abs(best*scale-65)?m:best,.01)
  return <div className="floor-plan">
    <div className="plan-toolbar">
      <div className="plan-glass plan-nav" aria-label="Plan navigation">
        <button type="button" onClick={()=>zoomAt(1/1.25)} aria-label="Zoom out" title="Zoom out (−)">−</button>
        <span className="plan-percent">{Math.round(camera.zoom*100)}%</span>
        <button type="button" onClick={()=>zoomAt(1.25)} aria-label="Zoom in" title="Zoom in (+)">+</button>
        <button type="button" onClick={fit} title="Fit plan (0)">Fit</button>
      </div>
      <div className="plan-glass plan-options">
        <button type="button" aria-pressed={measurements} onClick={()=>setMeasurements(v=>!v)} title="Toggle measurements (M)"><Ruler size={16}/> Measurements</button>
        <button type="button" aria-pressed={furniture} onClick={()=>setFurniture(v=>!v)}>Furniture</button>
      </div>
    </div>
    <svg ref={svgRef} tabIndex={0} role="group" aria-label="Interactive floor plan. Drag to pan; scroll or pinch to zoom. Arrow keys or WASD pan, plus and minus zoom, zero fits, M toggles measurements." className={'plan-drawing'+(dragging?' dragging':'')} viewBox={[left,top,w,h].join(' ')}
      onContextMenu={e=>e.preventDefault()}
      onPointerDown={e=>{
        if(e.pointerType==='mouse'&&![0,1,2].includes(e.button))return
        const p:PlanPoint=[e.clientX,e.clientY],target=(e.target as Element).closest('[data-plan-id]')
        if(!pointers.current.size){gesture.current={start:p,target:e.button===0?target?.getAttribute('data-plan-id')||null:null,wall:target?.getAttribute('data-plan-wall')==='true',moved:false};e.currentTarget.focus({preventScroll:true})}
        else if(gesture.current)gesture.current.moved=true
        pointers.current.set(e.pointerId,p);e.currentTarget.setPointerCapture(e.pointerId);setDragging(true)
      }}
      onPointerMove={e=>{
        const before=pointers.current.get(e.pointerId);if(!before)return
        const next:PlanPoint=[e.clientX,e.clientY],other=[...pointers.current.entries()].find(([id])=>id!==e.pointerId)?.[1]
        pointers.current.set(e.pointerId,next)
        const g=gesture.current;if(g&&planDistance(g.start,next)>5)g.moved=true
        if(other){const beforeDistance=planDistance(before,other),nextDistance=planDistance(next,other);if(beforeDistance>1&&nextDistance>1)zoomAt(nextDistance/beforeDistance,[(next[0]+other[0])/2,(next[1]+other[1])/2],[(before[0]+other[0])/2,(before[1]+other[1])/2])}
        else if(g?.moved)pan(next[0]-before[0],next[1]-before[1])
      }}
      onPointerUp={e=>endPointer(e)} onPointerCancel={e=>endPointer(e,true)} onLostPointerCapture={e=>endPointer(e,true)}
      onKeyDown={e=>{
        const key=e.key.toLowerCase(),step=e.shiftKey?100:35
        if(['arrowleft','a'].includes(key))pan(step,0)
        else if(['arrowright','d'].includes(key))pan(-step,0)
        else if(['arrowup','w'].includes(key))pan(0,step)
        else if(['arrowdown','s'].includes(key))pan(0,-step)
        else if(['+','='].includes(key))zoomAt(1.25)
        else if(['-','_'].includes(key))zoomAt(1/1.25)
        else if(['0','home'].includes(key))fit()
        else if(key==='m'&&!e.repeat)setMeasurements(v=>!v)
        else return
        e.preventDefault()
      }}>
      <defs><pattern id="floorplan-grid" width={gridStep} height={gridStep} patternUnits="userSpaceOnUse"><path d={`M ${gridStep} 0 H 0 V ${gridStep}`} fill="none" stroke="#c9e7ff" strokeOpacity=".10" strokeWidth=".7" vectorEffect="non-scaling-stroke"/></pattern></defs>
      <rect x={left-w} y={top-h} width={w*3} height={h*3} fill="url(#floorplan-grid)" pointerEvents="none"/>
      {visible.filter(p=>p.kind==='Floor').map(p=><polygon key={p.id} points={poly(p.points)} className="plan-floor"/>)}
      {rooms.map(r=><polygon key={r.id} points={poly(r.points)} className="plan-room"/>)}
      {visible.filter(p=>p.kind!=='Floor').map(p=><polygon key={p.id} data-plan-id={p.id} points={poly(p.points)} className={'plan-object plan-'+p.kind.toLowerCase()+(selectedId===p.id?' selected':'')}><title>{p.name}</title></polygon>)}
      {walls.map(w=><g key={w.id} data-plan-id={w.id} data-plan-wall="true" className="plan-arch"><line x1={w.x} y1={w.z} x2={w.endX} y2={w.endZ} strokeWidth={w.thickness}/>{w.openings.map(o=>{const l=wallLength(w);if(l<.001)return null;const dx=(w.endX-w.x)/l,dz=(w.endZ-w.z)/l;return <line key={o.id} className={o.sill>0?'plan-window':'plan-door'} x1={w.x+dx*o.offset} y1={w.z+dz*o.offset} x2={w.x+dx*(o.offset+o.width)} y2={w.z+dz*(o.offset+o.width)} strokeWidth={w.thickness*.8}/>})}</g>)}
      {rooms.filter(r=>r.points.length>2).map(r=>{const x=r.points.reduce((a,p)=>a+p[0],0)/r.points.length,y=r.points.reduce((a,p)=>a+p[1],0)/r.points.length;return <g key={r.id} className="plan-room-label" pointerEvents="none"><text x={x} y={y} fontSize={font*1.12} textAnchor="middle">{r.name}</text>{measurements&&<text x={x} y={y+font*1.35} fontSize={font*.92} textAnchor="middle">{(polygonArea(r.points)*10.7639).toFixed(0)} ft²</text>}</g>})}
      {dimensionMarks}
    </svg>
    {!points.length&&<div className="plan-empty plan-glass">No floor plan geometry available yet.</div>}
    <div className="plan-footer"><span>{measurements?'~ Scan estimates · Verify on site':'Measurements hidden'}</span>{measurements&&<span className="plan-scale"><i style={{width:scaleMeters*scale}}/>{planFeet(scaleMeters)}</span>}</div>
  </div>
}

export default function Viewer({ blob, label }: Props) {
  const container = useRef<HTMLDivElement>(null)
  const controlsRef = useRef<OrbitControls | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const modelRef = useRef<THREE.Object3D | null>(null)
  const [showCeilings, setShowCeilings] = useState(false)
  const [showFurniture, setShowFurniture] = useState(true)
  const [error, setError] = useState('')
  const [spatial,setSpatial]=useState<SpatialData>(emptySpatial)
  const [spatialReady,setSpatialReady]=useState(false)
  const [spatialStatus,setSpatialStatus]=useState('')
  const [regionName,setRegionName]=useState('')
  const [regionPoints,setRegionPoints]=useState('0,0\n3,0\n3,4\n0,4')
  const [regionHeight,setRegionHeight]=useState(2.44)
  const [regionId,setRegionId]=useState('')
  const [elevationDraft,setElevationDraft]=useState(0)
  const measureMode=useRef(false)
  const [measuring,setMeasuring]=useState(false)
  const [measurePoints,setMeasurePoints]=useState<number[][]>([])
  const planRef=useRef<SVGSVGElement>(null)
  const [planDraw,setPlanDraw]=useState(false)
  const [planStart,setPlanStart]=useState<[number,number]|null>(null)
  const [overlayStatus,setOverlayStatus]=useState('')
  const [overlayDraft,setOverlayDraft]=useState<ScanOverlay|null>(null)
  const [alignmentDraft,setAlignmentDraft]=useState({x:0,y:0,z:0,angle:0})
  const [scanOpacity,setScanOpacity]=useState(100)
  const [endpointSnap,setEndpointSnap]=useState(true)
  const [angleSnap,setAngleSnap]=useState(false)
  const [walls,setWalls]=useState<ArchWall[]>([])
  const wallEditorRef=useRef<HTMLDetailsElement>(null)
  const surfaceEditorRef=useRef<HTMLDetailsElement>(null)
  const [wallDraft,setWallDraft]=useState<ArchWall>(newWall)
  const [panelExpanded,setPanelExpanded]=useState(false)
  const [workspace,setWorkspace]=useState<'inspect'|'rooms'|'paint'|'geometry'|'scans'|'estimate'>('inspect')
  const [wallSide,setWallSide]=useState<'a'|'b'>('a')
  const [surfaceQuery,setSurfaceQuery]=useState('')
  const [bulkRoom,setBulkRoom]=useState('')
  const [bulkQuery,setBulkQuery]=useState('')
  const [bulkPaint,setBulkPaint]=useState<PaintAssignment|null>(null)
  const [coats,setCoats]=useState(2)
  const [coverage,setCoverage]=useState(350)
  const [pairStatus,setPairStatus]=useState('')
  const updateSurface=(patch:Partial<WallSurface>)=>setWallDraft(w=>({...w,surfaces:{...w.surfaces,[wallSide]:{room:'',...w.surfaces?.[wallSide],...patch}}}))
  const [archReady,setArchReady]=useState(false)
  const [archStatus,setArchStatus]=useState('')
  const [archLevel,setArchLevel]=useState('First floor')
  const [archSnap,setArchSnap]=useState(true)
  const [objects, setObjects] = useState(0)
  const [selected, setSelected] = useState<{id:string; name:string; dimensions:string} | null>(null)
  const [records,setRecords] = useState<Record<string,Survey>>({})
  const [dashboardStatus,setDashboardStatus] = useState('Loading survey progress…')
  const [dashboardOpen,setDashboardOpen] = useState(true)
  const [roomFilter,setRoomFilter]=useState('All rooms')
  const [componentSearch,setComponentSearch]=useState('')
  const [unverifiedOnly,setUnverifiedOnly]=useState(false)
  const selectById=(id:string)=>{
    let found:THREE.Mesh|undefined
    modelRef.current?.traverse(o=>{if(o instanceof THREE.Mesh&&o.userData.surveyId===id)found=o})
    if(!found)return
    const mesh:THREE.Mesh=found
    selectedRef.current=mesh
    const size=new THREE.Box3().setFromObject(mesh).getSize(new THREE.Vector3())
    setSelected({id,name:mesh.name||mesh.parent?.name||'Unnamed mesh',dimensions:[size.x,size.y,size.z].map(v=>(v*3.28084).toFixed(2)).join(' × ')+' ft (world bounds, assuming meters)'})
  }
  const [catalog,setCatalog]=useState<PaintColor[]>([])
  const [catalogStatus,setCatalogStatus]=useState('')
  const [paintBrand,setPaintBrand]=useState<PaintColor['brand']>('Sherwin-Williams')
  const [paintQuery,setPaintQuery]=useState('')
  const [paintSheen,setPaintSheen]=useState<Sheen>('Eggshell')
  const [survey,setSurvey] = useState<Survey>(blank)
  const [productStatus,setProductStatus]=useState('')
  const [specImport,setSpecImport]=useState('')
  const [opening,setOpening]=useState([0,0,0])
  const product=survey.productSpec||emptyProduct()
  const updateProduct=(p:ProductSpec)=>setSurvey(old=>({...old,productSpec:p,verified:false}))
  const [surveyStatus,setSurveyStatus] = useState('')
  const [surveyReady,setSurveyReady] = useState(false)
  const [photos,setPhotos]=useState<{name:string;url:string}[]>([])
  const [photoStatus,setPhotoStatus]=useState('')
  const [photoReload,setPhotoReload]=useState(0)
  const [originalView,setOriginalView]=useState(false)
  const [added,setAdded]=useState<Added[]>([])
  const [addedReady,setAddedReady]=useState(false)
  const [addedStatus,setAddedStatus]=useState('')
  const [editingId,setEditingId]=useState<string|null>(null)
  const [newRotation,setNewRotation]=useState(0)
  const [newName,setNewName]=useState('Wall')
  const [newSize,setNewSize]=useState<[number,number,number]>([2.4,2.4,.1])
  const [newPosition,setNewPosition]=useState<[number,number,number]>([0,1.2,0])
  const [color, setColor] = useState('#b5b5b5')
  const selectedRef = useRef<THREE.Mesh | null>(null)
  const modeRef = useRef<'overhead' | 'angled'>('overhead')
  const [mode, setMode] = useState<'overhead' | 'angled'>('overhead')
  const [graphicsError, setGraphicsError] = useState('')
  const [graphicsAttempt, setGraphicsAttempt] = useState(0)
  const fitRef = useRef<(() => void) | null>(null)
  const wakeRenderRef = useRef<(() => void) | null>(null)
  useEffect(() => {
    const host = container.current
    if (!host) return
    let disposed = false
    setError('')
    const scene = new THREE.Scene()
    scene.background = null
    const camera = new THREE.PerspectiveCamera(48, 1, 0.01, 10000)
    camera.position.set(6, 6, 8)
    cameraRef.current = camera
    setGraphicsError('')
    setObjects(0)
    let renderer:THREE.WebGLRenderer | undefined
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }) }
    catch { setGraphicsError('3D graphics are unavailable. The floor plan and property tools remain available.') }
    const canvas = renderer?.domElement ?? document.createElement('canvas')
    if(renderer){
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.outputColorSpace = THREE.SRGBColorSpace
      host.appendChild(canvas)
    }
    const contextLost = (event: Event) => {
      event.preventDefault()
      setGraphicsError('3D graphics were interrupted. Your stored scan is unchanged. Use the floor plan or retry 3D.')
    }
    canvas.addEventListener('webglcontextlost', contextLost)
    const controls = new OrbitControls(camera, canvas)
    controls.enableDamping = true
    controls.dampingFactor = .06
    controlsRef.current = controls
    scene.add(new THREE.HemisphereLight('#ffffff', '#586d88', 2.4))
    const light = new THREE.DirectionalLight('#fff5e3', 2.5)
    light.position.set(10, 18, 8)
    scene.add(light)
    const grid = new THREE.GridHelper(100, 100, '#2f4255', '#253443')
    grid.position.y = -.015
    scene.add(grid)
    const fit = () => {
      const root = modelRef.current
      if (!root) return
      const bounds = new THREE.Box3().setFromObject(root)
      const sphere = bounds.getBoundingSphere(new THREE.Sphere())
      if (!Number.isFinite(sphere.radius) || sphere.radius <= 0) return
      const vertical = THREE.MathUtils.degToRad(camera.fov / 2)
      const horizontal = Math.atan(Math.tan(vertical) * camera.aspect)
      const distance = sphere.radius / Math.sin(Math.min(vertical, horizontal)) * 1.12
      controls.target.copy(sphere.center)
      camera.position.copy(sphere.center).add((modeRef.current === 'overhead' ? new THREE.Vector3(.001, 1, .001) : new THREE.Vector3(.65, .8, .85)).normalize().multiplyScalar(distance))
      camera.near = Math.max(.001, distance / 1000)
      camera.far = distance * 30
      controls.maxDistance = distance * 8
      controls.minDistance = sphere.radius * .03
      grid.position.set(sphere.center.x, bounds.min.y - .015, sphere.center.z)
      grid.scale.setScalar(Math.max(sphere.radius * 4 / 100, .01))
      camera.updateProjectionMatrix()
      controls.update()
      controls.saveState()
    }
    fitRef.current = fit
    const outline = new THREE.BoxHelper(new THREE.Object3D(),0x49d8ff)
    outline.visible=false
    scene.add(outline)
    let down = {x:0,y:0}
    const pointerDown = (e: PointerEvent) => { down = {x:e.clientX,y:e.clientY} }
    const pointerUp = (e: PointerEvent) => {
      if (!e.isPrimary || Math.hypot(e.clientX-down.x,e.clientY-down.y)>8 || !modelRef.current) return
      const rect = canvas.getBoundingClientRect()
      const ray = new THREE.Raycaster()
      ray.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1, -(e.clientY-rect.top)/rect.height*2+1),camera)
      if(measureMode.current){const h=ray.intersectObject(modelRef.current,true).find(h=>{let o:THREE.Object3D|null=h.object;while(o){if(!o.visible)return false;o=o.parent}return h.object instanceof THREE.Mesh});if(h)setMeasurePoints(old=>old.length===1?[...old,h.point.toArray()]:[h.point.toArray()]);return}
      const hit = ray.intersectObject(modelRef.current,true).find(h => {
        let o: THREE.Object3D | null = h.object
        while(o) { if(!o.visible) return false; o=o.parent }
        return h.object instanceof THREE.Mesh && !!(h.object.userData.surveyId||h.object.userData.archWall)
      })
      const mesh = hit?.object as THREE.Mesh | undefined
      if(mesh?.userData.archWall){setPanelExpanded(true);setWorkspace('geometry');const w=mesh.userData.archWall as ArchWall;const face=hit?.face?.materialIndex;setWallDraft(w);setArchLevel(w.level);if(face===4||face===5)setWallSide(face===4?'a':'b');selectedRef.current=null;setSelected(null);if(wallEditorRef.current)wallEditorRef.current.open=true;if(surfaceEditorRef.current)surfaceEditorRef.current.open=true;return}
      if(mesh?.userData.surveyId?.startsWith('manual-'))return
      selectedRef.current = mesh ?? null
      if(mesh){setWorkspace('inspect');setPanelExpanded(true)}
      if (!mesh) {outline.visible=false;setSelected(null); return}
      outline.setFromObject(mesh);outline.visible=true
      const size = new THREE.Box3().setFromObject(mesh).getSize(new THREE.Vector3())
      setSelected({id:mesh.userData.surveyId as string,name:mesh.name || mesh.parent?.name || 'Unnamed mesh',dimensions:[size.x,size.y,size.z].map(v=>(v*3.28084).toFixed(2)).join(' × ')+' ft (world bounds, assuming meters)'})
      const mat = Array.isArray(mesh.material)?mesh.material[0]:mesh.material
      if ('color' in mat && mat.color instanceof THREE.Color) setColor('#'+mat.color.getHexString())
    }
    canvas.addEventListener('pointerdown',pointerDown)
    canvas.addEventListener('pointerup',pointerUp)
    setSelected(null)
    selectedRef.current = null
    let raf = 0
    const resize = () => { const w = host.clientWidth || 1, h = host.clientHeight || 1; camera.aspect = w / h; camera.updateProjectionMatrix(); renderer?.setSize(w, h, false); canvas.style.width = '100%'; canvas.style.height = '100%'; fit() }
    const observer = new ResizeObserver(resize)
    observer.observe(host)
    resize()
    const render = () => {
      raf = 0
      if(disposed || !renderer || modeRef.current==='overhead' || document.hidden || renderer.getContext().isContextLost())return
      controls.update()
      outline.visible=!!selectedRef.current && selectedRef.current.visible
      if(outline.visible && selectedRef.current)outline.setFromObject(selectedRef.current)
      renderer.render(scene, camera)
      raf = requestAnimationFrame(render)
    }
    const wake = () => { if(!raf)render() }
    const contextRestored = () => {setGraphicsError('');wake()}
    wakeRenderRef.current = wake
    document.addEventListener('visibilitychange',wake)
    canvas.addEventListener('webglcontextrestored',contextRestored)
    wake()
    const url = URL.createObjectURL(blob)
    new GLTFLoader().load(url, gltf => {
      if (disposed) { gltf.scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())}}); return }
      const root = gltf.scene
      modelRef.current = root
      let count = 0
      root.traverse(o => { if (o instanceof THREE.Mesh) { count++; o.userData.surveyId = 'F1-M-'+String(count).padStart(3,'0'); o.userData.originalPosition=o.position.clone();o.userData.originalScale=o.scale.clone();o.userData.originalQuaternion=o.quaternion.clone() } })
      setObjects(count)
      scene.add(root)
      root.traverse(o => { if (/ceiling/i.test(o.name)) o.visible = false })
      fit()
    }, undefined, e => { if (!disposed) setError('Could not open this model. Upload a GLB file exported from Polycam.'); console.error(e) })
    return () => {
      disposed = true
      fitRef.current = null
      wakeRenderRef.current = null
      document.removeEventListener('visibilitychange',wake)
      canvas.removeEventListener('webglcontextrestored',contextRestored)
      canvas.removeEventListener('pointerdown',pointerDown)
      canvas.removeEventListener('pointerup',pointerUp)
      canvas.removeEventListener('webglcontextlost',contextLost)
      selectedRef.current = null
      URL.revokeObjectURL(url)
      cancelAnimationFrame(raf)
      observer.disconnect()
      controls.dispose()
      outline.geometry.dispose();outline.material.dispose()
      renderer?.dispose()
      if (host.contains(canvas)) host.removeChild(canvas)
      modelRef.current?.traverse(o => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose()
          const mats = Array.isArray(o.material) ? o.material : [o.material]
          mats.forEach(m => m.dispose())
        }
      })
      modelRef.current = null
    }
  }, [blob, graphicsAttempt])
  useEffect(() => {
    modelRef.current?.traverse(obj => {
      const name = obj.name.toLowerCase()
      const isCeiling = /ceiling/.test(name)
      const isFurniture = /(chair|table|sofa|couch|stool|furniture)/.test(name)
      const correction = originalView ? undefined : (selected?.id===obj.userData.surveyId && surveyReady ? survey.correction : records[obj.userData.surveyId]?.correction)
      if(obj instanceof THREE.Mesh && obj.userData.originalPosition){
        const base = obj.userData.originalPosition as THREE.Vector3
        const scale = obj.userData.originalScale as THREE.Vector3
        obj.position.copy(base)
        obj.scale.copy(scale)
        if(obj.userData.originalQuaternion)obj.quaternion.copy(obj.userData.originalQuaternion)
        if(correction){
          obj.position.add(new THREE.Vector3(...correction.offset))
          obj.scale.multiply(new THREE.Vector3(...correction.scale))
          obj.rotateY(THREE.MathUtils.degToRad(correction.rotation||0))
        }
        obj.visible=!correction?.hidden && (!isCeiling||showCeilings) && (!isFurniture||showFurniture)
      }else if (isCeiling) obj.visible = showCeilings
      else if (isFurniture) obj.visible = showFurniture
    })
  }, [showCeilings, showFurniture, objects, records, selected, surveyReady, survey.correction, originalView])
  const surveyPath = async (id:string) => {
    const {data,error} = await supabase.auth.getUser()
    if(error || !data.user) throw new Error('Sign in again')
    const hash = await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())
    const fingerprint = Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')
    return data.user.id+'/surveys/'+fingerprint+'/'+id+'.json'
  }
  useEffect(()=>{
    let active=true
    setSurvey({...blank(),category:classify(selected?.name ?? '')});setSurveyReady(false);setSurveyStatus('')
    if(selected) {
      const id=selected.id
      void (async()=>{
        try {
          const path=await surveyPath(id)
          const folder=path.slice(0,path.lastIndexOf('/'))
          const filename=id+'.json'
          const {data,error}=await supabase.storage.from(BUCKET).list(folder,{search:filename})
          if(error)throw error
          if(data?.some(x=>x.name===filename)){
            const result=await supabase.storage.from(BUCKET).download(path)
            if(result.error)throw result.error
            const record=JSON.parse(await result.data.text())
            if(active)setSurvey({...blank(),category:classify(selected.name),...record})
          }
          if(active)setSurveyReady(true)
        }catch(e){if(active)setSurveyStatus('Could not load survey: '+(e instanceof Error?e.message:String(e)))}
      })()
    }
    return ()=>{active=false}
  },[selected,blob])
  useEffect(()=>{
    let live=true
    setRecords({});setDashboardStatus('Loading survey progress…')
    void (async()=>{
      try{
        const path=await surveyPath('index')
        const folder=path.slice(0,path.lastIndexOf('/'))
        const bucket=supabase.storage.from(BUCKET)
        const files=[]
        for(let offset=0;;offset+=100){
          const result=await bucket.list(folder,{limit:100,offset,sortBy:{column:'name',order:'asc'}})
          if(result.error)throw result.error
          files.push(...result.data.filter(x=>/^F1-M-\d+\.json$/.test(x.name)))
          if(result.data.length<100)break
        }
        const entries: [string,Survey][]=[]
        for(let i=0;i<files.length;i+=8){
          const batch=await Promise.all(files.slice(i,i+8).map(async file=>{
            const result=await bucket.download(folder+'/'+file.name)
            if(result.error)throw result.error
            return [file.name.slice(0,-5),JSON.parse(await result.data.text())] as [string,Survey]
          }))
          entries.push(...batch)
        }
        if(live){setRecords(Object.fromEntries(entries));setDashboardStatus('')}
      }catch(e){if(live)setDashboardStatus('Progress unavailable: '+(e instanceof Error?e.message:String(e)))}
    })()
    return ()=>{live=false}
  },[blob])
  useEffect(()=>{
    let live=true
    const urls:string[]=[]
    setPhotos([]);setPhotoStatus('')
    if(selected)void (async()=>{
      try{
        const folder=(await surveyPath(selected.id)).replace(/\.json$/,'')+'/photos'
        const bucket=supabase.storage.from(BUCKET)
        const result=await bucket.list(folder,{limit:100})
        if(result.error)throw result.error
        const next=[]
        for(const file of result.data){
          const d=await bucket.download(folder+'/'+file.name)
          if(d.error)throw d.error
          if(!live)return
          const url=URL.createObjectURL(d.data);urls.push(url);next.push({name:file.name,url})
        }
        if(live)setPhotos(next)
      }catch(e){if(live)setPhotoStatus('Photos unavailable: '+String(e instanceof Error?e.message:e))}
    })()
    return ()=>{live=false;urls.forEach(url=>URL.revokeObjectURL(url))}
  },[selected,blob,photoReload])
  const uploadPhoto=async(file:File)=>{
    if(!selected)return
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>15*1024*1024){setPhotoStatus('Choose a JPEG, PNG or WebP under 15 MB.');return}
    setPhotoStatus('Uploading…')
    try{
      const folder=(await surveyPath(selected.id)).replace(/\.json$/,'')+'/photos'
      const ext=file.type==='image/jpeg'?'jpg':file.type==='image/png'?'png':'webp'
      const result=await supabase.storage.from(BUCKET).upload(folder+'/'+crypto.randomUUID()+'.'+ext,file,{contentType:file.type,upsert:false})
      if(result.error)throw result.error
      setPhotoReload(n=>n+1)
    }catch(e){setPhotoStatus('Upload failed: '+String(e instanceof Error?e.message:e))}
  }
  useEffect(()=>{
    let live=true
    setAdded([]);setAddedReady(false);setEditingId(null)
    void (async()=>{
      try{
        const path=await surveyPath('added-geometry')
        const bucket=supabase.storage.from(BUCKET)
        const result=await bucket.list(path.slice(0,path.lastIndexOf('/')),{search:'added-geometry.json'})
        if(result.error)throw result.error
        if(result.data.some(x=>x.name==='added-geometry.json')){
          const d=await bucket.download(path)
          if(d.error)throw d.error
          if(live)setAdded(JSON.parse(await d.data.text()))
        }
        if(live)setAddedReady(true)
      }catch(e){if(live)setAddedStatus('Load failed: '+String(e))}
    })()
    return ()=>{live=false}
  },[blob])
  useEffect(()=>{
    const root=modelRef.current
    if(!root||!objects)return
    const group=new THREE.Group()
    group.name='Manual geometry'
    root.add(group)
    if(!originalView)for(const item of added){
      const mesh=new THREE.Mesh(new THREE.BoxGeometry(...item.size),new THREE.MeshStandardMaterial({color:0x9db6c4,transparent:true,opacity:.8}))
      mesh.name=item.name
      mesh.position.set(...item.position)
      mesh.rotation.y=THREE.MathUtils.degToRad(item.rotation||0)
      mesh.userData.surveyId=item.id
      group.add(mesh)
    }
    return ()=>{root.remove(group);group.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();(o.material as THREE.Material).dispose()}})}
  },[added,objects,originalView,blob])
  const persistAdded=async(next:Added[])=>{
    if(!addedReady)return
    setAddedReady(false);setAddedStatus('Saving…')
    try{
      const path=await surveyPath('added-geometry')
      const result=await supabase.storage.from(BUCKET).upload(path,new Blob([JSON.stringify(next)],{type:'application/json'}),{upsert:true,contentType:'application/json'})
      if(result.error)throw result.error
      setAdded(next);setAddedStatus('Saved privately')
    }catch(e){setAddedStatus('Save failed: '+String(e))}
    finally{setAddedReady(true)}
  }
  const rooms=['Entryway','Back dining room','Kitchen','Kitchen pantry closet','Living room','Closet','Half bathroom','Garage','Hallway / stairs']
  const checks=['Scan coverage inspected','Room dimensions physically checked','Openings and boundaries checked','Missing geometry reviewed','Visible systems documented','Materials and condition documented']
  const [roomChecks,setRoomChecks]=useState<Record<string,{checks:string[];notes:string}>>({})
  const [reviewRoom,setReviewRoom]=useState('Entryway')
  const [reviewReady,setReviewReady]=useState(false)
  const [reviewStatus,setReviewStatus]=useState('')
  useEffect(()=>{
    let live=true
    setRoomChecks({});setReviewReady(false);setReviewStatus('Loading…')
    void(async()=>{try{
      const path=await surveyPath('room-verification')
      const bucket=supabase.storage.from(BUCKET)
      const list=await bucket.list(path.slice(0,path.lastIndexOf('/')),{search:'room-verification.json'})
      if(list.error)throw list.error
      if(list.data.some(x=>x.name==='room-verification.json')){
        const d=await bucket.download(path);if(d.error)throw d.error
        const value=JSON.parse(await d.data.text())
        if(live)setRoomChecks(value)
      }
      if(live){setReviewReady(true);setReviewStatus('')}
    }catch(e){if(live)setReviewStatus('Load failed: '+String(e))}})()
    return()=>{live=false}
  },[blob])
  const review=roomChecks[reviewRoom]||{checks:[],notes:''}
  const updateReview=(value:{checks:string[];notes:string})=>{setRoomChecks(old=>({...old,[reviewRoom]:value}));setReviewStatus('Unsaved changes')}
  const saveReview=async()=>{
    if(!reviewReady)return
    setReviewReady(false);setReviewStatus('Saving…')
    try{
      const path=await surveyPath('room-verification')
      const result=await supabase.storage.from(BUCKET).upload(path,new Blob([JSON.stringify(roomChecks)],{type:'application/json'}),{upsert:true,contentType:'application/json'})
      if(result.error)throw result.error
      setReviewStatus('Saved privately')
    }catch(e){setReviewStatus('Save failed: '+String(e))}
    finally{setReviewReady(true)}
  }
  useEffect(()=>{
    let live=true;setArchReady(false);setWalls([])
    void(async()=>{try{const path=await surveyPath('architecture-v1');const folder=path.slice(0,path.lastIndexOf('/'));const list=await supabase.storage.from(BUCKET).list(folder,{search:'architecture-v1.json'});if(list.error)throw list.error;let data:ArchWall[]=[];if(list.data.some(x=>x.name==='architecture-v1.json')){const r=await supabase.storage.from(BUCKET).download(path);if(r.error)throw r.error;data=JSON.parse(await r.data.text());if(!Array.isArray(data)||!data.every(wallValid))throw Error('Invalid architecture data')}if(live){setWalls(data);setArchReady(true);setArchStatus('Architecture loaded')}}catch(e){if(live)setArchStatus(String(e))}})()
    return()=>{live=false}
  },[blob])
  useEffect(()=>{
    let live=true;setSpatialReady(false);setSpatial(emptySpatial())
    void(async()=>{try{const path=await surveyPath('spatial-v1');const folder=path.slice(0,path.lastIndexOf('/'));const list=await supabase.storage.from(BUCKET).list(folder,{search:'spatial-v1.json'});if(list.error)throw list.error;let data=emptySpatial();if(list.data.some(x=>x.name==='spatial-v1.json')){const r=await supabase.storage.from(BUCKET).download(path);if(r.error)throw r.error;data=JSON.parse(await r.data.text())}if(live){setSpatial(data);setAlignmentDraft(data.alignment||{x:0,y:0,z:0,angle:0});setSpatialReady(true)}}catch(e){if(live)setSpatialStatus(String(e))}})()
    return()=>{live=false}
  },[blob])
  const saveSpatial=async(next:SpatialData)=>{
    if(!spatialReady)return
    setSpatialReady(false)
    try{const path=await surveyPath('spatial-v1');const r=await supabase.storage.from(BUCKET).upload(path,new Blob([JSON.stringify(next)],{type:'application/json'}),{upsert:true,contentType:'application/json'});if(r.error)throw r.error;setSpatial(next);setSpatialStatus('Saved')}catch(e){setSpatialStatus(String(e))}finally{setSpatialReady(true)}
  }
  useEffect(()=>{
    const root=modelRef.current;if(!root||!objects||originalView)return
    const group=new THREE.Group();root.add(group)
    const mat=new THREE.MeshStandardMaterial({color:0x9b8b74,side:THREE.DoubleSide})
    for(const r of spatial.rooms.filter(r=>r.level===archLevel)){
      const shape=new THREE.Shape();r.points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath()
      for(const y of [0,...(showCeilings?[r.height]:[])]){const mesh=new THREE.Mesh(new THREE.ShapeGeometry(shape),mat);mesh.rotation.x=-Math.PI/2;mesh.position.y=(spatial.elevations[r.level]||0)+y;group.add(mesh)}
    }
    return()=>{root.remove(group);group.traverse(o=>{if(o instanceof THREE.Mesh)o.geometry.dispose()});mat.dispose()}
  },[spatial,archLevel,objects,originalView,showCeilings,blob])
  useEffect(()=>{
    const root=modelRef.current;if(!root||!objects)return
    const originals=new Map<THREE.Material,{opacity:number;transparent:boolean;depthWrite:boolean}>()
    root.traverse(o=>{if(o instanceof THREE.Mesh&&/^F1-M-/.test(o.userData.surveyId||'')){for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!originals.has(m))originals.set(m,{opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite});m.opacity=originalView?1:scanOpacity/100;m.transparent=m.opacity<1;m.depthWrite=m.opacity===1;m.needsUpdate=true}}})
    return()=>{originals.forEach((v,m)=>{Object.assign(m,v);m.needsUpdate=true})}
  },[scanOpacity,objects,originalView,blob])
  useEffect(()=>{
    const root=modelRef.current;if(!root||!objects||originalView)return
    const a=spatial.alignment;if(!a)return
    // Move only original top-level scan branches, not generated architecture groups.
    const branches=root.children.filter(child=>{let found=false;child.traverse(o=>{if(o instanceof THREE.Mesh&&/^F1-M-/.test(o.userData.surveyId||''))found=true});return found})
    const matrix=new THREE.Matrix4().makeRotationY(a.angle*Math.PI/180);matrix.setPosition(a.x,a.y,a.z)
    const saved=branches.map(o=>({o,p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()}))
    branches.forEach(o=>{o.updateMatrix();o.matrix.premultiply(matrix);o.matrix.decompose(o.position,o.quaternion,o.scale)})
    return()=>{saved.forEach(({o,p,q,s})=>{o.position.copy(p);o.quaternion.copy(q);o.scale.copy(s)})}
  },[spatial.alignment,objects,originalView,blob])
  const uploadOverlay=async(file:File)=>{
    if(!spatialReady||!file.name.toLowerCase().endsWith('.glb'))return
    setOverlayStatus('Uploading private scan…')
    try{const id=crypto.randomUUID();const path=(await surveyPath('spatial-v1')).replace(/\.json$/,'')+'/overlays/'+id+'.glb';const r=await supabase.storage.from(BUCKET).upload(path,file,{contentType:'model/gltf-binary'});if(r.error)throw r.error;const overlay:ScanOverlay={id,name:file.name,path,level:archLevel,x:0,y:0,z:0,angle:0,opacity:.6,visible:true};await saveSpatial({...spatial,overlays:[...(spatial.overlays||[]),overlay]});setOverlayDraft(overlay);setOverlayStatus('Upload finished; check saved record status')}catch(e){setOverlayStatus(String(e))}
  }
  useEffect(()=>{
    const root=modelRef.current;if(!root||!objects||originalView)return
    let live=true;const group=new THREE.Group();root.add(group)
    const dispose=(model:THREE.Object3D)=>model.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose()}})
    for(const a of (spatial.overlays||[]).filter(a=>a.visible&&a.level===archLevel)){void(async()=>{try{const r=await supabase.storage.from(BUCKET).download(a.path);if(r.error)throw r.error;const gltf=await new GLTFLoader().parseAsync(await r.data.arrayBuffer(),'');if(!live){dispose(gltf.scene);return}const wrapper=new THREE.Group();wrapper.position.set(a.x,a.y,a.z);wrapper.rotation.y=a.angle*Math.PI/180;gltf.scene.traverse(o=>{if(o instanceof THREE.Mesh){delete o.userData.surveyId;for(const m of Array.isArray(o.material)?o.material:[o.material]){m.opacity=a.opacity;m.transparent=a.opacity<1;m.depthWrite=a.opacity===1;m.needsUpdate=true}}});wrapper.add(gltf.scene);group.add(wrapper)}catch(e){if(live)setOverlayStatus(a.name+': '+String(e))}})()}
    return()=>{live=false;root.remove(group);dispose(group)}
  },[spatial.overlays,archLevel,objects,originalView,blob])
  const downloadExport=(data:Blob,name:string)=>{const url=URL.createObjectURL(data);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
  const exportGeometry=async()=>{try{if(!modelRef.current)return;const result=await new GLTFExporter().parseAsync(modelRef.current,{binary:true,onlyVisible:true});if(result instanceof ArrayBuffer)downloadExport(new Blob([result],{type:'model/gltf-binary'}),'visible-model.glb')}catch(e){setArchStatus('Export failed: '+String(e))}}
  const draftScanWall=()=>{
    const root=modelRef.current,mesh=selectedRef.current;if(!root||!mesh||!surveyReady||!archReady)return
    const linked=walls.find(w=>w.id===survey.wallLink?.wallId)
    if(linked){setWallDraft(linked);setArchLevel(linked.level);setWorkspace('geometry');setPanelExpanded(true);if(wallEditorRef.current)wallEditorRef.current.open=true;return}
    root.updateWorldMatrix(true,true)
    const pos=mesh.geometry.getAttribute('position');if(!pos||!pos.count)return
    const matrix=new THREE.Matrix4().copy(root.matrixWorld).invert().multiply(mesh.matrixWorld)
    const points:THREE.Vector3[]=[];const box=new THREE.Box3()
    for(let i=0;i<pos.count;i++){const p=new THREE.Vector3().fromBufferAttribute(pos,i).applyMatrix4(matrix);points.push(p);box.expandByPoint(p)}
    const center=box.getCenter(new THREE.Vector3());let xx=0,zz=0,xz=0
    for(const p of points){const x=p.x-center.x,z=p.z-center.z;xx+=x*x;zz+=z*z;xz+=x*z}
    const angle=.5*Math.atan2(2*xz,xx-zz),dx=Math.cos(angle),dz=Math.sin(angle)
    let lo=Infinity,hi=-Infinity,left=Infinity,right=-Infinity
    for(const p of points){const x=p.x-center.x,z=p.z-center.z,u=x*dx+z*dz,v=-x*dz+z*dx;lo=Math.min(lo,u);hi=Math.max(hi,u);left=Math.min(left,v);right=Math.max(right,v)}
    const mid=(left+right)/2,x=center.x-mid*dz,z=center.z+mid*dx,base=spatial.elevations[archLevel]||0
    const w:ArchWall={...newWall(),level:archLevel,x:x+lo*dx,z:z+lo*dz,endX:x+hi*dx,endZ:z+hi*dz,height:box.max.y-base,thickness:Math.max(.114,right-left),surfaces:{a:{room:survey.room,paint:survey.proposedPaint},b:{room:''}}}
    if(!wallValid(w)){setPairStatus('Cannot infer valid wall dimensions. Create a wall manually.');return}
    setWallDraft(w);setArchSnap(false);setAngleSnap(false);setEndpointSnap(false);setWorkspace('geometry');setPanelExpanded(true);setArchStatus('Draft inferred from scan bounds. Verify endpoints, thickness, level and openings before saving. Original scan remains visible.');if(wallEditorRef.current)wallEditorRef.current.open=true
  }
  const pairCandidate=(mesh:THREE.Mesh,r:Survey)=>{
    const root=modelRef.current;if(!root||!r.room)return undefined
    root.updateWorldMatrix(true,true)
    const box=new THREE.Box3().setFromObject(mesh),p=root.worldToLocal(box.getCenter(new THREE.Vector3()))
    const candidates=walls.filter(w=>w.level===archLevel&&wallValid(w)).flatMap(w=>{
      const l=wallLength(w),dx=(w.endX-w.x)/l,dz=(w.endZ-w.z)/l,along=(p.x-w.x)*dx+(p.z-w.z)*dz,side=-(p.x-w.x)*dz+(p.z-w.z)*dx
      if(along<-.1||along>l+.1||Math.abs(side)>w.thickness/2+.2||p.y<(spatial.elevations[w.level]||0)-.1||p.y>(spatial.elevations[w.level]||0)+w.height+.1)return []
      return (['a','b'] as const).filter(face=>w.surfaces?.[face]?.room.trim().toLowerCase()===r.room.trim().toLowerCase()).map(face=>({wallId:w.id,face,distance:Math.abs(side-(face==='a'?1:-1)*w.thickness/2)}))
    }).sort((a,b)=>a.distance-b.distance)
    return candidates.length&&(!candidates[1]||candidates[1].distance-candidates[0].distance>.1)?{wallId:candidates[0].wallId,face:candidates[0].face}:undefined
  }
  const autoPair=()=>{const mesh=selectedRef.current;if(!mesh||!surveyReady)return;const link=pairCandidate(mesh,survey);if(!link){setPairStatus('No unambiguous match. Check room assignments and alignment, or link manually.');return}setSurvey(old=>({...old,wallLink:link,verified:false}));setPairStatus('Match found; review and save survey.')}
  const roomFaces=walls.filter(w=>w.level===archLevel).flatMap(w=>(['a','b'] as const).filter(k=>!!bulkRoom.trim()&&w.surfaces?.[k]?.room.trim().toLowerCase()===bulkRoom.trim().toLowerCase()).map(k=>({w,k,surface:w.surfaces![k]!,area:Math.max(0,wallLength(w)*w.height-w.openings.reduce((a,o)=>a+o.width*o.height,0))})))
  const applyRoomPaint=()=>{if(!bulkPaint||!roomFaces.some(f=>!f.surface.accent))return;const next=walls.map(w=>{const faces=roomFaces.filter(f=>f.w.id===w.id&&!f.surface.accent);if(!faces.length)return w;const surfaces={...w.surfaces};for(const f of faces)surfaces[f.k]={...f.surface,paint:bulkPaint};return {...w,surfaces}});void persistWalls(next);const updated=next.find(w=>w.id===wallDraft.id);if(updated)setWallDraft(updated)}
  const persistWalls=async(next:ArchWall[])=>{
    if(!archReady||!next.every(wallValid)){setArchStatus('Invalid wall or overlapping/out-of-bounds opening');return}
    setArchReady(false)
    try{const path=await surveyPath('architecture-v1');const r=await supabase.storage.from(BUCKET).upload(path,new Blob([JSON.stringify(next)],{type:'application/json'}),{upsert:true,contentType:'application/json'});if(r.error)throw r.error;setWalls(next);setArchStatus('Saved')}catch(e){setArchStatus(String(e))}finally{setArchReady(true)}
  }
  useEffect(()=>{
    const root=modelRef.current;if(!root||!objects||originalView)return
    const group=new THREE.Group();root.add(group)
    const material=new THREE.MeshStandardMaterial({color:0xc9c5b9})
    const finishes:THREE.Material[]=[]
    for(const w of walls.filter(w=>w.level===archLevel)){
      const l=wallLength(w),shape=new THREE.Shape();shape.moveTo(0,0);shape.lineTo(l,0);shape.lineTo(l,w.height);shape.lineTo(0,w.height);shape.closePath()
      // Split at opening edges, producing solid rectangular cells without boolean operations.
      const xs=[...new Set([0,l,...w.openings.flatMap(o=>[o.offset,o.offset+o.width])])].sort((a,b)=>a-b)
      const ys=[...new Set([0,w.height,...w.openings.flatMap(o=>[o.sill,o.sill+o.height])])].sort((a,b)=>a-b)
      const face=(p?:PaintAssignment)=>{if(!p)return material;const m=new THREE.MeshStandardMaterial({color:p.hex,roughness:sheenRoughness[p.sheen]??.75,emissive:p.hex,emissiveIntensity:.15});finishes.push(m);return m};const a=face(w.surfaces?.a?.paint),b=face(w.surfaces?.b?.paint);
      const wall=new THREE.Group();wall.position.set(w.x,spatial.elevations[w.level]||0,w.z);wall.rotation.y=-Math.atan2(w.endZ-w.z,w.endX-w.x)
      for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++){const x=(xs[i]+xs[i+1])/2,y=(ys[j]+ys[j+1])/2;if(w.openings.some(o=>x>o.offset&&x<o.offset+o.width&&y>o.sill&&y<o.sill+o.height))continue;const m=new THREE.Mesh(new THREE.BoxGeometry(xs[i+1]-xs[i],ys[j+1]-ys[j],w.thickness),[material,material,material,material,a,b]);m.position.set(x,y,0);m.userData.archWall=w;wall.add(m)}
      group.add(wall)
    }
    return()=>{root.remove(group);group.traverse(o=>{if(o instanceof THREE.Mesh)o.geometry.dispose()});material.dispose();finishes.forEach(m=>m.dispose())}
  },[walls,archLevel,objects,originalView,blob,spatial])
  const uploadProductAsset=async(file:File)=>{
    if(!selected||!surveyReady)return
    if(!file.name.toLowerCase().endsWith('.glb')||file.size>30*1024*1024){setProductStatus('Choose a self-contained GLB under 30 MB');return}
    const id=selected.id
    try{
      const path=(await surveyPath(id)).replace(/\.json$/,'')+'/assets/'+crypto.randomUUID()+'.glb'
      const result=await supabase.storage.from(BUCKET).upload(path,file,{contentType:'model/gltf-binary'})
      if(result.error)throw result.error
      setSurvey(old=>selectedRef.current?.userData.surveyId===id?{...old,productSpec:{...(old.productSpec||emptyProduct()),asset:path},verified:false}:old)
      setProductStatus('Uploaded privately; save survey to link asset')
    }catch(e){setProductStatus('Upload failed: '+String(e))}
  }
  useEffect(()=>{
    const root=modelRef.current
    if(!root||!objects||originalView)return
    let live=true
    const group=new THREE.Group();root.add(group)
    const meshes:THREE.Mesh[]=[]
    root.traverse(o=>{if(o instanceof THREE.Mesh&&o.userData.surveyId)meshes.push(o)})
    const hidden:THREE.Mesh[]=[]
    const dispose=(o:THREE.Object3D)=>o.traverse(x=>{if(x instanceof THREE.Mesh){x.geometry.dispose();for(const m of Array.isArray(x.material)?x.material:[x.material])m.dispose()}})
    for(const mesh of meshes){
      const p=records[mesh.userData.surveyId]?.productSpec
      if(!p?.replace||!validProduct(p)||!mesh.visible)continue
      const center=new THREE.Box3().setFromObject(mesh).getCenter(new THREE.Vector3())
      root.worldToLocal(center)
      const place=(obj:THREE.Object3D)=>{if(!live){dispose(obj);return}obj.position.copy(center);obj.quaternion.copy(mesh.getWorldQuaternion(new THREE.Quaternion()).premultiply(root.getWorldQuaternion(new THREE.Quaternion()).invert()));group.add(obj);mesh.visible=false;hidden.push(mesh)}
      if(p.asset){void(async()=>{try{const result=await supabase.storage.from(BUCKET).download(p.asset!);if(result.error)throw result.error;const gltf=await new GLTFLoader().parseAsync(await result.data.arrayBuffer(),'');const model=gltf.scene;const bounds=new THREE.Box3().setFromObject(model);const size=bounds.getSize(new THREE.Vector3());if(Math.min(size.x,size.y,size.z)<=0)throw Error('Invalid asset bounds');const wrapper=new THREE.Group();model.position.sub(bounds.getCenter(new THREE.Vector3()));wrapper.add(model);wrapper.scale.set(p.width/1000/size.x,p.height/1000/size.y,p.depth/1000/size.z);place(wrapper)}catch{if(live)place(proceduralProduct(p))}})()}
      else place(proceduralProduct(p))
    }
    return()=>{live=false;root.remove(group);dispose(group);hidden.forEach(m=>{m.visible=true})}
  },[records,objects,originalView,blob,showCeilings,showFurniture])
  const saveSurvey=async()=>{
    if(!selected||!surveyReady)return
    if(survey.verified && (!survey.room || !survey.category || !survey.measurements.trim())) {setSurveyStatus('Enter room, category and physical measurements before verifying.');return}
    if(survey.correction && (!survey.correction.offset.every(v=>Number.isFinite(v)&&Math.abs(v)<=20)||!survey.correction.scale.every(v=>Number.isFinite(v)&&v>=.01&&v<=10))){setSurveyStatus('Correction out of range.');return}
    if(survey.productSpec?.replace&&!validProduct(survey.productSpec)){setSurveyStatus('Enter valid product dimensions before replacing geometry.');return}
    setSurveyStatus('Saving…')
    try{
      const path=await surveyPath(selected.id)
      const bucket=supabase.storage.from(BUCKET)
      const payload=new Blob([JSON.stringify({...survey,componentId:selected.id,scanName:selected.name,scanDimensions:selected.dimensions,updatedAt:new Date().toISOString()})],{type:'application/json'})
      const result=await bucket.upload(path,payload,{upsert:true,contentType:'application/json'})
      if(result.error)throw result.error
      setRecords(previous=>({...previous,[selected.id]:{...survey}}))
      setSurveyStatus('Saved privately')
    }catch(e){setSurveyStatus('Save failed: '+(e instanceof Error?e.message:String(e)))}
  }
  const [planReset,setPlanReset]=useState(0)
  const reset = () => {if(mode==='overhead')setPlanReset(v=>v+1);else fitRef.current?.()}
  const planItems:{id:string;name:string;kind:string;points:[number,number][]}[]=[]
  if(mode==='overhead'&&modelRef.current&&objects){
    const root=modelRef.current;root.updateWorldMatrix(true,true)
    const inverse=root.matrixWorld.clone().invert()
    root.traverse(o=>{if(!(o instanceof THREE.Mesh)||!o.userData.surveyId)return;const id=String(o.userData.surveyId),name=o.name||o.parent?.name||id,kind=records[id]?.category||classify(name)||classify(o.parent?.name||'');if(!['Wall','Door','Window','Floor','Cabinet','Furniture','Appliance','Fixture'].includes(kind))return;if(records[id]?.correction?.hidden)return;const g=o.geometry;g.computeBoundingBox();const b=g.boundingBox;if(!b)return;const m=inverse.clone().multiply(o.matrixWorld);const pts:[number,number][]=[];for(const [x,z] of [[b.min.x,b.min.z],[b.max.x,b.min.z],[b.max.x,b.max.z],[b.min.x,b.max.z]]){const p=new THREE.Vector3(x,b.min.y,z).applyMatrix4(m);pts.push([p.x,p.z])}if(pts.every(p=>p.every(Number.isFinite)))planItems.push({id,name,kind,points:pts})})
  }
  const planWalls=walls.filter(w=>w.level===archLevel),planRooms=spatial.rooms.filter(r=>r.level===archLevel)
  const changeMode = (next: 'overhead' | 'angled') => {modeRef.current=next;setMode(next);fitRef.current?.();wakeRenderRef.current?.()}
  useEffect(()=>{let live=true;void loadPaintCatalog().then(rows=>{if(live){setCatalog(rows);setCatalogStatus(rows.length+' cached colors')}}).catch(e=>{if(live)setCatalogStatus(String(e))});return()=>{live=false}},[])
  useEffect(()=>{
    const root=modelRef.current;if(!root||!objects||originalView)return
    const changed:{mesh:THREE.Mesh;original:THREE.Material|THREE.Material[];painted:THREE.Material}[]=[]
    root.traverse(o=>{if(!(o instanceof THREE.Mesh)||!o.userData.surveyId)return;const r=selected?.id===o.userData.surveyId&&surveyReady?survey:records[o.userData.surveyId];const p=r?.proposedPaint;if(!p||r.category!=='Wall')return;const original=o.material;const options={color:p.hex,side:THREE.DoubleSide,opacity:scanOpacity/100,transparent:scanOpacity<100,depthWrite:scanOpacity===100};const normals=o.geometry.getAttribute('normal');const usable=normals&&normals.count===o.geometry.getAttribute('position')?.count&&Array.from({length:Math.min(normals.count,32)},(_,i)=>Math.hypot(normals.getX(i),normals.getY(i),normals.getZ(i))).some(n=>Number.isFinite(n)&&n>.01);const painted=usable?new THREE.MeshStandardMaterial({...options,roughness:sheenRoughness[p.sheen]??.75,metalness:0,emissive:p.hex,emissiveIntensity:.3}):new THREE.MeshBasicMaterial(options);o.material=Array.isArray(original)?original.map(()=>painted):painted;changed.push({mesh:o,original,painted})})
    return()=>{for(const {mesh,original,painted} of changed){mesh.material=original;painted.dispose()}}
  },[objects,records,selected,surveyReady,survey,originalView,scanOpacity,blob])
  const paint = (value:string) => {
    setColor(value)
    const mesh=selectedRef.current
    if(!mesh)return
    const recolor=(m:THREE.Material)=>{
      const copy=m.clone()
      if('color' in copy && copy.color instanceof THREE.Color)copy.color.set(value)
      return copy
    }
    mesh.material=Array.isArray(mesh.material)?mesh.material.map(recolor):recolor(mesh.material)
  }
  return <section className="viewer-wrap twin-workspace" aria-label="3D model viewer"><style>{` .sheet-toggle{display:none} .twin-workspace{display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,350px);grid-template-rows:auto auto minmax(0,1fr) auto;min-width:0}.twin-workspace .viewer-toolbar,.twin-workspace .view-modes{grid-column:1/-1}.twin-workspace .canvas{grid-column:1;grid-row:3;height: min(72dvh,850px);min-height:360px}.twin-workspace .workspace-panel{grid-column:2;grid-row:3;min-width:0;max-height:min(72dvh,850px);overflow:auto;border-left:1px solid #344b5e;background:#172431}.twin-workspace .viewer-bottom{grid-column:1/-1}.workspace-tabs{display:flex;gap:4px;overflow-x:auto;padding:8px;position:sticky;top:0;background:#172431;z-index:2}.workspace-tabs button,.view-modes button{border:1px solid #40566a;border-radius:8px;padding:9px 12px;background:#223447;color:#e7eff8;white-space:nowrap;min-height:40px}.workspace-tabs button[aria-pressed=true],.view-modes button[aria-pressed=true]{background:#67b4cf;color:#10212c}.workspace-panel [hidden]{display:none!important}.workspace-panel details{border:1px solid #344b5e;border-radius:9px;padding:10px;min-width:0}.workspace-panel summary{cursor:pointer;font-weight:650;padding:5px 0}.workspace-panel details[open]>summary{margin-bottom:12px}.workspace-panel .survey-form button{font-size:13px;min-height:40px;padding:8px}.workspace-panel .survey-form{min-width:0}.workspace-panel .survey-form input,.workspace-panel .survey-form select{max-width:100%}@media(max-width:1000px){.sheet-toggle{display:block;width:100%;min-height:44px;background:#223447;color:#e7eff8;border:0;border-bottom:1px solid #40566a;font-weight:600}.workspace-panel.collapsed>div,.workspace-panel.collapsed>section{display:none!important}.workspace-panel.expanded{position:fixed;bottom:0;left:0;right:0;z-index:18;max-height:55dvh!important;overflow:auto;overscroll-behavior:contain;border-radius:18px 18px 0 0;box-shadow:0 -12px 40px #0008;padding-bottom:env(safe-area-inset-bottom)}.twin-workspace{display:flex;flex-direction:column}.twin-workspace .canvas{height:55dvh;min-height:240px}.twin-workspace .workspace-panel{max-height:none;border-left:0;border-top:1px solid #344b5e}.workspace-tabs{position:sticky;top:44px}.sheet-toggle{position:sticky;top:0;z-index:3}.twin-workspace .viewer-bottom{order:2}}`}</style><style>{`
.floor-plan{position:absolute;inset:0;display:grid;grid-template-rows:auto minmax(0,1fr) auto;overflow:hidden;color:#e7f3ff;background:radial-gradient(ellipse at 15% 15%,#85bbef1f,transparent 60%),radial-gradient(ellipse at 92% 80%,#72a6b91c,transparent 65%),#0b182d38;isolation:isolate}
.plan-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 12px 6px;z-index:1}
.plan-glass{border:1px solid var(--glass-edge,#dceaff30);border-radius:18px;background:linear-gradient(145deg,#d5ecff24,#a9c8ed0c),var(--glass,#19273975);box-shadow:inset 0 1px 0 #ffffff26,0 5px 18px #0002;backdrop-filter:blur(20px) saturate(155%);-webkit-backdrop-filter:blur(20px) saturate(155%)}
.plan-nav,.plan-options{display:flex;align-items:center;gap:3px;padding:4px;min-width:0}
.plan-options{margin-left:auto}
.plan-toolbar button{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:38px;min-height:36px;padding:6px 10px;border:1px solid transparent;border-radius:12px;background:transparent;color:#e9f4ff;font-size:12px;font-weight:650;white-space:nowrap}
.plan-toolbar button:hover{background:#d1e9ff20}
.plan-toolbar button[aria-pressed=true]{background:linear-gradient(145deg,#d0edff90,#7cbcf06b);color:#081b2b;border-color:#e9f7ff80;box-shadow:inset 0 1px 0 #ffffff40}
.plan-percent{font-size:11px;font-variant-numeric:tabular-nums;color:#c3d9ed;min-width:35px;text-align:center}
.plan-drawing{width:100%;height:100%;min-height:0;display:block;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;outline:none}
.plan-drawing:focus-visible{outline:2px solid var(--accent,#a4d8ff);outline-offset:-3px;border-radius:10px}
.plan-drawing.dragging,.plan-drawing.dragging *{cursor:grabbing!important}
.plan-floor{fill:#c6e6ff12;stroke:#c6e6ff42;stroke-width:1;vector-effect:non-scaling-stroke;pointer-events:none}
.plan-room{fill:#78c7f414;stroke:#9cd8ff70;stroke-width:1;vector-effect:non-scaling-stroke;pointer-events:none}
.plan-object{fill:#c4d9ee35;stroke:#b8cfe77a;stroke-width:1;vector-effect:non-scaling-stroke;cursor:pointer}
.plan-wall{fill:#a8cbe4a6;stroke:#e1f3ffa6}
.plan-door{fill:#e7bd7da6;stroke:#f2d4a2}
.plan-window{fill:#63cbfac4;stroke:#a5e5ff}
.plan-object:hover,.plan-object.selected{stroke:#fff;stroke-width:2;filter:brightness(1.28)}
.plan-arch{stroke:#d3e7f7;cursor:pointer}
.plan-arch .plan-window{stroke:#61c9fa}
.plan-arch .plan-door{stroke:#ecc88f}
.plan-room-label text,.plan-dimension text{fill:#edf7ff;paint-order:stroke;stroke:#142539;stroke-width:3.5;stroke-linejoin:round;vector-effect:non-scaling-stroke;font-weight:600}
.plan-room-label text+text{fill:#bfdbf1;font-weight:500}
.plan-dimension{pointer-events:none}
.plan-dimension line{stroke:#9ed9ff;stroke-opacity:.85;stroke-width:1;vector-effect:non-scaling-stroke}
.plan-dimension text{fill:#cdeaff;font-weight:650}
.plan-footer{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:32px;padding:5px 12px 8px;color:#c1d3e6;font-size:10px;pointer-events:none}
.plan-scale{display:flex;align-items:center;gap:6px;white-space:nowrap}
.plan-scale i{height:6px;border:solid #b9d8f4;border-width:0 1px 1px;display:block}
.plan-empty{position:absolute;left:50%;top:54%;transform:translate(-50%,-50%);padding:12px;text-align:center;font-size:13px;pointer-events:none}
@media(max-width:600px){.plan-toolbar{padding:6px 6px 3px;gap:4px}.plan-options{margin-left:0}.plan-toolbar button{min-height:40px;padding:5px 8px;font-size:11px}.plan-nav,.plan-options{border-radius:15px;padding:2px}.plan-footer{padding:4px 8px 7px;font-size:10px}}
@media(prefers-reduced-transparency:reduce){.plan-glass{background:#23364a;backdrop-filter:none;-webkit-backdrop-filter:none}.floor-plan{background:#15283c}}
`}</style>
    <div className="viewer-toolbar"><span className="viewer-label">{label} · {objects} meshes</span><div className="tools"><button type="button" onClick={reset} title="Reset view"><RotateCcw size={17}/></button><button type="button" onClick={()=>container.current?.parentElement?.requestFullscreen?.()} title="Fullscreen"><Maximize2 size={17}/></button></div></div>
    <div className="view-modes" style={{display:'flex',gap:8,padding:'8px 12px',flexWrap:'wrap'}}><button type="button" aria-pressed={mode==='overhead'} onClick={()=>changeMode('overhead')}>Floor plan</button><button type="button" aria-pressed={mode==='angled'} onClick={()=>changeMode('angled')}>Angled 3D</button></div>
    <div className="canvas" style={{position:'relative'}}><div ref={container} style={{width:'100%',height:'100%',visibility:mode==='overhead'?'hidden':'visible'}} role="img" aria-label="Interactive 3D model"/>{mode==='overhead'&&<FloorPlan items={planItems} walls={planWalls} rooms={planRooms} selectedId={selected?.id} resetToken={planReset} onSelect={id=>{selectById(id);setWorkspace('inspect');setPanelExpanded(true)}} onWall={w=>{setWallDraft(w);setWorkspace('geometry');setPanelExpanded(true)}}/>}</div>
    <div className={"workspace-panel "+(panelExpanded?"expanded":"collapsed")}><button className="sheet-toggle" aria-expanded={panelExpanded} onClick={()=>setPanelExpanded(v=>!v)}>{panelExpanded?"Collapse tools":"Open tools"} · {workspace}</button><nav className="workspace-tabs" aria-label="Model tools">{([['inspect','Inspect'],['rooms','Rooms'],['paint','Paint'],['estimate','Estimate'],['geometry','Build'],['scans','Scans']] as const).map(([id,name])=><button key={id} aria-pressed={workspace===id} onClick={()=>{setWorkspace(id);setPanelExpanded(true)}}>{name}</button>)}</nav><div hidden={workspace!=='inspect'}>
    <div style={{padding:12,borderTop:'1px solid #304657',display:'grid',gap:8}}>
      <strong>{selected?'Selected object: '+selected.name:'Tap an object to inspect it'}</strong>
      {selected && <><small>{selected.dimensions}</small><label style={{display:'flex',alignItems:'center',gap:12}}>Preview color <input type="color" value={color} onChange={e=>paint(e.target.value)}/></label><small>Temporary preview only. Original scan is unchanged.</small></>}
    </div>
    {selected && <div className="survey-form" style={{padding:12,display:'grid',gap:10,borderTop:'1px solid #304657'}}>
      <strong>Room survey · {selected.id}</strong><small>Category suggested from scan name; confirm or correct it before saving.</small>
      <label>Room <select value={survey.room} onChange={e=>setSurvey({...survey,room:e.target.value,verified:false})}><option value="">Unassigned</option>{['Entryway','Back dining room','Kitchen','Kitchen pantry closet','Living room','Closet','Half bathroom','Garage','Hallway / stairs','Shared boundary'].map(r=><option key={r}>{r}</option>)}</select></label>
      <label>Category <select value={survey.category} onChange={e=>setSurvey({...survey,category:e.target.value,verified:false})}><option value="">Unclassified</option>{['Wall','Door','Window','Floor','Ceiling','Cabinet','Appliance','Furniture','Fixture','Joint','Other'].map(r=><option key={r}>{r}</option>)}</select></label>
      <label>Physical measurements (include units)<input value={survey.measurements} onChange={e=>setSurvey({...survey,measurements:e.target.value,verified:false})} placeholder="e.g. 96 in high, 120 in long"/></label>
      <label>Condition <select value={survey.condition} onChange={e=>setSurvey({...survey,condition:e.target.value})}>{['Unknown','Good','Fair','Needs repair','Damaged'].map(r=><option key={r}>{r}</option>)}</select></label>
      <strong>Existing materials and finishes</strong>
      <small>Record observed conditions, not proposed renovation colors.</small>
      <label>Material <select value={survey.material||''} onChange={e=>setSurvey({...survey,material:e.target.value,verified:false})}><option value="">Unknown / not recorded</option>{['Drywall','Plaster','Wood','Engineered wood','Laminate','Vinyl','Carpet','Ceramic tile','Porcelain tile','Stone','Concrete','Brick','Metal','Glass','Plastic','Other'].map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Finish / sheen<input value={survey.finish||''} onChange={e=>setSurvey({...survey,finish:e.target.value,verified:false})} placeholder="e.g. satin paint, sealed wood"/></label>
      {survey.category==='Wall'&&<details><summary>Link to architectural wall</summary><button disabled={!surveyReady||!archReady} onClick={draftScanWall}>Edit existing wall / create architectural draft</button><button disabled={!surveyReady||!archReady} onClick={autoPair}>Automatically match selected scan wall</button><small>{pairStatus}</small><label>Structural wall<select disabled={!surveyReady} value={survey.wallLink?.wallId||''} onChange={e=>{const wallId=e.target.value;setSurvey(old=>({...old,wallLink:wallId?{wallId,face:old.wallLink?.face||'a'}:undefined,verified:false}))}}><option value="">Unlinked scan wall</option>{survey.wallLink&&!walls.some(w=>w.id===survey.wallLink?.wallId)&&<option value={survey.wallLink.wallId}>Missing linked wall</option>}{walls.map(w=><option key={w.id} value={w.id}>{w.level} · {wallLength(w).toFixed(2)} m · {w.surfaces?.a?.room||'A'} / {w.surfaces?.b?.room||'B'} · {w.id.slice(0,8)}</option>)}</select></label>{survey.wallLink&&<label>Corresponding face<select value={survey.wallLink.face} onChange={e=>setSurvey(old=>({...old,wallLink:old.wallLink?{...old.wallLink,face:e.target.value as 'a'|'b'}:undefined,verified:false}))}><option value="a">Face A</option><option value="b">Face B</option></select></label>}<small>Save survey to persist the link. Original scan and its paint are retained; linking does not merge or hide geometry.</small></details>}
      {survey.category==='Wall'&&<details open><summary>Manufacturer paint preview</summary>
      <small>Proposed finish only. Save survey to retain the assignment. Original scan view restores the captured appearance.</small>
      <label>Import cached paint catalog (JSON)<input type="file" accept=".json,application/json" onChange={e=>{const f=e.target.files?.[0];if(f)void(async()=>{try{setCatalogStatus('Importing…');const rows=await savePaintCatalog([...catalog,...JSON.parse(await f.text())]);setCatalog(rows);setCatalogStatus(rows.length+' cached colors')}catch(e){setCatalogStatus(String(e))}})();e.target.value=''}}/></label>
      <small role="status">{catalogStatus}</small>
      <label>Manufacturer<select value={paintBrand} onChange={e=>setPaintBrand(e.target.value as PaintColor['brand'])}><option>Sherwin-Williams</option><option>Valspar</option></select></label>
      <label>Search name or code<input value={paintQuery} onChange={e=>setPaintQuery(e.target.value)}/></label>
      <label>Simulated sheen<select value={survey.proposedPaint?.sheen||paintSheen} onChange={e=>{const sheen=e.target.value as Sheen;setPaintSheen(sheen);setSurvey(old=>({...old,proposedPaint:old.proposedPaint?{...old.proposedPaint,sheen}:undefined}))}}>{Object.keys(sheenRoughness).map(s=><option key={s}>{s}</option>)}</select></label>
      {catalog.filter(p=>p.brand===paintBrand&&(p.name+' '+p.code).toLowerCase().includes(paintQuery.toLowerCase())).slice(0,30).map(p=><button key={p.code} disabled={!surveyReady} onClick={()=>setSurvey(old=>({...old,proposedPaint:{...p,sheen:old.proposedPaint?.sheen||paintSheen}}))}><span style={{display:'inline-block',width:24,height:24,background:p.hex,border:'1px solid #888',verticalAlign:'middle',marginRight:8}}/>{p.name} · {p.code}</button>)}
      {survey.proposedPaint&&<div><strong>{survey.proposedPaint.brand} {survey.proposedPaint.name} · {survey.proposedPaint.sheen}</strong><small> {survey.proposedPaint.hex}</small><button onClick={()=>setSurvey(old=>({...old,proposedPaint:undefined}))}>Remove proposed paint</button></div>}
      </details>}
      <label>Existing color / color code<input value={survey.existingColor||''} onChange={e=>setSurvey({...survey,existingColor:e.target.value,verified:false})} placeholder="Observed color or manufacturer code"/></label>
      <label>Manufacturer / product<input value={survey.product||''} onChange={e=>setSurvey({...survey,product:e.target.value,verified:false})} placeholder="If known"/></label>
      <details><summary>Existing geometry correction (advanced)</summary>
      <small>Local model axes; offsets in model units (normally meters), scale is a multiplier. Preview only until saved. Not a construction plan.</small>
      {(['offset','scale'] as const).map(field=><div key={field} style={{display:'grid',gap:6}}><strong>{field==='offset'?'Position offset':'Dimension scale'}</strong>{(['X','Y','Z'] as const).map((axis,i)=><label key={axis}>{axis}<input type="number" step={field==='offset'?0.01:0.05} min={field==='offset'?-20:0.01} max={field==='offset'?20:10} value={(survey.correction||defaultCorrection())[field][i]} onChange={e=>{const v=e.target.valueAsNumber;if(!Number.isFinite(v)||v<(field==='offset'?-20:.01)||v>(field==='offset'?20:10))return;const c=survey.correction||defaultCorrection();const values=[...c[field]] as [number,number,number];values[i]=v;setSurvey({...survey,correction:{...c,[field]:values},verified:false})}}/></label>)}</div>)}
      <label>Local Y rotation (degrees)<input type="range" min="-180" max="180" step="1" value={survey.correction?.rotation||0} onChange={e=>setSurvey({...survey,correction:{...(survey.correction||defaultCorrection()),rotation:e.target.valueAsNumber},verified:false})}/>{survey.correction?.rotation||0}°</label>
      <label><input type="checkbox" checked={survey.correction?.hidden||false} onChange={e=>setSurvey({...survey,correction:{...(survey.correction||defaultCorrection()),hidden:e.target.checked},verified:false})}/> Hide incorrect captured component</label>
      <button type="button" onClick={()=>setSurvey({...survey,correction:defaultCorrection(),verified:false})}>Reset correction</button></details>
      <details><summary>Product registry and 3D asset</summary>
      <small>Specifications in millimeters. Enter manufacturer data or import researched JSON; no automatic web retrieval yet.</small>
      {(['brand','model','source'] as const).map(k=><label key={k}>{k}<input value={product[k]} onChange={e=>updateProduct({...product,[k]:e.target.value})}/></label>)}
      <label>Product type<select value={product.kind} onChange={e=>updateProduct({...product,kind:e.target.value})}>{['Refrigerator','Television','Washer','Dryer','Range','Microwave','Dishwasher','Other'].map(k=><option key={k}>{k}</option>)}</select></label>
      {(['width','height','depth','clearance'] as const).map(k=><label key={k}>{k} (mm)<input type="number" min="0" max="10000" value={product[k]} onChange={e=>updateProduct({...product,[k]:Number(e.target.value)})}/></label>)}
      <label>Finish color<input type="color" value={product.color} onChange={e=>updateProduct({...product,color:e.target.value})}/></label>
      <label>Import researched specification JSON<textarea value={specImport} onChange={e=>setSpecImport(e.target.value)} placeholder='{"brand":"","model":"","kind":"Television","width":1200,"height":700,"depth":60,"source":"https://..."}'/></label>
      <button onClick={()=>{try{const p=JSON.parse(specImport);const next={...product};for(const k of ['brand','model','kind','source','color'] as const)if(typeof p[k]==='string')next[k]=p[k];for(const k of ['width','height','depth','clearance'] as const)if(typeof p[k]==='number')next[k]=p[k];if(!validProduct(next))throw Error('Invalid dimensions');updateProduct(next);setProductStatus('Imported; review and save')}catch(e){setProductStatus(String(e))}}}>Import specifications</button>
      <label>Private GLB asset<input type="file" accept=".glb" disabled={!surveyReady} onChange={e=>{const file=e.target.files?.[0];if(file)void uploadProductAsset(file)}}/></label>
      {product.asset&&<button onClick={()=>updateProduct({...product,asset:undefined})}>Unlink imported model (use procedural model)</button>}
      <label><input type="checkbox" checked={product.replace} onChange={e=>updateProduct({...product,replace:e.target.checked})}/> Replace scan component after saving</label>
      <small>Replacement uses scan center and orientation; verify alignment. Generated details are approximate.</small>
      <strong>Basic fit check</strong>
      {['Opening width','Opening height','Opening depth'].map((k,i)=><label key={k}>{k} (mm)<input type="number" min="0" value={opening[i]} onChange={e=>setOpening(old=>old.map((v,j)=>j===i?Number(e.target.value):v))}/></label>)}
      <small>{validProduct(product)&&opening.every(n=>n>0)?[product.width,product.height,product.depth].map((n,i)=>opening[i]-n-2*product.clearance).every(n=>n>=0)?'Fits rectangular envelope with entered uniform clearance':'Envelope conflict — check dimensions and clearance':'Enter measured opening and product dimensions'}. Does not check doors, ventilation, connections or installation rules.</small>
      <small role="status">{productStatus}</small>
      </details>
      <label>Notes <textarea value={survey.notes} onChange={e=>setSurvey({...survey,notes:e.target.value})}/></label>
      <label><input type="checkbox" checked={survey.verified} onChange={e=>setSurvey({...survey,verified:e.target.checked})}/> Physically verified</label>
      <button disabled={!surveyReady||surveyStatus==='Saving…'} onClick={()=>void saveSurvey()}>Save survey</button><small role="status">{surveyStatus}</small>
    </div>}
    <div className="survey-form" style={{padding:12,display:'grid',gap:12,borderTop:'1px solid #304657'}}>
      <button type="button" onClick={()=>setDashboardOpen(v=>!v)} aria-expanded={dashboardOpen}>First-floor survey progress {dashboardOpen?'▴':'▾'}</button>
      {dashboardOpen && <>
        <div className="survey-form" style={{display:'grid',gap:8}}>
          <label>Browse room<select value={roomFilter} onChange={e=>setRoomFilter(e.target.value)}>{['All rooms',...rooms,'Shared boundary','Unassigned'].map(r=><option key={r}>{r}</option>)}</select></label>
          <label>Find documented component<input value={componentSearch} onChange={e=>setComponentSearch(e.target.value)} placeholder="ID, category, material or notes"/></label>
          <label><input type="checkbox" checked={unverifiedOnly} onChange={e=>setUnverifiedOnly(e.target.checked)}/> Unverified only</label>
          {roomFilter!=='All rooms'&&rooms.includes(roomFilter)&&<button onClick={()=>{setReviewRoom(roomFilter)}}>Choose this room for verification checklist</button>}
          {Object.entries(records).filter(([id,r])=>(roomFilter==='All rooms'||(r.room||'Unassigned')===roomFilter)&&(!unverifiedOnly||!r.verified)&&[id,r.category,r.material,r.notes,r.product].join(' ').toLowerCase().includes(componentSearch.toLowerCase())).map(([id,r])=><button key={id} onClick={()=>selectById(id)} style={{textAlign:'left'}}>{id} · {r.category||'Unclassified'} · {r.room||'Unassigned'} · {r.verified?'Verified':'Unverified'}</button>)}
        </div>
        {dashboardStatus?<small role="status">{dashboardStatus}</small>:<>
          <strong>{Object.keys(records).length} / {objects} components documented</strong>
          <progress style={{width:'100%'}} max={Math.max(objects,1)} value={Math.min(Object.keys(records).length,objects)}/>
          <small>{Object.values(records).filter(r=>r.verified).length} physically verified · {Object.values(records).filter(r=>!r.room).length} saved without room · {Math.max(0,objects-Object.keys(records).length)} not surveyed</small>
          {['Entryway','Back dining room','Kitchen','Kitchen pantry closet','Living room','Closet','Half bathroom','Garage','Hallway / stairs','Shared boundary'].map(room=>{
            const items=Object.entries(records).filter(([,r])=>r.room===room)
            return <details key={room} style={{padding:'10px 0',borderTop:'1px solid #304657'}}>
              <summary style={{cursor:'pointer'}}>{room} — {items.length} documented, {items.filter(([,r])=>r.verified).length} verified</summary>
              {items.length===0?<small>No saved components assigned yet.</small>:items.map(([id,r])=><div key={id} style={{padding:'6px 0'}}><small>{id} · {r.category||'Unclassified'} · {r.verified?'Verified':'Not verified'}{r.measurements?' · '+r.measurements:''}{r.material?' · '+r.material:''}{r.finish?' · '+r.finish:''}{r.existingColor?' · '+r.existingColor:''}</small></div>)}
            </details>
          })}
          <small>Room totals reflect saved assignments only. Missing geometry and unsurveyed components are not counted in room totals.</small>
        </>}
      </>}
    </div>
    {selected && <section className="survey-form" style={{padding:12,display:'grid',gap:10,borderTop:'1px solid #304657'}}>
      <strong>Component photographs · {selected.id}</strong>
      <small>Private reference photos. JPEG, PNG or WebP, up to 15 MB each.</small>
      <label>Add photograph<input type="file" accept="image/jpeg,image/png,image/webp" disabled={photoStatus==='Uploading…'} onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file)void uploadPhoto(file)}}/></label>
      <small role="status">{photoStatus}</small>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(120px,1fr))',gap:8}}>{photos.map(p=><a key={p.name} href={p.url} target="_blank" rel="noopener noreferrer"><img src={p.url} alt="Private component reference" loading="lazy" style={{width:'100%',height:130,objectFit:'cover',borderRadius:8}}/></a>)}</div>
    </section>}
    </div><section className="survey-form" style={{padding:12,display:'grid',gap:10,borderTop:'1px solid #304657'}}>
      <div hidden={workspace!=='rooms'}><h3 style={{margin:'4px 0 12px'}}>Room directory</h3><div style={{display:'grid',gap:8,marginBottom:12}}>{[...new Set([...rooms,...spatial.rooms.filter(r=>r.level===archLevel).map(r=>r.name)])].map(room=>{const items=Object.values(records).filter(r=>r.room===room);const verified=items.filter(r=>r.verified).length;return <div key={room} style={{border:'1px solid #40566a',borderRadius:9,padding:10,display:'grid',gap:6}}><strong>{room}</strong><small>{items.length} documented · {verified} verified</small><progress style={{width:'100%'}} max={Math.max(1,items.length)} value={verified}/><button onClick={()=>{setReviewRoom(room);setRoomFilter(room);setWorkspace('inspect');setPanelExpanded(true)}}>Inspect components</button><button onClick={()=>{setBulkRoom(room);setWorkspace('paint');setPanelExpanded(true)}}>Paint room</button><button onClick={()=>{setBulkRoom(room);setWorkspace('estimate');setPanelExpanded(true)}}>Estimate paint</button><button onClick={()=>{setReviewRoom(room);setPanelExpanded(true);document.getElementById('room-review-panel')?.setAttribute('open','')}}>Verification checklist</button></div>})}</div><details id="room-review-panel"><summary>Room verification checklist</summary>
      <small>Self-reported inspection progress, not professional certification. Concealed systems and manual placeholders require separate verification.</small>
      <small>{rooms.filter(r=>checks.every(c=>roomChecks[r]?.checks.includes(c))).length} / {rooms.length} room checklists completed (including unsaved edits)</small>
      <label>Room<select value={reviewRoom} onChange={e=>setReviewRoom(e.target.value)}>{rooms.map(r=><option key={r}>{r}</option>)}</select></label>
      {checks.map(c=><label key={c}><input type="checkbox" disabled={!reviewReady} checked={review.checks.includes(c)} onChange={e=>updateReview({...review,checks:e.target.checked?[...review.checks,c]:review.checks.filter(x=>x!==c)})}/>{c}</label>)}
      <label>Missing items / limitations<textarea disabled={!reviewReady} value={review.notes} onChange={e=>updateReview({...review,notes:e.target.value})}/></label>
      <small>{Object.values(records).filter(r=>r.room===reviewRoom&&r.verified).length} physically verified captured components / {Object.values(records).filter(r=>r.room===reviewRoom).length} documented in this room</small>
      <button disabled={!reviewReady} onClick={()=>void saveReview()}>Save room verification</button><small role="status">{reviewStatus}</small>
      </details>
      </div><div hidden={workspace!=='paint'&&workspace!=='estimate'}><details open><summary>Room finishes and estimates</summary><label>Room (current architectural level)<input value={bulkRoom} onChange={e=>setBulkRoom(e.target.value)} list="bulk-room-options"/><datalist id="bulk-room-options">{[...new Set(walls.filter(w=>w.level===archLevel).flatMap(w=>[w.surfaces?.a?.room,w.surfaces?.b?.room]).filter(Boolean))].map(r=><option key={r} value={r}/>)}</datalist></label><div hidden={workspace==='estimate'}><label>Find room paint<input value={bulkQuery} onChange={e=>setBulkQuery(e.target.value)}/></label>{bulkQuery.trim()&&catalog.filter(p=>(p.brand+' '+p.name+' '+p.code).toLowerCase().includes(bulkQuery.toLowerCase())).slice(0,20).map(p=><button key={p.brand+p.code} onClick={()=>setBulkPaint({...p,sheen:bulkPaint?.sheen||'Eggshell'})}>{p.name} · {p.code}</button>)}{bulkPaint&&<label>{bulkPaint.name} sheen<select value={bulkPaint.sheen} onChange={e=>setBulkPaint({...bulkPaint,sheen:e.target.value as Sheen})}>{Object.keys(sheenRoughness).map(k=><option key={k}>{k}</option>)}</select></label>}<button disabled={!archReady||!bulkPaint||!roomFaces.some(f=>!f.surface.accent)} onClick={()=>{if(confirm('Apply paint to all non-accent faces in this room? Unsaved wall edits will not be included.'))applyRoomPaint()}}>Apply and save room paint</button></div><small>{roomFaces.length} assigned faces · {roomFaces.filter(f=>f.surface.accent).length} protected accents</small><div hidden={workspace==='paint'}><label>Coats<input type="number" min="1" max="10" value={coats} onChange={e=>setCoats(Number(e.target.value))}/></label><label>Coverage (sq ft per US gallon per coat)<input type="number" min="1" value={coverage} onChange={e=>setCoverage(Number(e.target.value))}/></label>{(()=>{const groups=new Map<string,number>();for(const f of roomFaces){const p=f.surface.paint;const key=p?p.brand+' '+p.name+' '+p.code+' · '+p.sheen:'Unassigned paint';groups.set(key,(groups.get(key)||0)+f.area*10.7639)}return <div>{[...groups].map(([name,area])=><div key={name}>{name}: {area.toFixed(1)} sq ft{coverage>0&&coats>=1&&Number.isFinite(coverage)&&Number.isFinite(coats)?' · '+(area*coats/coverage*1.1).toFixed(2)+' gal (round up to '+Math.ceil(area*coats/coverage*1.1)+')':''}</div>)}</div>})()}<small>Saved architectural faces only; subtracts modeled openings, includes 10% allowance. Verify dimensions and product coverage; excludes trim and primer.</small></div></details>
      </div><div hidden={workspace!=='geometry'}><h3>Architectural workspace</h3><small>Choose a wall in the model or create geometry below.</small><details ref={wallEditorRef}><summary>Walls and openings</summary>
      <small>Independent geometry in scan-local meters. Floor elevations are not yet aligned. Original scan is preserved.</small>
      <label>Level<select value={archLevel} onChange={e=>{setArchLevel(e.target.value);setWallDraft({...newWall(),level:e.target.value})}}>{['Basement','First floor','Second floor','Attic','Exterior'].map(l=><option key={l}>{l}</option>)}</select></label>
      <label><input type="checkbox" checked={archSnap} onChange={e=>setArchSnap(e.target.checked)}/> Snap coordinates to 5 cm grid on save</label>
      {(['x','z','endX','endZ','height','thickness'] as const).map(k=><label key={k}>{k} (m)<input type="number" step=".01" value={wallDraft[k]} onChange={e=>setWallDraft(w=>({...w,[k]:Number(e.target.value)}))}/></label>)}
      <label><input type="checkbox" checked={endpointSnap} onChange={e=>setEndpointSnap(e.target.checked)}/> Snap endpoints within 10 cm</label>
      <label><input type="checkbox" checked={angleSnap} onChange={e=>setAngleSnap(e.target.checked)}/> Snap angle to 15 degrees</label>
      <details ref={surfaceEditorRef}><summary>Independent wall surfaces</summary><label><input type="checkbox" checked={!!wallDraft.surfaces?.[wallSide]?.accent} onChange={e=>updateSurface({accent:e.target.checked})}/> Accent override — exclude from room-wide painting</label><label>Face<select value={wallSide} onChange={e=>setWallSide(e.target.value as 'a'|'b')}><option value="a">A — local +Z face</option><option value="b">B — local −Z face</option></select></label><label>Facing room<input list="wall-room-options" value={wallDraft.surfaces?.[wallSide]?.room||''} onChange={e=>updateSurface({room:e.target.value})}/><datalist id="wall-room-options">{[...new Set([...spatial.rooms.filter(r=>r.level===wallDraft.level).map(r=>r.name),...rooms])].map(r=><option key={r} value={r}/>)}</datalist></label><label>Surface material<input value={wallDraft.surfaces?.[wallSide]?.material||''} onChange={e=>updateSurface({material:e.target.value})}/></label><label>Condition<input value={wallDraft.surfaces?.[wallSide]?.condition||''} onChange={e=>updateSurface({condition:e.target.value})}/></label><label>Find paint by name or code<input value={surfaceQuery} onChange={e=>setSurfaceQuery(e.target.value)}/></label>{surfaceQuery.trim()&&catalog.filter(p=>(p.brand+' '+p.name+' '+p.code).toLowerCase().includes(surfaceQuery.toLowerCase())).slice(0,20).map(p=><button key={p.brand+p.code} onClick={()=>updateSurface({paint:{...p,sheen:wallDraft.surfaces?.[wallSide]?.paint?.sheen||'Eggshell'}})}><span style={{display:'inline-block',width:20,height:20,background:p.hex}}/> {p.brand} {p.name} · {p.code}</button>)}{wallDraft.surfaces?.[wallSide]?.paint&&<div>{wallDraft.surfaces[wallSide]?.paint?.name}<label>Sheen<select value={wallDraft.surfaces[wallSide]?.paint?.sheen} onChange={e=>{const p=wallDraft.surfaces?.[wallSide]?.paint;if(p)updateSurface({paint:{...p,sheen:e.target.value as Sheen}})}}>{Object.keys(sheenRoughness).map(k=><option key={k}>{k}</option>)}</select></label><button onClick={()=>updateSurface({paint:undefined})}>Clear paint</button></div>}<small>Save wall to persist both faces. Face A is local +Z; face B is local −Z.</small></details>
      <small>Wall length: {wallLength(wallDraft).toFixed(3)} m</small>
      {wallDraft.openings.map(o=><div key={o.id}><label>Opening<select value={o.kind} onChange={e=>setWallDraft(w=>({...w,openings:w.openings.map(p=>p.id===o.id?{...p,kind:e.target.value as Opening['kind']}:p)}))}><option>Door</option><option>Window</option><option>Pass-through</option></select></label>{(['offset','width','height','sill'] as const).map(k=><label key={k}>{k} (m)<input type="number" step=".01" value={o[k]} onChange={e=>setWallDraft(w=>({...w,openings:w.openings.map(p=>p.id===o.id?{...p,[k]:Number(e.target.value)}:p)}))}/></label>)}<button onClick={()=>setWallDraft(w=>({...w,openings:w.openings.filter(p=>p.id!==o.id)}))}>Remove opening</button></div>)}
      <button onClick={()=>setWallDraft(w=>({...w,openings:[...w.openings,{id:crypto.randomUUID(),kind:'Door',offset:.3,width:.9,height:2,sill:0}]}))}>Add opening</button><button onClick={()=>setWallDraft(w=>{const l=wallLength(w),sill=Math.min(.91,w.height*.45);return {...w,openings:[...w.openings,{id:crypto.randomUUID(),kind:'Pass-through',offset:l*.15,width:l*.7,sill,height:Math.max(.01,w.height-sill-.25)}]}})}>Add half-wall / pass-through</button><small>Adjust sill to the half-wall height, offset and width to the opening span, and height to the clear opening. This keeps both faces part of one wall.</small>
      <button disabled={!archReady} onClick={()=>{const w={...wallDraft};if(archSnap)for(const k of ['x','z','endX','endZ'] as const)w[k]=Math.round(w[k]*20)/20;if(angleSnap){const l=wallLength(w),a=Math.round(Math.atan2(w.endZ-w.z,w.endX-w.x)/(Math.PI/12))*Math.PI/12;w.endX=w.x+l*Math.cos(a);w.endZ=w.z+l*Math.sin(a)}if(endpointSnap){for(const p of walls.filter(p=>p.id!==w.id&&p.level===w.level))for(const [x,z] of [[p.x,p.z],[p.endX,p.endZ]]){if(Math.hypot(w.x-x,w.z-z)<.1){w.x=x;w.z=z}if(Math.hypot(w.endX-x,w.endZ-z)<.1){w.endX=x;w.endZ=z}}}void persistWalls([...walls.filter(p=>p.id!==w.id),w])}}>Save wall</button>
      <button onClick={()=>setWallDraft({...newWall(),level:archLevel})}>New wall</button>
      {walls.filter(w=>w.level===archLevel).map(w=><div key={w.id}>{wallLength(w).toFixed(2)} m wall · {w.openings.length} openings <button onClick={()=>setWallDraft(w)}>Edit</button><button disabled={!archReady} onClick={()=>{if(confirm('Remove wall?'))void persistWalls(walls.filter(p=>p.id!==w.id))}}>Remove</button></div>)}
      <svg ref={planRef} onClick={e=>{if(!planDraw||!planRef.current)return;const svg=planRef.current,m=svg.getScreenCTM();if(!m)return;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(m.inverse());const point:[number,number]=[q.x,q.y];if(!planStart)setPlanStart(point);else{setWallDraft({...newWall(),level:archLevel,x:planStart[0],z:planStart[1],endX:point[0],endZ:point[1]});setPlanStart(null);setPlanDraw(false)}}} viewBox="-10 -10 20 20" style={{width:'100%',background:'#e8e8e8'}}>{walls.filter(w=>w.level===archLevel).map(w=><g key={w.id} onClick={()=>{if(!planDraw)setWallDraft(w)}}><line x1={w.x} y1={w.z} x2={w.endX} y2={w.endZ} stroke="#334155" strokeWidth={Math.max(w.thickness,.08)}/>{w.openings.map(o=><line key={o.id} x1={w.x+(w.endX-w.x)*o.offset/wallLength(w)} y1={w.z+(w.endZ-w.z)*o.offset/wallLength(w)} x2={w.x+(w.endX-w.x)*(o.offset+o.width)/wallLength(w)} y2={w.z+(w.endZ-w.z)*(o.offset+o.width)/wallLength(w)} stroke="#38bdf8" strokeWidth={Math.max(w.thickness,.08)}/>)}</g>)}</svg>
      <button onClick={()=>{setPlanDraw(v=>!v);setPlanStart(null)}}>{planDraw?'Cancel drawing':'Draw wall on plan'}</button>
      {planDraw&&<small>{planStart?'Tap end point':'Tap start point'}; review dimensions and save wall.</small>}
      <button onClick={()=>{if(planRef.current)downloadExport(new Blob([new XMLSerializer().serializeToString(planRef.current)],{type:'image/svg+xml'}),'floor-plan.svg')}}>Export plan SVG</button>
      <button onClick={()=>void exportGeometry()}>Export visible 3D GLB</button>
      <button onClick={()=>downloadExport(new Blob([JSON.stringify({walls,spatial,records},null,2)],{type:'application/json'}),'property-records.json')}>Export combined records</button>
      <button onClick={()=>{const quote=(v:unknown)=>'"'+String(v??'').replace(/"/g,'""')+'"';const csv=[['ID','Room','Category','Measurements','Verified'],...Object.entries(records).map(([id,r])=>[id,r.room,r.category,r.measurements,r.verified])].map(row=>row.map(quote).join(',')).join('\n');downloadExport(new Blob([csv],{type:'text/csv'}),'components.csv')}}>Export component CSV</button>
      <button onClick={()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(walls,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='architecture.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}}>Export architecture JSON</button>
      <small role="status">{archStatus}</small>
      </details>
      <details><summary>Room boundaries and floor elevations</summary>
      <small>Active level: {archLevel}. Coordinates in scan-local meters; enter simple non-crossing polygons in perimeter order.</small>
      <label>Level elevation (m)<input type="number" step=".01" value={elevationDraft} onChange={e=>setElevationDraft(Number(e.target.value))}/></label>
      <button disabled={!spatialReady} onClick={()=>{if(Number.isFinite(elevationDraft))void saveSpatial({...spatial,elevations:{...spatial.elevations,[archLevel]:elevationDraft}})}}>Save elevation</button>
      <small>Saved elevation: {spatial.elevations[archLevel]??'Not set'}</small>
      <label>Room name<input value={regionName} onChange={e=>setRegionName(e.target.value)}/></label>
      <label>Boundary points (x,z; one pair per line)<textarea value={regionPoints} onChange={e=>setRegionPoints(e.target.value)}/></label>
      <label>Ceiling height (m)<input type="number" step=".01" value={regionHeight} onChange={e=>setRegionHeight(Number(e.target.value))}/></label>
      <button disabled={!spatialReady} onClick={()=>{const points=regionPoints.trim().split(/\n/).map(l=>l.split(',').map(Number)) as [number,number][];if(!regionName.trim()||points.length<3||points.some(p=>p.length!==2||p.some(n=>!Number.isFinite(n)))||!simplePolygon(points)||polygonArea(points)<=.01||!Number.isFinite(regionHeight)||regionHeight<=0){setSpatialStatus('Invalid room boundary or height');return}const r={id:regionId||crypto.randomUUID(),name:regionName,level:archLevel,points,height:regionHeight};void saveSpatial({...spatial,rooms:[...spatial.rooms.filter(p=>p.id!==r.id),r]})}}>Save room</button>
      <button onClick={()=>{setRegionId('');setRegionName('')}}>New room</button>
      {spatial.rooms.filter(r=>r.level===archLevel).map(r=><div key={r.id}><strong>{r.name}</strong><small> {polygonArea(r.points).toFixed(2)} m² · {perimeter(r.points).toFixed(2)} m perimeter · {(polygonArea(r.points)*r.height).toFixed(2)} m³</small><button onClick={()=>{setRegionId(r.id);setRegionName(r.name);setRegionPoints(r.points.map(p=>p.join(',')).join('\n'));setRegionHeight(r.height)}}>Edit</button><button disabled={!spatialReady} onClick={()=>{if(confirm('Remove room?'))void saveSpatial({...spatial,rooms:spatial.rooms.filter(p=>p.id!==r.id)})}}>Remove</button></div>)}
      <small role="status">{spatialStatus}</small>
      </details>
      <details><summary>Point measurement</summary><button onClick={()=>{measureMode.current=!measureMode.current;setMeasuring(measureMode.current);setMeasurePoints([])}}>{measuring?'Stop measuring':'Measure two points'}</button><small>{measuring?'Tap two visible surfaces in the 3D view. ':''}{measurePoints.length} / 2 points</small>{measurePoints.length===2&&<small>Distance: {Math.hypot(...measurePoints[0].map((v,i)=>v-measurePoints[1][i])).toFixed(3)} m (assuming scan meters); vertical: {Math.abs(measurePoints[0][1]-measurePoints[1][1]).toFixed(3)} m; horizontal: {Math.hypot(measurePoints[0][0]-measurePoints[1][0],measurePoints[0][2]-measurePoints[1][2]).toFixed(3)} m. Not physically verified.</small>}</details>
      </div><div hidden={workspace!=='scans'}><details><summary>Scan alignment</summary><small>Translate and rotate the original scan branches relative to architectural geometry. Coordinates are in model meters; verify against physical reference points.</small>{(['x','y','z','angle'] as const).map(k=><label key={k}>{k==='angle'?'Yaw (degrees)':k+' offset (m)'}<input type="number" step={k==='angle'?1:.01} value={alignmentDraft[k]} onChange={e=>setAlignmentDraft(a=>({...a,[k]:Number(e.target.value)}))}/></label>)}<button disabled={!spatialReady} onClick={()=>{if(Object.values(alignmentDraft).every(Number.isFinite))void saveSpatial({...spatial,alignment:alignmentDraft})}}>Save scan alignment</button><button disabled={!spatialReady} onClick={()=>{const a={x:0,y:0,z:0,angle:0};setAlignmentDraft(a);void saveSpatial({...spatial,alignment:a})}}>Reset alignment</button></details>
      <details><summary>Supplementary scan overlays</summary>
      <small>Upload a self-contained GLB. Each overlay has independent alignment and is a visual reference, not an editable survey inventory.</small>
      <input type="file" accept=".glb" disabled={!spatialReady} onChange={e=>{const f=e.target.files?.[0];if(f)void uploadOverlay(f);e.target.value=''}}/>
      {(spatial.overlays||[]).map(a=><div key={a.id}><strong>{a.name}</strong><small> · {a.level} · {a.visible?'Visible':'Hidden'}</small><button onClick={()=>setOverlayDraft({...a})}>Edit alignment</button><button disabled={!spatialReady} onClick={()=>void saveSpatial({...spatial,overlays:(spatial.overlays||[]).map(p=>p.id===a.id?{...p,visible:!p.visible}:p)})}>Toggle visibility</button><button disabled={!spatialReady} onClick={()=>{if(confirm('Remove overlay reference? The private source file will be retained.')){void saveSpatial({...spatial,overlays:(spatial.overlays||[]).filter(p=>p.id!==a.id)});setOverlayDraft(null)}}}>Remove reference</button></div>)}
      {overlayDraft&&<div><label>Name<input value={overlayDraft.name} onChange={e=>setOverlayDraft({...overlayDraft,name:e.target.value})}/></label><label>Level<select value={overlayDraft.level} onChange={e=>setOverlayDraft({...overlayDraft,level:e.target.value})}>{['Basement','First floor','Second floor','Attic','Exterior'].map(l=><option key={l}>{l}</option>)}</select></label>{(['x','y','z','angle','opacity'] as const).map(k=><label key={k}>{k}<input type="number" step=".01" value={overlayDraft[k]} onChange={e=>setOverlayDraft({...overlayDraft,[k]:Number(e.target.value)})}/></label>)}<button disabled={!spatialReady} onClick={()=>{if(![overlayDraft.x,overlayDraft.y,overlayDraft.z,overlayDraft.angle,overlayDraft.opacity].every(Number.isFinite)||overlayDraft.opacity<0||overlayDraft.opacity>1){setOverlayStatus('Invalid alignment or opacity (0–1)');return}void saveSpatial({...spatial,overlays:(spatial.overlays||[]).map(a=>a.id===overlayDraft.id?overlayDraft:a)});setOverlayDraft(null)}}>Save overlay settings</button></div>}
      <small role="status">{overlayStatus}</small></details>
      <label>Scan opacity {scanOpacity}%<input type="range" min="0" max="100" value={scanOpacity} onChange={e=>setScanOpacity(Number(e.target.value))}/></label>
      </div><div hidden={workspace!=='geometry'}><details><summary>Add missing geometry</summary>
      <small>Manual rectangular placeholders, not verified construction geometry. Dimensions and center position use model units (normally meters). Original scan remains unchanged.</small>
      <label>Component type<select value={newName} onChange={e=>setNewName(e.target.value)}>{['Wall','Door','Window','Floor','Cabinet','Fixture','Other'].map(x=><option key={x}>{x}</option>)}</select></label>
      {(['X','Y','Z'] as const).map((axis,i)=><div key={axis}><label>{axis} dimension<input type="number" min=".01" max="50" step=".01" value={newSize[i]} onChange={e=>{const n=e.target.valueAsNumber;if(Number.isFinite(n)&&n>=.01&&n<=50)setNewSize(old=>old.map((v,j)=>j===i?n:v) as [number,number,number])}}/></label><label>{axis} center position<input type="number" step=".01" value={newPosition[i]} onChange={e=>{const n=e.target.valueAsNumber;if(Number.isFinite(n))setNewPosition(old=>old.map((v,j)=>j===i?n:v) as [number,number,number])}}/></label></div>)}
      <label>Y rotation (degrees)<input type="range" min="-180" max="180" step="1" value={newRotation} onChange={e=>setNewRotation(e.target.valueAsNumber)}/>{newRotation}°</label>
      <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8}}>{(['X','Y','Z'] as const).flatMap((axis,i)=>[-1,1].map(dir=><button type="button" key={axis+dir} onClick={()=>setNewPosition(old=>old.map((v,j)=>j===i?Math.round((v+dir*.05)*100)/100:v) as [number,number,number])}>{axis} {dir>0?'+':'−'} 0.05</button>))}</div>
      <button disabled={!addedReady} onClick={()=>{const item={id:editingId||'manual-'+crypto.randomUUID(),name:newName,size:newSize,position:newPosition,rotation:newRotation};void persistAdded(editingId?added.map(x=>x.id===editingId?item:x):[...added,item])}}>{editingId?'Save component changes':'Add and save component'}</button>
      {editingId&&<button onClick={()=>{setEditingId(null);setNewName('Wall');setNewSize([2.4,2.4,.1]);setNewPosition([0,1.2,0]);setNewRotation(0)}}>Exit editing / new component</button>}
      <small role="status">{addedStatus}</small>
      {added.map(item=><div key={item.id} style={{padding:'8px 0'}}>{item.name} · {item.size.join(' × ')}<button disabled={!addedReady} onClick={()=>{setEditingId(item.id);setNewName(item.name);setNewSize([...item.size]);setNewPosition([...item.position]);setNewRotation(item.rotation||0)}}>Edit</button><button disabled={!addedReady} onClick={()=>{if(window.confirm('Remove this manual component?'))void persistAdded(added.filter(x=>x.id!==item.id))}}>Remove</button></div>)}
      </details>
    </div></section></div>
    {graphicsError && <div role="status" style={{padding:12}}><p>{graphicsError}</p><button type="button" onClick={()=>changeMode('overhead')}>Open floor plan</button> <button type="button" onClick={()=>setGraphicsAttempt(v=>v+1)}>Retry 3D</button></div>}
    {error && <p className="view-error" role="alert">{error}</p>}
    <div className="viewer-bottom">{mode==='angled'?<><label><input type="checkbox" checked={originalView} onChange={e=>setOriginalView(e.target.checked)}/> Original geometry</label><label><input type="checkbox" checked={showCeilings} onChange={e=>setShowCeilings(e.target.checked)}/> Ceilings</label><label><input type="checkbox" checked={showFurniture} onChange={e=>setShowFurniture(e.target.checked)}/> Furniture</label><span className="hint"><Move size={14}/> Drag to orbit · Pinch to zoom</span></>:<span className="hint"><Move size={14}/> Drag to pan · Scroll / pinch to zoom · Arrow keys / WASD · + / − · 0 to fit</span>}</div>
  </section>
}
