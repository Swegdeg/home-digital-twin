import {supabase,BUCKET} from './supabase'
export const sheenRoughness={Flat:.98,Matte:.9,Eggshell:.75,Satin:.55,'Semi-gloss':.3,'High-gloss':.12} as const
export type Sheen=keyof typeof sheenRoughness
export type PaintColor={brand:'Sherwin-Williams'|'Valspar';name:string;code:string;hex:string;source:string;lrv?:number}
export type PaintAssignment=PaintColor & {sheen:Sheen}
export function normalizeCatalog(input:unknown):PaintColor[]{
 if(!Array.isArray(input))throw Error('Expected a JSON array')
 const rows=new Map<string,PaintColor>()
 for(const p of input){if(!p||!['Sherwin-Williams','Valspar'].includes(p.brand)||typeof p.name!=='string'||!p.name.trim()||typeof p.code!=='string'||!p.code.trim()||typeof p.hex!=='string'||!/^#[0-9a-f]{6}$/i.test(p.hex)||typeof p.source!=='string'||!p.source.startsWith('https://'))throw Error('Invalid catalog record')
 const row:PaintColor={brand:p.brand,name:p.name.trim(),code:p.code.trim(),hex:p.hex.toUpperCase(),source:p.source}
 if(typeof p.lrv==='number'&&p.lrv>=0&&p.lrv<=100)row.lrv=p.lrv
 const key=row.brand+':'+row.code.toUpperCase();const old=rows.get(key);if(old&&old.hex!==row.hex)throw Error('Conflicting color code: '+key);rows.set(key,row)
 }
 return [...rows.values()].sort((a,b)=>a.brand.localeCompare(b.brand)||a.name.localeCompare(b.name))
}
async function location(){const {data,error}=await supabase.auth.getUser();if(error||!data.user)throw Error('Sign in required');return {folder:data.user.id+'/surveys/catalogs',name:'paint-v1.json'}}
export async function loadPaintCatalog(){const {folder,name}=await location();const list=await supabase.storage.from(BUCKET).list(folder,{search:name});if(list.error)throw list.error;if(!list.data.some(x=>x.name===name))return [];const r=await supabase.storage.from(BUCKET).download(folder+'/'+name);if(r.error)throw r.error;return normalizeCatalog(JSON.parse(await r.data.text()))}
export async function savePaintCatalog(input:unknown){const rows=normalizeCatalog(input);const {folder,name}=await location();const r=await supabase.storage.from(BUCKET).upload(folder+'/'+name,new Blob([JSON.stringify(rows)],{type:'application/json'}),{upsert:true,contentType:'application/json'});if(r.error)throw r.error;return rows}
