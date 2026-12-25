import {afterEach,expect,it} from 'vitest'
import {serializeFloorPlan} from '../src/model/planExport'
afterEach(()=>document.body.replaceChildren())
it('exports a standalone SVG with geometry, measurements, viewport and styles but excludes unsaved drafts',()=>{
 document.body.innerHTML='<style>.export-wall{stroke:rgb(100, 180, 240);stroke-width:0.12;fill:none}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -2 8 6" tabindex="0"><line class="export-wall" x1="0" y1="0" x2="4" y2="0"/><text>~13 ft</text><g data-plan-draft="true"><text>unsaved draft</text></g></svg>'
 const svg=document.querySelector('svg')!
 const result=serializeFloorPlan(svg)
 const parsed=new DOMParser().parseFromString(result,'image/svg+xml')
 expect(parsed.querySelector('parsererror')).toBeNull()
 expect(parsed.documentElement.getAttribute('viewBox')).toBe('-1 -2 8 6')
 expect(parsed.querySelector('line')!.getAttribute('style')).toContain('stroke: rgb(100, 180, 240)')
 expect(parsed.querySelector('text')!.textContent).toBe('~13 ft')
 expect(result).not.toContain('unsaved draft')
 expect(svg.querySelector('[data-plan-draft]')).toBeTruthy()
})
