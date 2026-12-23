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
      camera.position.copy(sphere.center).add(new THREE.Vector3(.28, 1, .38).normalize().multiplyScalar(distance))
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
  return <section className="viewer-wrap" aria-label="3D model viewer">
    <div className="viewer-toolbar"><span className="viewer-label">{label} · {objects} meshes</span><div className="tools"><button type="button" onClick={reset} title="Reset view"><RotateCcw size={17}/></button><button type="button" onClick={()=>container.current?.requestFullscreen?.()} title="Fullscreen"><Maximize2 size={17}/></button></div></div>
    <div className="canvas" ref={container} role="img" aria-label="Interactive 3D model. Drag to orbit, pinch to zoom and use two fingers to pan."/>
    {error && <p className="view-error">{error}</p>}
    <div className="viewer-bottom"><label><input type="checkbox" checked={showCeilings} onChange={e=>setShowCeilings(e.target.checked)}/> Ceilings</label><label><input type="checkbox" checked={showFurniture} onChange={e=>setShowFurniture(e.target.checked)}/> Furniture</label><span className="hint"><Move size={14}/> Drag to orbit · Pinch to zoom</span></div>
  </section>
}
