import type {PaintAssignment} from '../paintCatalog'

export type ProductSpec={brand:string;model:string;kind:string;source:string;width:number;height:number;depth:number;clearance:number;color:string;asset?:string;replace:boolean}
export const emptyProduct=():ProductSpec=>({brand:'',model:'',kind:'Refrigerator',source:'',width:0,height:0,depth:0,clearance:0,color:'#aab1b8',replace:false})
export const validProduct=(p:ProductSpec)=>[p.width,p.height,p.depth].every(n=>Number.isFinite(n)&&n>0&&n<=10000)&&Number.isFinite(p.clearance)&&p.clearance>=0&&p.clearance<=10000
export type Added = {rotation?:number;id:string; name:string; size:[number,number,number]; position:[number,number,number]}
export type Correction = {rotation?:number;offset:[number,number,number]; scale:[number,number,number]; hidden:boolean}
export const defaultCorrection = ():Correction => ({offset:[0,0,0],scale:[1,1,1],hidden:false})
export type Survey = {entityId?:string;wallLink?:{wallId:string;face:'a'|'b'};proposedPaint?:PaintAssignment;productSpec?:ProductSpec;correction?:Correction;material?:string; finish?:string; existingColor?:string; product?:string;room:string; category:string; measurements:string; condition:string; notes:string; verified:boolean}
export const blank = ():Survey => ({room:'',category:'',measurements:'',condition:'Unknown',notes:'',verified:false})

const record=(value:unknown):value is Record<string,unknown>=>typeof value==='object'&&value!==null&&!Array.isArray(value)
const vector=(value:unknown):value is [number,number,number]=>Array.isArray(value)&&value.length===3&&value.every(Number.isFinite)
const string=(value:unknown):value is string=>typeof value==='string'
const identifier=(value:unknown):value is string=>string(value)&&!!value.trim()
const color=(value:unknown):boolean=>string(value)&&/^#[0-9a-f]{6}$/i.test(value)
const paint=(value:unknown):boolean=>record(value)&&['Sherwin-Williams','Valspar'].includes(String(value.brand))&&['name','code','source'].every(key=>identifier(value[key]))&&color(value.hex)&&['Flat','Matte','Eggshell','Satin','Semi-gloss','High-gloss'].includes(String(value.sheen))
function productValid(value:unknown):value is ProductSpec {
 if(!record(value)||!['brand','model','kind','source'].every(key=>string(value[key]))||!color(value.color)||typeof value.replace!=='boolean'||(value.asset!==undefined&&!identifier(value.asset)))return false
 if(!['width','height','depth','clearance'].every(key=>typeof value[key]==='number'&&Number.isFinite(value[key])&&(value[key] as number)>=0&&(value[key] as number)<=10000))return false
 return !value.replace||validProduct(value as unknown as ProductSpec)
}
export function parseSurvey(value:unknown,fallbackCategory=''):Survey {
 const invalid=()=>new Error('Invalid component survey. Stored records were not changed.')
 if(!record(value))throw invalid()
 const result={...blank(),category:fallbackCategory,...value}
 if(!['room','category','measurements','condition','notes'].every(key=>string(result[key as keyof typeof result])))throw invalid()
 if(typeof result.verified!=='boolean'||['material','finish','existingColor','product'].some(key=>value[key]!==undefined&&!string(value[key])))throw invalid()
 if(value.entityId!==undefined&&!identifier(value.entityId))throw invalid()
 if(value.proposedPaint!==undefined&&!paint(value.proposedPaint))throw invalid()
 if(value.productSpec!==undefined&&!productValid(value.productSpec))throw invalid()
 if(value.wallLink!==undefined&&(!record(value.wallLink)||!identifier(value.wallLink.wallId)||!['a','b'].includes(String(value.wallLink.face))))throw invalid()
 if(value.correction!==undefined){
  const c=value.correction
  if(!record(c)||!vector(c.offset)||!c.offset.every(n=>Math.abs(n)<=20)||!vector(c.scale)||!c.scale.every(n=>n>=.01&&n<=10)||typeof c.hidden!=='boolean'||(c.rotation!==undefined&&(typeof c.rotation!=='number'||!Number.isFinite(c.rotation))))throw invalid()
 }
 return result as Survey
}
export function parseAdded(value:unknown):Added[] {
 if(!Array.isArray(value)||!value.every(v=>record(v)&&identifier(v.id)&&identifier(v.name)&&vector(v.size)&&v.size.every(n=>n>0)&&vector(v.position)&&(v.rotation===undefined||(typeof v.rotation==='number'&&Number.isFinite(v.rotation))))||new Set(value.map(v=>v.id)).size!==value.length)throw Error('Invalid manual geometry. Check dimensions, positions and unique IDs. Stored records were not changed.')
 return value
}
export function parseRoomChecks(value:unknown):Record<string,{checks:string[];notes:string}> {
 if(!record(value)||!Object.entries(value).every(([key,v])=>!['__proto__','constructor','prototype'].includes(key)&&record(v)&&Array.isArray(v.checks)&&v.checks.every(string)&&string(v.notes)))throw Error('Invalid room inspection checklist. Stored records were not changed.')
 return value as Record<string,{checks:string[];notes:string}>
}
