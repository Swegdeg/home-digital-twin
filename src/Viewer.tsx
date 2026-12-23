import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Move, Maximize2, RotateCcw } from 'lucide-react'

interface Props { blob: Blob; label: string }
export default function Viewer({ blob, label }: Props) {
  const container = useRef<HTMLDivElement>(null)
  const controlsRef = useRef<OrbitControls | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const modelRef = useRef<THREE.Object3D | null>(null)
  const [showCeilings, setShowCeilings] = useState(false)
  const [showFurniture, setShowFurniture] = useState(true)
  const [error, setError] = useState('')
  const [objects, setObjects] = useState(0)
  const [selected, setSelected] = useState<{name:string; dimensions:string} | null>(null)
  const [color, setColor] = useState('#b5b5b5')
  const selectedRef = useRef<THREE.Mesh | null>(null)
  const modeRef = useRef<'overhead' | 'angled'>('overhead')
  const [mode, setMode] = useState<'overhead' | 'angled'>('overhead')
  const fitRef = useRef<(() => void) | null>(null)
  useEffect(() => {
    const host = container.current
    if (!host) return
    let disposed = false
    setError('')
    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#151e29')
    const camera = new THREE.PerspectiveCamera(48, 1, 0.01, 10000)
    camera.position.set(6, 6, 8)
    cameraRef.current = camera
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    host.appendChild(renderer.domElement)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = .06
    controlsRef.current = controls
    scene.add(new THREE.HemisphereLight('#ffffff', '#586d88', 2.4))
    const light = new THREE.DirectionalLight('#fff5e3', 2.5)
    light.position.set(10, 18, 8)
    scene.add(light)
    const grid = new THREE.GridHelper(100, 100, '#2f4255', '#253443')
    grid.position.y = -.015
    scene.add(grid)
    const fit = () => {
      const root = modelRef.current
      if (!root) return
      const bounds = new THREE.Box3().setFromObject(root)
      const sphere = bounds.getBoundingSphere(new THREE.Sphere())
      if (!Number.isFinite(sphere.radius) || sphere.radius <= 0) return
      const vertical = THREE.MathUtils.degToRad(camera.fov / 2)
      const horizontal = Math.atan(Math.tan(vertical) * camera.aspect)
      const distance = sphere.radius / Math.sin(Math.min(vertical, horizontal)) * 1.12
      controls.target.copy(sphere.center)
      camera.position.copy(sphere.center).add((modeRef.current === 'overhead' ? new THREE.Vector3(.001, 1, .001) : new THREE.Vector3(.65, .8, .85)).normalize().multiplyScalar(distance))
      camera.near = Math.max(.001, distance / 1000)
      camera.far = distance * 30
      controls.maxDistance = distance * 8
      controls.minDistance = sphere.radius * .03
      grid.position.set(sphere.center.x, bounds.min.y - .015, sphere.center.z)
      grid.scale.setScalar(Math.max(sphere.radius * 4 / 100, .01))
      camera.updateProjectionMatrix()
      controls.update()
      controls.saveState()
    }
    fitRef.current = fit
    let down = {x:0,y:0}
    const pointerDown = (e: PointerEvent) => { down = {x:e.clientX,y:e.clientY} }
    const pointerUp = (e: PointerEvent) => {
      if (!e.isPrimary || Math.hypot(e.clientX-down.x,e.clientY-down.y)>8 || !modelRef.current) return
      const rect = renderer.domElement.getBoundingClientRect()
      const ray = new THREE.Raycaster()
      ray.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1, -(e.clientY-rect.top)/rect.height*2+1),camera)
      const hit = ray.intersectObject(modelRef.current,true).find(h => {
        let o: THREE.Object3D | null = h.object
        while(o) { if(!o.visible) return false; o=o.parent }
        return h.object instanceof THREE.Mesh
      })
      const mesh = hit?.object as THREE.Mesh | undefined
      selectedRef.current = mesh ?? null
      if (!mesh) {setSelected(null); return}
      const size = new THREE.Box3().setFromObject(mesh).getSize(new THREE.Vector3())
      setSelected({name:mesh.name || mesh.parent?.name || 'Unnamed mesh',dimensions:[size.x,size.y,size.z].map(v=>(v*3.28084).toFixed(2)).join(' × ')+' ft (world bounds, assuming meters)'})
      const mat = Array.isArray(mesh.material)?mesh.material[0]:mesh.material
      if ('color' in mat && mat.color instanceof THREE.Color) setColor('#'+mat.color.getHexString())
    }
    renderer.domElement.addEventListener('pointerdown',pointerDown)
    renderer.domElement.addEventListener('pointerup',pointerUp)
    setSelected(null)
    selectedRef.current = null
    let raf = 0
    const resize = () => { const w = host.clientWidth || 1, h = host.clientHeight || 1; camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h, false); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%'; fit() }
    const observer = new ResizeObserver(resize)
    observer.observe(host)
    resize()
    const render = () => { raf = requestAnimationFrame(render); controls.update(); renderer.render(scene, camera) }
    render()
    const url = URL.createObjectURL(blob)
    new GLTFLoader().load(url, gltf => {
      if (disposed) return
      const root = gltf.scene
      modelRef.current = root
      let count = 0
      root.traverse(o => { if (o instanceof THREE.Mesh) count++ })
      setObjects(count)
      scene.add(root)
      root.traverse(o => { if (/ceiling/i.test(o.name)) o.visible = false })
      fit()
    }, undefined, e => { if (!disposed) setError('Could not open this model. Upload a GLB file exported from Polycam.'); console.error(e) })
    return () => {
      disposed = true
      fitRef.current = null
      renderer.domElement.removeEventListener('pointerdown',pointerDown)
      renderer.domElement.removeEventListener('pointerup',pointerUp)
      selectedRef.current = null
      URL.revokeObjectURL(url)
      cancelAnimationFrame(raf)
      observer.disconnect()
      controls.dispose()
      renderer.dispose()
      if (host.contains(renderer.domElement)) host.removeChild(renderer.domElement)
      modelRef.current?.traverse(o => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose()
          const mats = Array.isArray(o.material) ? o.material : [o.material]
          mats.forEach(m => m.dispose())
        }
      })
      modelRef.current = null
    }
  }, [blob])
  useEffect(() => {
    modelRef.current?.traverse(obj => {
      const name = obj.name.toLowerCase()
      const isCeiling = /ceiling/.test(name)
      const isFurniture = /(chair|table|sofa|couch|stool|furniture)/.test(name)
      if (isCeiling) obj.visible = showCeilings
      else if (isFurniture) obj.visible = showFurniture
    })
  }, [showCeilings, showFurniture, objects])
  const reset = () => fitRef.current?.()
  const changeMode = (next: 'overhead' | 'angled') => {modeRef.current=next;setMode(next);reset()}
  const paint = (value:string) => {
    setColor(value)
    const mesh=selectedRef.current
    if(!mesh)return
    const recolor=(m:THREE.Material)=>{
      const copy=m.clone()
      if('color' in copy && copy.color instanceof THREE.Color)copy.color.set(value)
      return copy
    }
    mesh.material=Array.isArray(mesh.material)?mesh.material.map(recolor):recolor(mesh.material)
  }
  return <section className="viewer-wrap" aria-label="3D model viewer">
    <div className="viewer-toolbar"><span className="viewer-label">{label} · {objects} meshes</span><div className="tools"><button type="button" onClick={reset} title="Reset view"><RotateCcw size={17}/></button><button type="button" onClick={()=>container.current?.requestFullscreen?.()} title="Fullscreen"><Maximize2 size={17}/></button></div></div>
    <div style={{display:'flex',gap:8,padding:'8px 12px',flexWrap:'wrap'}}><button type="button" aria-pressed={mode==='overhead'} onClick={()=>changeMode('overhead')}>Floor plan</button><button type="button" aria-pressed={mode==='angled'} onClick={()=>changeMode('angled')}>Angled 3D</button></div>
    <div className="canvas" ref={container} role="img" aria-label="Interactive 3D model. Drag to orbit, pinch to zoom and use two fingers to pan."/>
    <div style={{padding:12,borderTop:'1px solid #304657',display:'grid',gap:8}}>
      <strong>{selected?'Selected object: '+selected.name:'Tap an object to inspect it'}</strong>
      {selected && <><small>{selected.dimensions}</small><label style={{display:'flex',alignItems:'center',gap:12}}>Preview color <input type="color" value={color} onChange={e=>paint(e.target.value)}/></label><small>Temporary preview only. Original scan is unchanged.</small></>}
    </div>
    {error && <p className="view-error">{error}</p>}
    <div className="viewer-bottom"><label><input type="checkbox" checked={showCeilings} onChange={e=>setShowCeilings(e.target.checked)}/> Ceilings</label><label><input type="checkbox" checked={showFurniture} onChange={e=>setShowFurniture(e.target.checked)}/> Furniture</label><span className="hint"><Move size={14}/> Drag to orbit · Pinch to zoom</span></div>
  </section>
}
