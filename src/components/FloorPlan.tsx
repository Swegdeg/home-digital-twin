import {useEffect,useRef,useState,type PointerEvent as ReactPointerEvent} from 'react'
import {Ruler} from 'lucide-react'
import {polygonArea,wallLength,type ArchWall,type RoomRegion} from '../model/architecture'

type PlanPoint=[number,number]
type PlanItem={id:string;name:string;kind:string;points:PlanPoint[]}
type PlanCamera={zoom:number;x:number;y:number}
type PlanDimension={id:string;a:PlanPoint;b:PlanPoint;offset:number;approx?:boolean}
const planDistance=(a:PlanPoint,b:PlanPoint)=>Math.hypot(b[0]-a[0],b[1]-a[1])
const planFeet=(m:number)=>{const inches=Math.round(m*39.37007874);return Math.floor(inches/12)+"′ "+inches%12+"″"}
export default function FloorPlan({items,walls,rooms,selectedId,onSelect,onWall,onCreateWall,onDraftChange,canEdit,resetToken}:{items:PlanItem[];walls:ArchWall[];rooms:RoomRegion[];selectedId?:string;onSelect:(id:string)=>void;onWall:(wall:ArchWall)=>void;onCreateWall:(a:PlanPoint,b:PlanPoint)=>Promise<boolean>;onDraftChange?:(dirty:boolean)=>void;canEdit:boolean;resetToken:number}){
  const svgRef=useRef<SVGSVGElement>(null)
  const [camera,setCamera]=useState<PlanCamera>({zoom:1,x:0,y:0})
  const cameraRef=useRef(camera)
  const [size,setSize]=useState({width:640,height:480})
  const [measurements,setMeasurements]=useState(true)
  const [furniture,setFurniture]=useState(false)
  const [dragging,setDragging]=useState(false)
  const [drawing,setDrawing]=useState(false)
  const [start,setStart]=useState<PlanPoint|null>(null)
  const [preview,setPreview]=useState<PlanPoint|null>(null)
  useEffect(()=>{onDraftChange?.(!!start);return()=>onDraftChange?.(false)},[start,onDraftChange])
  const [gridSnap,setGridSnap]=useState(true)
  const [angleSnap,setAngleSnap]=useState(false)
  const [notice,setNotice]=useState('')
  const saving=useRef(false)
  const cancelDraw=()=>{setDrawing(false);setStart(null);setPreview(null);setNotice('')}
  useEffect(()=>{setStart(null);setPreview(null)},[resetToken])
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
  const drawingPoint=(x:number,y:number):PlanPoint=>{
    const rect=svgRef.current!.getBoundingClientRect(),c=cameraRef.current,scale=scaleAt(c)
    let point:PlanPoint=[center[0]+c.x+(x-rect.left-rect.width/2)/scale,center[1]+c.y+(y-rect.top-rect.height/2)/scale]
    if(gridSnap)point=point.map(n=>Math.round(n*20)/20) as PlanPoint
    if(start&&angleSnap){const length=planDistance(start,point),angle=Math.round(Math.atan2(point[1]-start[1],point[0]-start[0])/(Math.PI/12))*Math.PI/12;point=[start[0]+length*Math.cos(angle),start[1]+length*Math.sin(angle)]}
    const endpoints=walls.flatMap(w=>[[w.x,w.z],[w.endX,w.endZ]] as PlanPoint[])
    const nearest=endpoints.sort((a,b)=>planDistance(point,a)-planDistance(point,b))[0]
    return nearest&&planDistance(point,nearest)<Math.min(.2,10/scale)?nearest:point
  }
  useEffect(()=>{
    const el=svgRef.current;if(!el)return
    const wheel=(e:WheelEvent)=>{e.preventDefault();const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?el.clientHeight:1);zoomAt(Math.exp(-Math.max(-250,Math.min(250,delta))*.003),[e.clientX,e.clientY])}
    el.addEventListener('wheel',wheel,{passive:false});return()=>el.removeEventListener('wheel',wheel)
  },[])
  const endPointer=(e:ReactPointerEvent<SVGSVGElement>,cancel=false)=>{
    if(!pointers.current.has(e.pointerId))return
    const g=gesture.current,hadMultiple=pointers.current.size>1
    pointers.current.delete(e.pointerId)
    if(!cancel&&!hadMultiple&&!pointers.current.size&&g&&!g.moved){
      if(drawing&&e.button===0&&canEdit&&!saving.current){
        const point=drawingPoint(e.clientX,e.clientY)
        if(!start){setStart(point);setPreview(point);setNotice('Choose the wall endpoint. Drag to pan; Escape cancels.')}
        else if(planDistance(start,point)<=.01)setNotice('Choose an endpoint farther from the start.')
        else{
          saving.current=true;setNotice('Saving wall…')
          void onCreateWall(start,point).then(saved=>{if(saved){setStart(null);setPreview(null);setNotice('Wall saved privately. Choose another start point.')}else setNotice('Wall was not saved. Your draft is retained; check the Build panel and try again.')}).catch(()=>setNotice('Wall was not saved. Your draft is retained.')).finally(()=>{saving.current=false})
        }
      }else if(!drawing&&g.target){if(g.wall){const w=walls.find(w=>w.id===g.target);if(w)onWall(w)}else onSelect(g.target)}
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
        <button type="button" disabled={!canEdit} aria-pressed={drawing} onClick={()=>{if(drawing)cancelDraw();else{setDrawing(true);setNotice('Choose the wall start point. Coordinates are unverified scan-local meters.')}}}>{drawing?'Cancel wall':'Draw wall'}</button>
        {drawing&&<><button type="button" aria-pressed={gridSnap} onClick={()=>setGridSnap(v=>!v)}>Grid snap</button><button type="button" aria-pressed={angleSnap} onClick={()=>setAngleSnap(v=>!v)}>15° snap</button></>}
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
        if(drawing&&start&&!saving.current)setPreview(drawingPoint(e.clientX,e.clientY))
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
        if(key==='escape')cancelDraw()
        else if(['arrowleft','a'].includes(key))pan(step,0)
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
      {drawing&&start&&preview&&<g data-plan-draft="true" pointerEvents="none"><line x1={start[0]} y1={start[1]} x2={preview[0]} y2={preview[1]} stroke="#65e0fa" strokeWidth={2/scale} strokeDasharray={`${6/scale} ${3/scale}`}/><circle cx={start[0]} cy={start[1]} r={4/scale} fill="#65e0fa"/><text x={preview[0]} y={preview[1]-.15} fontSize={font} fill="#fff">{planDistance(start,preview).toFixed(2)} m · draft</text></g>}
    </svg>
    {!points.length&&<div className="plan-empty plan-glass">No floor plan geometry available yet.</div>}
    <div className="plan-footer"><span>{measurements?'~ Scan estimates · Verify on site':'Measurements hidden'}</span>{measurements&&<span className="plan-scale"><i style={{width:scaleMeters*scale}}/>{planFeet(scaleMeters)}</span>}</div>
    {notice&&<div role="status" style={{padding:'6px 12px',fontSize:12}}>{notice}</div>}
  </div>
}

