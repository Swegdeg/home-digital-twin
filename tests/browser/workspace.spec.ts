import {test,expect} from '@playwright/test'
import {installSyntheticStorage} from './syntheticStorage'
import {readFile} from 'node:fs/promises'
test('signed-out shell does not load the modeling workspace',async({page})=>{
 const requests:string[]=[]
 page.on('request',request=>requests.push(request.url()))
 await page.goto('/home-digital-twin/')
 await expect(page.getByRole('button',{name:'Sign in securely'})).toBeVisible()
 expect(requests.some(url=>url.includes('/src/Viewer.tsx'))).toBe(false)
})
test('floor plan loads, navigates and saves reversible walls with WebGL disabled',async({page,isMobile,context})=>{
 await installSyntheticStorage(context)
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message))
 await page.goto('/home-digital-twin/tests/browser/harness.html')
 await expect(page.getByText('Synthetic browser scan · 1 meshes')).toBeVisible()
 await expect(page.getByText(/3D graphics are unavailable/)).toBeVisible()
 const plan=page.locator('.plan-drawing')
 await expect(plan).toBeVisible()
 const before=await plan.getAttribute('viewBox')
 await page.getByRole('button',{name:'Zoom in',exact:true}).click()
 await expect(plan).not.toHaveAttribute('viewBox',before!)
 await page.getByRole('button',{name:'Fit',exact:true}).click()
 await page.getByRole('button',{name:'Draw wall',exact:true}).click()
 const box=(await plan.boundingBox())!
 const choose=async(x:number,y:number)=>{if(isMobile)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y)}
 await choose(box.x+box.width*.35,box.y+box.height*.45)
 await choose(box.x+box.width*.65,box.y+box.height*.45)
 await expect(page.getByText('Wall saved privately. Choose another start point.')).toBeVisible()
 await expect(page.locator('.plan-arch')).toHaveCount(1)
 await page.getByRole('button',{name:'Undo architecture'}).click()
 await expect(page.locator('.plan-arch')).toHaveCount(0)
 await page.getByRole('button',{name:'Redo architecture'}).click()
 await expect(page.locator('.plan-arch')).toHaveCount(1)
 await expect(page.locator('.canvas canvas')).toHaveCount(0)
 expect(errors).toEqual([])
})

test('recovers an interrupted private save after a real page reload',async({page,context})=>{
 const backend=await installSyntheticStorage(context)
 await page.goto('/home-digital-twin/tests/browser/harness.html')
 await expect(page.getByRole('button',{name:'Draw wall',exact:true})).toBeEnabled()
 backend.failNextCommit=true
 await page.getByRole('button',{name:'Draw wall',exact:true}).click()
 const plan=page.locator('.plan-drawing')
 await plan.click({position:{x:100,y:100}});await plan.click({position:{x:200,y:100}})
 await expect(page.getByText(/Save interrupted. Your recovery draft is stored privately/)).toBeVisible()
 page.on('dialog',dialog=>dialog.accept())
 await page.reload()
 await page.getByRole('button',{name:'Recover draft',exact:true}).click()
 await expect(page.locator('.plan-arch')).toHaveCount(1)
 await expect(page.getByRole('button',{name:'Recover draft',exact:true})).toHaveCount(0)
 expect([...backend.files.keys()].filter(p=>p.includes('/architecture-pending-v1/'))).toHaveLength(0)
 expect([...backend.files.keys()].filter(p=>p.includes('/architecture-history-v1/'))).toHaveLength(1)
})

test('reviews a stale tab draft without overwriting another tab’s saved version',async({page,context})=>{
 const backend=await installSyntheticStorage(context),other=await context.newPage()
 for(const tab of [page,other]){
  await tab.goto('/home-digital-twin/tests/browser/harness.html')
  await expect(tab.getByRole('button',{name:'Draw wall',exact:true})).toBeEnabled()
 }
 for(const [index,tab] of [page,other].entries()){
  await tab.getByRole('button',{name:'Draw wall',exact:true}).click()
  const plan=tab.locator('.plan-drawing')
  await plan.click({position:{x:100,y:100}});await plan.click({position:{x:200+index*30,y:100}})
  if(index===0)await expect(tab.getByText('Wall saved privately. Choose another start point.')).toBeVisible()
 }
 const recover=other.getByRole('button',{name:'Recover reviewed draft'})
 await expect(recover).toBeDisabled()
 await other.getByLabel('I reviewed the differences and want to use this draft.').check()
 await recover.click()
 await expect(recover).toHaveCount(0)
 expect([...backend.files.keys()].filter(p=>p.includes('/architecture-history-v1/'))).toHaveLength(2)
 await other.close()
})

test('downloads, previews and restores an architectural backup without overwriting history',async({page,context})=>{
 const backend=await installSyntheticStorage(context)
 await page.goto('/home-digital-twin/tests/browser/harness.html')
 await page.getByRole('button',{name:'Draw wall',exact:true}).click()
 const plan=page.locator('.plan-drawing')
 await plan.click({position:{x:100,y:100}});await plan.click({position:{x:200,y:100}})
 await expect(page.getByText('Wall saved privately. Choose another start point.')).toBeVisible()
 await page.getByText('Architectural backup and restore',{exact:true}).click()
 const downloading=page.waitForEvent('download')
 await page.getByRole('button',{name:'Download architectural backup'}).click()
 const download=await downloading
 const bytes=await readFile((await download.path())!)
 expect(JSON.parse(bytes.toString()).kind).toBe('home-digital-twin-architecture')
 await page.getByRole('button',{name:'Undo architecture'}).click()
 await expect(page.locator('.plan-arch')).toHaveCount(0)
 const input=page.getByLabel('Preview architectural backup')
 await input.setInputFiles({name:'synthetic-backup.json',mimeType:'application/json',buffer:bytes})
 await expect(page.getByText(/Backup validated/)).toBeVisible()
 const saved=()=>[...backend.files.keys()].filter(p=>p.includes('/architecture-history-v1/')).length
 expect(saved()).toBe(2)
 await expect(page.getByRole('button',{name:'Restore backup snapshot'})).toBeDisabled()
 await page.getByLabel('I reviewed this backup snapshot and want to restore it as a new version.').check()
 await page.getByRole('button',{name:'Restore backup snapshot'}).click()
 await expect(page.locator('.plan-arch')).toHaveCount(1)
 expect(saved()).toBe(3)
 const invalid={...JSON.parse(bytes.toString()),scope:'other-owner/surveys/other-scan'}
 await input.setInputFiles({name:'wrong-scope.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(invalid))})
 await expect(page.getByText(/Invalid architectural backup or different owner\/scan/)).toBeVisible()
 expect(saved()).toBe(3)
})

test('uses durable source identity in the plan while preserving legacy survey paths',async({page,context})=>{
 const backend=await installSyntheticStorage(context)
 await page.goto('/home-digital-twin/tests/browser/harness.html?selection')
 const object=page.locator('.plan-object').first()
 await expect(object).toBeVisible()
 const identity=await object.getAttribute('data-plan-id')
 expect(identity).toMatch(/^scan:[a-f0-9]{64}:node:0:mesh:0:primitive:0$/)
 await object.click()
 await expect(object).toHaveClass(/selected/)
 await page.getByRole('button',{name:'Save survey',exact:true}).click()
 await expect(page.getByText('Saved privately',{exact:true})).toBeVisible()
 const path=[...backend.files.keys()].find(path=>path.endsWith('/F1-M-001.json'))!
 expect(JSON.parse(backend.files.get(path)!).entityId).toBe(identity)
 expect(JSON.parse(backend.files.get(path)!).componentId).toBe('F1-M-001')
 await page.reload()
 await expect(page.locator('.plan-object').first()).toHaveAttribute('data-plan-id',identity!)
})
