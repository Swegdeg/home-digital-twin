import {expect,it} from 'vitest'
import {parseSurvey,parseAdded,parseRoomChecks,blank,emptyProduct} from '../src/model/survey'
it('normalizes incomplete legacy surveys without claiming physical verification',()=>{
 expect(parseSurvey({notes:'Synthetic legacy note'},'Wall')).toEqual({...blank(),category:'Wall',notes:'Synthetic legacy note'})
})
it.each([null,[],{entityId:42},{notes:42},{verified:'true'},{correction:{offset:[0,0],scale:[1,1,1],hidden:false}},{correction:{offset:[0,0,0],scale:[0,1,1],hidden:false}},{wallLink:{wallId:'missing',face:'c'}},{proposedPaint:{hex:'#fff'}},{productSpec:{...emptyProduct(),replace:true}}])('rejects malformed component data: %j',value=>expect(()=>parseSurvey(value)).toThrow(/Invalid component survey/))
it('preserves valid product drafts and imported metadata',()=>{
 const value={...blank(),productSpec:emptyProduct(),updatedAt:'synthetic timestamp'}
 expect(parseSurvey(value)).toEqual(value)
})
it('rejects malformed manual geometry and duplicate identities',()=>{
 const item={id:'synthetic',name:'Synthetic cabinet',size:[1,1,1],position:[0,0,0]}
 expect(parseAdded([item])).toEqual([item])
 for(const input of [null,[{}],[{...item,size:[1,-1,1]}],[{...item,position:[NaN,0,0]}],[item,item]])expect(()=>parseAdded(input)).toThrow(/Invalid manual geometry/)
})
it('validates room checklist shapes and rejects prototype keys',()=>{
 expect(parseRoomChecks({Synthetic:{checks:['Synthetic observation'],notes:''}})).toEqual({Synthetic:{checks:['Synthetic observation'],notes:''}})
 for(const input of [null,{Synthetic:{checks:'done',notes:''}},JSON.parse('{"__proto__":{"checks":[],"notes":""}}')])expect(()=>parseRoomChecks(input)).toThrow()
})
