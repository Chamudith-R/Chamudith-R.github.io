import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { chapterProgress, chapters, goToChapter } from './choreography'
import { Fit, PROPS } from './props'

const base = import.meta.env.BASE_URL
const mix = THREE.MathUtils.lerp
const smooth = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b)
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* Three props on each side of the bust, outside the head and shoulder
   silhouette. Order follows the timeline (cap → … → prism). */
export const SLOTS: [number, number, number][] = [
  [-1.52, 0.66, 0.1], // education  · cap
  [-1.36, 1.62, 0.1], // scouting   · medal
  [-1.44, 2.56, 0.1], // physics    · atom
  [1.44, 2.56, 0.1], // teaching   · book
  [1.36, 1.62, 0.1], // research   · microscope
  [1.52, 0.66, 0.1], // projects   · prism
]
const REST_YAW = [0.32, 0.3, 0, -0.32, -0.3, -0.34]

function Character({ onReady }: { onReady: () => void }) {
  const { scene } = useGLTF(`${base}models/me.glb`, `${base}draco/`)
  const normalized = useMemo(() => {
    const obj = scene.clone(true)
    obj.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(obj)
    const c = box.getCenter(new THREE.Vector3())
    const size = box.getSize(new THREE.Vector3())
    const s = 2.92 / Math.max(size.y, 0.001)
    obj.scale.setScalar(s)
    obj.position.set(-c.x * s, -box.min.y * s, -c.z * s)
    obj.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.frustumCulled = false
        const m = o.material as THREE.MeshStandardMaterial
        if (m && 'envMapIntensity' in m) m.envMapIntensity = 0.7
      }
    })
    return obj
  }, [scene])
  useEffect(() => {
    let a = requestAnimationFrame(() => {
      a = requestAnimationFrame(onReady)
    })
    return () => cancelAnimationFrame(a)
  }, [onReady])
  return <primitive object={normalized} />
}

function Lighting() {
  const { gl, scene } = useThree()
  useEffect(() => {
    const generator = new THREE.PMREMGenerator(gl)
    const room = new RoomEnvironment()
    const target = generator.fromScene(room, 0.04)
    const prevEnv = scene.environment
    scene.environment = target.texture
    scene.environmentIntensity = 0.9
    return () => {
      scene.environment = prevEnv
      target.dispose()
      room.dispose()
      generator.dispose()
    }
  }, [gl, scene])
  return (
    <>
      <hemisphereLight args={['#e8f0ff', '#4a566a', 0.55]} />
      <directionalLight position={[3.6, 5.2, 4.8]} intensity={1.7} color="#fff1de" />
      <directionalLight position={[-4.4, 2.6, 3.4]} intensity={0.8} color="#c5ddff" />
      <directionalLight position={[0.4, 3.2, -4.6]} intensity={1.7} color="#8fc0ff" />
    </>
  )
}

function GroundShadow() {
  const texture = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const ctx = c.getContext('2d')!
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
    g.addColorStop(0, 'rgba(0,0,0,.55)')
    g.addColorStop(0.45, 'rgba(0,0,0,.25)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 256, 256)
    return new THREE.CanvasTexture(c)
  }, [])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} renderOrder={1}>
      <planeGeometry args={[3.0, 2.2]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} opacity={0.8} />
    </mesh>
  )
}

function Plinth() {
  return (
    <group>
      <mesh position={[0, -0.04, 0]}>
        <cylinderGeometry args={[1.12, 1.18, 0.08, 96]} />
        <meshStandardMaterial color="#1c2a3c" roughness={0.62} metalness={0.4} />
      </mesh>
      <mesh position={[0, -0.002, 0]}>
        <cylinderGeometry args={[0.98, 1.06, 0.032, 96]} />
        <meshStandardMaterial color="#2c4058" roughness={0.5} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.0135, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.99, 1.004, 128]} />
        <meshStandardMaterial color="#d9b57c" metalness={1} roughness={0.3} />
      </mesh>
    </group>
  )
}

function Milestones({ progress, intro }: { progress: MutableRefObject<number>; intro: MutableRefObject<number> }) {
  const group = useRef<THREE.Group>(null)
  const { gl, camera, size } = useThree()
  const targetScale = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => {
    const ray = new THREE.Raycaster()
    const point = new THREE.Vector2()
    let startX = 0
    let startY = 0
    const blocked = (e: Event) => {
      const t = e.target
      return t instanceof Element && !!t.closest('a,button,.hero-copy,.tl-body,.site-nav,.works,.contact,.chapter-rail')
    }
    const hit = (e: PointerEvent) => {
      if (!group.current || progress.current >= 6.6 || blocked(e)) return -1
      const r = gl.domElement.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return -1
      point.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(point, camera)
      const h = ray.intersectObjects(group.current.children, true)[0]
      if (!h) return -1
      let root = h.object
      while (root.parent && root.parent !== group.current) root = root.parent
      return group.current.children.indexOf(root)
    }
    const down = (e: PointerEvent) => {
      startX = e.clientX
      startY = e.clientY
    }
    const up = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 8) return
      const i = hit(e)
      if (i >= 0) goToChapter(chapters[i + 1].id)
    }
    let last = 0
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || performance.now() - last < 60) return
      last = performance.now()
      document.documentElement.style.cursor = hit(e) >= 0 ? 'pointer' : ''
    }
    window.addEventListener('pointerdown', down, { passive: true })
    window.addEventListener('pointerup', up, { passive: true })
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      document.documentElement.style.cursor = ''
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointermove', move)
    }
  }, [gl, camera, progress])

  useFrame((state, dt) => {
    if (!group.current) return
    const reduced = reducedMotion()
    const t = state.clock.elapsedTime
    group.current.children.forEach((obj, i) => {
      const focus = Math.max(0, 1 - Math.abs(progress.current - (i + 1)))
      const k = THREE.MathUtils.clamp((intro.current - i * 0.09) / 0.55, 0, 1)
      const e = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2)
      // props on the same side as the copy tuck away so text never sits on an object
      const p = progress.current
      const hideRight = smooth(0.35, 0.95, p) * (1 - smooth(3.45, 3.95, p))
      const hideLeft = smooth(3.45, 3.95, p)
      const visible = size.width < 760 ? 1 : 1 - (i < 3 ? hideLeft : hideRight)
      const s = (p < 0.65 ? 0.88 : 0.82 + focus * 0.34) * e * visible
      targetScale.setScalar(Math.max(s, 0.0001))
      obj.scale.lerp(targetScale, 1 - Math.exp(-dt * 6))
      const home = SLOTS[i]
      obj.position.set(home[0], home[1] + (reduced ? 0 : Math.sin(t * 0.6 + i * 1.3) * 0.022), home[2])
      obj.rotation.y = REST_YAW[i] + (reduced ? 0 : Math.sin(t * 0.22 + i * 0.7) * 0.1)
    })
  })

  return (
    <group ref={group}>
      {PROPS.map(({ id, Component, size }) => (
        <group key={id} scale={0.0001}>
          <Fit size={size}>
            <Component />
          </Fit>
        </group>
      ))}
    </group>
  )
}

/* One shot per chapter, blended by scroll progress.
   [orbit, dist, camY, lookY, lookX, focusX, focusY, focusZ] */
const P = SLOTS
const K = 1.72 // how far the focused prop sits toward the outer edge of the frame
const shots: number[][] = [
  [-0.08, 6.3, 1.7, 1.5, -1.5, 0, 1.5, 0],
  [0.22, 4.7, 1.55, 1.4, P[0][0] + K, ...P[0]],
  [0.2, 4.7, 1.75, 1.6, P[1][0] + K, ...P[1]],
  [0.18, 4.7, 1.95, 1.8, P[2][0] + K, ...P[2]],
  [-0.18, 4.7, 1.95, 1.8, P[3][0] - K, ...P[3]],
  [-0.2, 4.7, 1.75, 1.6, P[4][0] - K, ...P[4]],
  [-0.22, 4.9, 1.55, 1.4, P[5][0] - K, ...P[5]],
  [0.0, 6.4, 1.6, 1.4, 0, 0, 1.4, 0],
]

function CameraRig({ progress }: { progress: MutableRefObject<number> }) {
  const { camera, size } = useThree()
  const look = useRef(new THREE.Vector3(0, 1.4, 0))
  const pointer = useRef({ x: 0, y: 0 })
  const target = useRef(0)
  const first = useRef(true)

  useEffect(() => {
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        target.current = chapterProgress()
      })
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
        pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
      }
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    window.addEventListener('pointermove', move, { passive: true })
    const ro = new ResizeObserver(update)
    ro.observe(document.body)
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.removeEventListener('pointermove', move)
    }
  }, [])

  useFrame((_, dt) => {
    const reduced = reducedMotion()
    if (first.current) {
      progress.current = target.current
      first.current = false
    }
    progress.current = mix(progress.current, target.current, reduced ? 1 : 1 - Math.exp(-dt * 4.6))
    const i = Math.min(shots.length - 2, Math.floor(progress.current))
    const t = progress.current - i
    const a = shots[i]
    const b = shots[i + 1]
    const v = a.map((x, j) => mix(x, b[j], t))
    const mobile = size.width < 760
    const aspect = size.width / Math.max(size.height, 1)
    const wide = Math.min(1, aspect / 1.6)
    const orbit = v[0] + (reduced ? 0 : pointer.current.x * 0.035)
    const dist = mobile ? v[1] * 1.12 + 0.9 : v[1] / Math.max(0.74, wide)
    const lookX = mobile ? 0 : v[4] * (0.6 + 0.4 * wide)
    const camY = mobile ? v[2] * 0.92 + 0.1 : v[2] - (reduced ? 0 : pointer.current.y * 0.05)
    camera.position.set(lookX + Math.sin(orbit) * dist, camY, Math.cos(orbit) * dist)
    look.current.set(lookX, mobile ? v[3] - 0.12 : v[3], 0)
    camera.lookAt(look.current)
  })
  return null
}

/* Dev-only: ?gallery=cap&ry=0.4 renders one prop large for inspection. */
function Gallery({ id }: { id: string }) {
  const { camera } = useThree()
  const q = new URLSearchParams(window.location.search)
  const ry = parseFloat(q.get('ry') || '0.4')
  const rx = parseFloat(q.get('rx') || '0')
  const entry = PROPS.find((p) => p.id === id) ?? PROPS[0]
  useEffect(() => {
    camera.position.set(0, 0, 1.9)
    camera.lookAt(0, 0, 0)
  }, [camera])
  return (
    <>
      <Lighting />
      <group rotation={[rx, ry, 0]}>
        <Fit size={entry.size}>
          <entry.Component />
        </Fit>
      </group>
    </>
  )
}

export default function Scene({ onReady }: { onReady?: () => void }) {
  const progress = useRef(0)
  const intro = useRef(0)
  const ready = useRef(false)
  const gallery = import.meta.env.DEV ? new URLSearchParams(window.location.search).get('gallery') : null

  useFrame((_, dt) => {
    if (ready.current) intro.current = Math.min(3, intro.current + dt * (reducedMotion() ? 20 : 1.15))
  })

  if (gallery) return <Gallery id={gallery} />

  return (
    <>
      <Lighting />
      <group>
        <Character
          onReady={() => {
            ready.current = true
            onReady?.()
          }}
        />
        <GroundShadow />
        <Plinth />
        <Milestones progress={progress} intro={intro} />
      </group>
      <CameraRig progress={progress} />
    </>
  )
}
