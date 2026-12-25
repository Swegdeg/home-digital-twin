// Capture the current plan, including its selected level, layers and dimensions.
// Inline computed SVG styles so the result remains usable outside the app CSS.
export function serializeFloorPlan(svg:SVGSVGElement):string {
 const clone=svg.cloneNode(true) as SVGSVGElement
 const source=[svg,...svg.querySelectorAll('*')]
 const target=[clone,...clone.querySelectorAll('*')]
 const properties=['fill','fill-opacity','stroke','stroke-width','stroke-opacity','stroke-linecap','stroke-linejoin','stroke-dasharray','opacity','font-family','font-size','font-weight','paint-order','vector-effect']
 for(let i=0;i<source.length;i++){
  const style=getComputedStyle(source[i])
  const element=target[i] as SVGElement
  for(const key of properties){const value=style.getPropertyValue(key);if(value)element.style.setProperty(key,value)}
 }
 clone.removeAttribute('tabindex');clone.removeAttribute('class')
 clone.querySelectorAll('[data-plan-draft]').forEach(node=>node.remove())
 // Export dimensions independent of screen pixel density; retain the viewBox.
 clone.setAttribute('width','1200');clone.setAttribute('height','900')
 return new XMLSerializer().serializeToString(clone)
}
