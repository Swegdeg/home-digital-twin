import * as THREE from 'three'

export type ScanSource={fingerprint:string;legacySurveyId:string;locator:string|null}
export type ScanEntity={id:string;legacySurveyId:string;source:ScanSource;name:string;category:string;verification:'unverified';identityStability:'source-association'|'legacy-fallback';mesh:THREE.Mesh}
export function classify(name:string):string {
  const rules=[['Joint',/joint/i],['Ceiling',/ceiling/i],['Floor',/floor/i],['Window',/window/i],['Door',/door/i],['Wall',/wall/i],['Cabinet',/cabinet|cupboard/i],['Appliance',/appliance|oven|stove|refrigerator|dishwasher|microwave|washer|dryer/i],['Fixture',/sink|toilet|bathtub|fixture/i],['Furniture',/chair|table|sofa|couch|stool|furniture/i]] as const
  return rules.find(([,pattern])=>pattern.test(name))?.[0]??''
}
export function scanEntityId(source:ScanSource):string {
  return 'scan:'+source.fingerprint+':'+(source.locator||'legacy:'+source.legacySurveyId)
}
/** Runtime index only. Mesh references never enter JSON persistence. */
export class ScanSceneIndex {
  readonly entities=new Map<string,ScanEntity>()
  readonly aliases=new Map<string,string>()
  constructor(root:THREE.Object3D) {
    root.traverse(object=>{
      if(!(object instanceof THREE.Mesh)||!object.userData.homeTwinSource)return
      const source=object.userData.homeTwinSource as ScanSource
      const id=scanEntityId(source)
      if(this.entities.has(id)||this.aliases.has(source.legacySurveyId))throw Error('Ambiguous scan source identifiers; stored surveys were not changed')
      const name=object.name||object.parent?.name||source.legacySurveyId
      this.entities.set(id,{id,legacySurveyId:source.legacySurveyId,source,name,category:classify(name)||classify(object.parent?.name||''),verification:'unverified',identityStability:source.locator?'source-association':'legacy-fallback',mesh:object})
      this.aliases.set(source.legacySurveyId,id)
      object.userData.entityId=id
    })
  }
  resolve(idOrAlias:string):ScanEntity|undefined {
    return this.entities.get(this.aliases.get(idOrAlias)||idOrAlias)
  }
}
