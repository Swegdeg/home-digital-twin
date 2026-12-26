import type {BrowserContext} from '@playwright/test'
export async function installSyntheticStorage(context:BrowserContext) {
 const backend={files:new Map<string,string>(),failNextCommit:false}
 await context.route('**/__synthetic-storage',async route=>{
  const body=route.request().postDataJSON()
  let result:unknown
  if(body.operation==='list'){
   const names=[...backend.files.keys()].filter(p=>p.startsWith(body.folder+'/')&&!p.slice(body.folder.length+1).includes('/')).sort().map(p=>({name:p.slice(body.folder.length+1)})).filter(f=>!body.options?.search||f.name.includes(body.options.search))
   result={data:names.slice(body.options?.offset||0,(body.options?.offset||0)+(body.options?.limit||100)),error:null}
  }else if(body.operation==='download')result={data:backend.files.get(body.path)??null,error:null}
  else if(body.operation==='remove'){body.paths.forEach((path:string)=>backend.files.delete(path));result={error:null}}
  else if(body.operation==='upload'){
   if(backend.failNextCommit&&body.path.includes('/architecture-history-v1/')){backend.failNextCommit=false;result={error:{message:'Synthetic interrupted commit'}}}
   else if(backend.files.has(body.path)&&body.options?.upsert===false)result={error:{message:'Synthetic file already exists'}}
   else{backend.files.set(body.path,body.text);result={error:null}}
  }else result={error:{message:'Unknown synthetic operation'}}
  await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(result)})
 })
 return backend
}
