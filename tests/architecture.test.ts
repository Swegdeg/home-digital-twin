import {describe,expect,it} from 'vitest'
import {parseSpatial,parseWalls,polygonArea,perimeter,simplePolygon,wallValid,wallLength,type ArchWall} from '../src/model/architecture'

// Synthetic dimensions, unrelated to the user's house.
const wall=():ArchWall=>({id:'synthetic-wall',level:'Synthetic level',x:0,z:0,endX:4,endZ:0,height:2.4,thickness:.12,openings:[]})
const spatial=()=>({rooms:[{id:'synthetic-room',name:'Synthetic room',level:'Synthetic level',points:[[0,0],[4,0],[4,3],[0,3]],height:2.4}],elevations:{'Synthetic level':0}})
describe('architectural geometry',()=>{
 it('calculates rotated wall length and polygon quantities in meters',()=>{
  expect(wallLength({...wall(),endX:3,endZ:4})).toBe(5)
  const points:[number,number][]=[[0,0],[4,0],[4,3],[0,3]]
  expect(polygonArea(points)).toBe(12);expect(perimeter(points)).toBe(14)
  expect(polygonArea([...points].reverse())).toBe(12)
 })
 it('keeps a cabinet-area half-wall within one parent wall',()=>{
  const w=wall();w.openings=[{id:'synthetic-pass',kind:'Pass-through',offset:.5,width:3,sill:.9,height:1.25}]
  expect(parseWalls([w])).toEqual([w])
  // Bottom .9 m of wall is retained below the pass-through.
  expect(w.height*wallLength(w)-w.openings[0].width*w.openings[0].height).toBeCloseTo(5.85)
 })
 it('allows vertically separated openings but rejects intersecting ones',()=>{
  const w=wall();w.openings=[{id:'lower',kind:'Window',offset:1,width:1,height:.5,sill:.2},{id:'upper',kind:'Window',offset:1,width:1,height:.5,sill:1.2}]
  expect(wallValid(w)).toBe(true)
  w.openings[1].sill=.4;expect(wallValid(w)).toBe(false)
 })
 it.each([null,{},[],{...wall(),openings:null},{...wall(),height:NaN},{...wall(),endX:0},{...wall(),surfaces:{a:{room:42}}}])('rejects malformed walls without throwing while checking: %j',value=>{
  expect(wallValid(value)).toBe(false);expect(()=>parseWalls([value])).toThrow(/Invalid architecture/)
 })
 it('rejects duplicate identities and openings outside the wall',()=>{
  expect(()=>parseWalls([wall(),wall()])).toThrow()
  const w=wall();w.openings=[{id:'outside',kind:'Door',offset:3.5,width:1,height:2,sill:0}]
  expect(wallValid(w)).toBe(false)
 })
 it('rejects crossed, repeated, degenerate and non-finite polygon boundaries',()=>{
  for(const points of [[],[[0,0],[1,1]],[[0,0],[2,2],[0,2],[2,0]],[[0,0],[2,0],[2,0],[0,2]],[[0,0],[1,0],[2,0]],[[0,0],[NaN,1],[1,0]]] as [number,number][][])expect(simplePolygon(points)).toBe(false)
 })
 it('accepts legacy spatial JSON without requiring new fields',()=>{
  const value=spatial();expect(parseSpatial(JSON.parse(JSON.stringify(value)))).toEqual(value)
 })
 it.each([null,{}, {rooms:null,elevations:{}},{...spatial(),elevations:{floor:Infinity}},{...spatial(),alignment:{x:0,y:0,z:0}},{...spatial(),overlays:[{}]}])('rejects invalid spatial files before they reach renderers: %j',value=>{
  expect(()=>parseSpatial(value)).toThrow(/Invalid spatial data/)
 })
 it('rejects duplicate room IDs and preserves stored data on failure',()=>{
  const value=spatial();value.rooms.push(value.rooms[0]);const before=JSON.stringify(value)
  expect(()=>parseSpatial(value)).toThrow();expect(JSON.stringify(value)).toBe(before)
 })
})
