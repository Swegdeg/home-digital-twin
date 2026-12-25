import type {PaintAssignment} from '../paintCatalog'

export type RoomRegion={id:string;name:string;level:string;points:[number,number][];height:number}
export type ScanOverlay={id:string;name:string;path:string;level:string;x:number;y:number;z:number;angle:number;opacity:number;visible:boolean}
export type SpatialData={rooms:RoomRegion[];elevations:Record<string,number>;overlays?:ScanOverlay[];alignment?:{x:number;y:number;z:number;angle:number}}
export const emptySpatial=():SpatialData=>({rooms:[],elevations:{'First floor':0}})
export const polygonArea=(p:[number,number][])=>Math.abs(p.reduce((a,v,i)=>{const q=p[(i+1)%p.length];return a+v[0]*q[1]-q[0]*v[1]},0))/2
export const simplePolygon=(p:[number,number][])=>{
 if(p.length<3||!p.every(pointValid)||polygonArea(p)<=1e-9)return false
 const cross=(a:number[],b:number[],c:number[])=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
 const on=(a:number[],b:number[],c:number[])=>Math.abs(cross(a,b,c))<1e-9&&c[0]>=Math.min(a[0],b[0])-1e-9&&c[0]<=Math.max(a[0],b[0])+1e-9&&c[1]>=Math.min(a[1],b[1])-1e-9&&c[1]<=Math.max(a[1],b[1])+1e-9
 for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-6)return false;for(let j=i+1;j<p.length;j++){if(j===i+1||(i===0&&j===p.length-1))continue;const c=p[j],d=p[(j+1)%p.length];if((cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0)||on(a,b,c)||on(a,b,d)||on(c,d,a)||on(c,d,b))return false}}
 return true
}
export const perimeter=(p:[number,number][])=>p.reduce((a,v,i)=>{const q=p[(i+1)%p.length];return a+Math.hypot(v[0]-q[0],v[1]-q[1])},0)
export type Opening={id:string;kind:'Door'|'Window'|'Pass-through';offset:number;width:number;height:number;sill:number}
export type WallSurface={accent?:boolean;room:string;paint?:PaintAssignment;material?:string;condition?:string}
export type ArchWall={surfaces?:{a?:WallSurface;b?:WallSurface};id:string;level:string;x:number;z:number;endX:number;endZ:number;height:number;thickness:number;openings:Opening[]}
export const newWall=():ArchWall=>({id:crypto.randomUUID(),level:'First floor',x:0,z:0,endX:3,endZ:0,height:2.44,thickness:.114,openings:[]})
export function wallLength(w:ArchWall){return Math.hypot(w.endX-w.x,w.endZ-w.z)}

const record=(value:unknown):value is Record<string,unknown>=>typeof value==='object'&&value!==null&&!Array.isArray(value)
const text=(value:unknown):value is string=>typeof value==='string'&&value.trim().length>0
const finite=(value:unknown):value is number=>typeof value==='number'&&Number.isFinite(value)
const pointValid=(value:unknown):value is [number,number]=>Array.isArray(value)&&value.length===2&&value.every(finite)
const uniqueIds=(rows:{id:string}[])=>new Set(rows.map(row=>row.id)).size===rows.length

function surfaceValid(value:unknown):boolean {
 if(!record(value)||typeof value.room!=='string')return false
 if(value.accent!==undefined&&typeof value.accent!=='boolean')return false
 if(['material','condition'].some(key=>value[key]!==undefined&&typeof value[key]!=='string'))return false
 if(value.paint!==undefined){
  const p=value.paint
  if(!record(p)||!['Sherwin-Williams','Valspar'].includes(String(p.brand))||!text(p.name)||!text(p.code)||!text(p.source)||!/^#[0-9a-f]{6}$/i.test(String(p.hex))||!['Flat','Matte','Eggshell','Satin','Semi-gloss','High-gloss'].includes(String(p.sheen)))return false
 }
 return true
}

export function wallValid(value:unknown):value is ArchWall {
 if(!record(value)||!text(value.id)||!text(value.level))return false
 if(!['x','z','endX','endZ','height','thickness'].every(key=>finite(value[key])))return false
 if(!Array.isArray(value.openings))return false
 if(value.surfaces!==undefined&&(!record(value.surfaces)||['a','b'].some(face=>value.surfaces && (value.surfaces as Record<string,unknown>)[face]!==undefined&&!surfaceValid((value.surfaces as Record<string,unknown>)[face]))))return false
 const length=Math.hypot((value.endX as number)-(value.x as number),(value.endZ as number)-(value.z as number))
 if(!Number.isFinite(length)||length<=.01||(value.height as number)<=.01||(value.thickness as number)<=.01)return false
 for(const o of value.openings){
  if(!record(o)||!text(o.id)||!['Door','Window','Pass-through'].includes(String(o.kind)))return false
  if(!['offset','width','height','sill'].every(key=>finite(o[key])))return false
  const opening=o as unknown as Opening
  if(opening.offset<0||opening.width<=0||opening.height<=0||opening.sill<0||opening.offset+opening.width>length||opening.sill+opening.height>(value.height as number))return false
 }
 const openings=value.openings as Opening[]
 return uniqueIds(openings)&&openings.every((o,i)=>openings.slice(i+1).every(p=>o.offset+o.width<=p.offset||p.offset+p.width<=o.offset||o.sill+o.height<=p.sill||p.sill+p.height<=o.sill))
}
export const wallsValid=(value:unknown):value is ArchWall[]=>Array.isArray(value)&&value.every(wallValid)&&uniqueIds(value)
export function parseWalls(value:unknown):ArchWall[]{
 if(!wallsValid(value))throw Error('Invalid architecture data: check wall IDs, dimensions, surfaces and overlapping/out-of-bounds openings. Stored records were not changed.')
 return value
}

export function roomValid(value:unknown):value is RoomRegion {
 return record(value)&&text(value.id)&&text(value.name)&&text(value.level)&&finite(value.height)&&value.height>0&&Array.isArray(value.points)&&value.points.every(pointValid)&&simplePolygon(value.points)&&polygonArea(value.points)>.01
}
function overlayValid(value:unknown):value is ScanOverlay {
 return record(value)&&['id','name','path','level'].every(key=>text(value[key]))&&['x','y','z','angle','opacity'].every(key=>finite(value[key]))&&(value.opacity as number)>=0&&(value.opacity as number)<=1&&typeof value.visible==='boolean'
}
export function parseSpatial(value:unknown):SpatialData {
 const invalid=()=>new Error('Invalid spatial data: check room boundaries, IDs, levels, elevations and scan overlays. Stored records were not changed.')
 if(!record(value)||!Array.isArray(value.rooms)||!value.rooms.every(roomValid)||!uniqueIds(value.rooms)||!record(value.elevations)||!Object.entries(value.elevations).every(([key,elevation])=>text(key)&&finite(elevation)))throw invalid()
 if(value.alignment!==undefined&&(!record(value.alignment)||!['x','y','z','angle'].every(key=>finite((value.alignment as Record<string,unknown>)[key]))))throw invalid()
 if(value.overlays!==undefined&&(!Array.isArray(value.overlays)||!value.overlays.every(overlayValid)||!uniqueIds(value.overlays)))throw invalid()
 // Preserve legacy optional fields and unknown extension fields; do not rewrite on read.
 return value as unknown as SpatialData
}
