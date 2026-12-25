import {test,expect} from '@playwright/test'
test('signed-out shell does not load the modeling workspace',async({page})=>{
 const requests:string[]=[]
 page.on('request',request=>requests.push(request.url()))
 await page.goto('/home-digital-twin/')
 await expect(page.getByRole('button',{name:'Sign in securely'})).toBeVisible()
 expect(requests.some(url=>url.includes('/src/Viewer.tsx'))).toBe(false)
})
test('floor plan loads, navigates and saves reversible walls with WebGL disabled',async({page,isMobile})=>{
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
