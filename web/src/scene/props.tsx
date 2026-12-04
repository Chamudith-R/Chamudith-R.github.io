import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/* ------------------------------------------------------------------ *
 *  Shared material set — one palette for every prop so they read as a
 *  single collection: brass, navy cloth, ivory paper, enamel, steel.
 * ------------------------------------------------------------------ */
const phys = (p: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(p)

export const M = {
  brass: phys({ color: '#d9b57c', metalness: 1, roughness: 0.24 }),
  brassSoft: phys({ color: '#c8a468', metalness: 1, roughness: 0.42 }),
  brassLight: phys({ color: '#f0d49c', metalness: 1, roughness: 0.2 }),
  navy: phys({
    color: '#111c2e',
    roughness: 0.72,
    sheen: 0.5,
    sheenColor: new THREE.Color('#4f6f9c'),
    sheenRoughness: 0.6,
  }),
  ivory: phys({ color: '#d9d0ba', roughness: 0.92 }),
  paperEdge: phys({ color: '#c4baa2', roughness: 0.95 }),
  leather: phys({ color: '#3a2216', roughness: 0.82 }),
  steel: phys({ color: '#d3dae0', metalness: 1, roughness: 0.28 }),
  steelDark: phys({ color: '#8f9aa5', metalness: 1, roughness: 0.38 }),
  enamel: phys({ color: '#e8ecef', roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.18 }),
  black: phys({ color: '#141b25', roughness: 0.4, clearcoat: 0.9, clearcoatRoughness: 0.2 }),
  rubber: phys({ color: '#10161e', roughness: 0.75 }),
  ribbonRed: phys({ color: '#6e2724', roughness: 0.7, side: THREE.DoubleSide }),
  glass: phys({
    color: '#bfe3f5',
    roughness: 0.02,
    metalness: 0,
    transparent: true,
    opacity: 0.2,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    ior: 1.5,
    envMapIntensity: 2.4,
    side: THREE.DoubleSide,
    depthWrite: false,
  }),
  glow: new THREE.MeshStandardMaterial({
    color: '#ffe8b8',
    emissive: new THREE.Color('#ffd98f'),
    emissiveIntensity: 1.1,
    roughness: 0.4,
  }),
}

/* ------------------------------ helpers ---------------------------- */
function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  return s
}

/** Extrude with a rounded bevel, centred on z, with smooth shading but crisp creases. */
function bevelled(shape: THREE.Shape, depth: number, bevel: number, crease = 0.7) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 5,
    curveSegments: 40,
  })
  g.translate(0, 0, -depth / 2)
  return toCreasedNormals(g, crease)
}

const lathe = (pts: [number, number][], seg = 64) =>
  new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg)

function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb = true) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** Scales and re-centres its children so every prop has the same visual weight. */
export function Fit({ size, children }: { size: number; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  useLayoutEffect(() => {
    const g = ref.current
    if (!g) return
    g.scale.setScalar(1)
    g.position.set(0, 0, 0)
    g.updateWorldMatrix(true, true)
    const inv = new THREE.Matrix4().copy(g.matrixWorld).invert()
    const box = new THREE.Box3()
    const tmp = new THREE.Matrix4()
    g.traverse((o) => {
      const m = o as THREE.Mesh
      if (!m.isMesh || !m.geometry) return
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox()
      tmp.multiplyMatrices(inv, m.matrixWorld)
      box.union(m.geometry.boundingBox!.clone().applyMatrix4(tmp))
    })
    const dim = box.getSize(new THREE.Vector3())
    const s = size / Math.max(dim.x, dim.y, dim.z, 0.001)
    const c = box.getCenter(new THREE.Vector3())
    g.scale.setScalar(s)
    g.position.copy(c).multiplyScalar(-s)
  }, [size])
  return <group ref={ref}>{children}</group>
}

/* ================================================================== *
 *  1 · EDUCATION — mortarboard with tassel
 * ================================================================== */
export function GraduationCap() {
  const board = useMemo(() => bevelled(roundedRect(0.68, 0.68, 0.022), 0.03, 0.01), [])
  const skull = useMemo(
    () =>
      lathe([
        [0.2, -0.002],
        [0.204, -0.15],
        [0.228, -0.172],
        [0.236, -0.168],
        [0.222, -0.02],
        [0.218, -0.002],
      ]),
    [],
  )
  const cord = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0.052, 0),
          new THREE.Vector3(0.1, 0.05, 0.1),
          new THREE.Vector3(0.22, 0.048, 0.22),
          new THREE.Vector3(0.335, 0.03, 0.335),
          new THREE.Vector3(0.372, -0.03, 0.372),
          new THREE.Vector3(0.374, -0.1, 0.374),
        ]),
        60,
        0.0065,
        10,
      ),
    [],
  )
  const tassel = useMemo(
    () =>
      lathe(
        [
          [0.0, 0.0],
          [0.018, -0.006],
          [0.022, -0.028],
          [0.015, -0.04],
          [0.026, -0.058],
          [0.03, -0.1],
          [0.028, -0.15],
          [0.018, -0.2],
          [0.0, -0.205],
        ],
        32,
      ),
    [],
  )
  const fringe = useMemo(() => {
    const out: THREE.BufferGeometry[] = []
    const n = 36
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      const g = new THREE.CylinderGeometry(0.0016, 0.0009, 0.075, 4, 1)
      g.translate(Math.cos(a) * 0.026, -0.235, Math.sin(a) * 0.026)
      out.push(g)
    }
    return out
  }, [])
  return (
    <group rotation={[0.42, 0.78, 0]}>
      <mesh geometry={board} rotation={[-Math.PI / 2, 0, 0]} material={M.navy} />
      <mesh geometry={skull} position={[0, -0.034, 0]} material={M.navy} />
      {/* button */}
      <mesh position={[0, 0.047, 0]} material={M.brass}>
        <cylinderGeometry args={[0.034, 0.036, 0.014, 40]} />
      </mesh>
      <mesh position={[0, 0.058, 0]} material={M.brassLight}>
        <sphereGeometry args={[0.024, 32, 24]} />
      </mesh>
      {/* cord + tassel */}
      <mesh geometry={cord} material={M.brassSoft} />
      <group position={[0.374, -0.1, 0.374]}>
        <mesh material={M.brass} position={[0, 0.004, 0]}>
          <torusGeometry args={[0.014, 0.0055, 12, 32]} />
        </mesh>
        <mesh geometry={tassel} material={M.brassSoft} />
        {fringe.map((g, i) => (
          <mesh key={i} geometry={g} material={M.brassSoft} />
        ))}
      </group>
    </group>
  )
}

/* ================================================================== *
 *  2 · SCOUTING — medal with fleur-de-lis on a striped ribbon
 * ================================================================== */
function fleurShapes() {
  const mirror = (build: (s: THREE.Shape, k: number) => void) => [1, -1].map((k) => {
    const s = new THREE.Shape()
    build(s, k)
    return s
  })
  const centre = new THREE.Shape()
  centre.moveTo(0, 0.5)
  centre.bezierCurveTo(0.1, 0.38, 0.14, 0.18, 0.055, 0.0)
  centre.lineTo(-0.055, 0.0)
  centre.bezierCurveTo(-0.14, 0.18, -0.1, 0.38, 0, 0.5)
  const side = mirror((s, k) => {
    s.moveTo(k * 0.05, -0.01)
    s.bezierCurveTo(k * 0.1, 0.16, k * 0.3, 0.3, k * 0.42, 0.14)
    s.bezierCurveTo(k * 0.5, 0.02, k * 0.4, -0.12, k * 0.26, -0.1)
    s.bezierCurveTo(k * 0.34, -0.03, k * 0.3, 0.06, k * 0.22, 0.04)
    s.bezierCurveTo(k * 0.17, 0.03, k * 0.14, -0.04, k * 0.07, -0.06)
    s.closePath()
  })
  const band = roundedRect(0.5, 0.075, 0.02)
  band.getPoints()
  const tail = new THREE.Shape()
  tail.moveTo(-0.055, -0.04)
  tail.bezierCurveTo(-0.07, -0.2, -0.03, -0.32, 0, -0.43)
  tail.bezierCurveTo(0.03, -0.32, 0.07, -0.2, 0.055, -0.04)
  tail.closePath()
  return { centre, side, band, tail }
}

export function ScoutMedal() {
  const ribbonTex = useMemo(
    () =>
      canvasTexture(128, 512, (c) => {
        c.fillStyle = '#14305a'
        c.fillRect(0, 0, 128, 512)
        c.fillStyle = '#e4c88f'
        c.fillRect(10, 0, 8, 512)
        c.fillRect(110, 0, 8, 512)
        c.fillStyle = '#f3ecdc'
        c.fillRect(60, 0, 8, 512)
        c.fillStyle = 'rgba(255,255,255,.05)'
        for (let y = 0; y < 512; y += 3) c.fillRect(0, y, 128, 1)
      }),
    [],
  )
  const ribbonGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.15, 0.56, 6, 40)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i)
      p.setZ(i, Math.sin(y * 9) * 0.012 + p.getX(i) * p.getX(i) * 0.4)
    }
    g.computeVertexNormals()
    return g
  }, [])
  const ribbonMat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ map: ribbonTex, roughness: 0.62, sheen: 0.3, sheenColor: new THREE.Color('#7d99c4'), side: THREE.DoubleSide }),
    [ribbonTex],
  )
  const disc = useMemo(
    () =>
      lathe(
        [
          [0, -0.014],
          [0.226, -0.014],
          [0.25, -0.008],
          [0.262, 0.0],
          [0.262, 0.012],
          [0.25, 0.022],
          [0.226, 0.024],
          [0.205, 0.022],
          [0.196, 0.014],
          [0.19, 0.008],
          [0, 0.008],
        ],
        96,
      ),
    [],
  )
  const f = useMemo(() => {
    const { centre, side, band, tail } = fleurShapes()
    const mk = (s: THREE.Shape) => bevelled(s, 0.008, 0.004, 0.9)
    return { centre: mk(centre), left: mk(side[0]), right: mk(side[1]), band: mk(band), tail: mk(tail) }
  }, [])
  const S = 0.44
  return (
    <group>
      {/* ribbons rising from the medal in a V */}
      {[-1, 1].map((k) => (
        <group key={k} position={[0, 0.2, -0.004]} rotation={[0, 0, k * 0.34]}>
          <mesh geometry={ribbonGeo} material={ribbonMat} position={[0, 0.28, 0]} />
        </group>
      ))}
      {/* suspension: brass bar, ring, bail */}
      <mesh material={M.brass} position={[0, 0.215, 0.012]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.014, 0.1, 8, 20]} />
      </mesh>
      <mesh material={M.brass} position={[0, 0.2, 0.014]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.04, 0.009, 14, 40]} />
      </mesh>
      {/* medal */}
      <group position={[0, -0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh geometry={disc} material={M.brass} />
      </group>
      <group position={[0, -0.09, 0.03]} scale={S * 0.62}>
        <mesh geometry={f.centre} material={M.brassLight} position={[0, 0.06, 0]} />
        <mesh geometry={f.left} material={M.brassLight} position={[0, 0.06, 0]} />
        <mesh geometry={f.right} material={M.brassLight} position={[0, 0.06, 0]} />
        <mesh geometry={f.band} material={M.brassLight} position={[0, 0.02, 0.002]} />
        <mesh geometry={f.tail} material={M.brassLight} position={[0, 0.06, 0]} />
      </group>
    </group>
  )
}

/* ================================================================== *
 *  3 · PHYSICS — atom: clustered nucleus + three orbits with electrons
 * ================================================================== */
export function Atom() {
  const orbits = useRef<(THREE.Group | null)[]>([])
  const nucleus = useMemo(() => {
    const pts: THREE.Vector3[] = []
    const n = 9
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const t = i * Math.PI * (3 - Math.sqrt(5))
      pts.push(new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r).multiplyScalar(0.048))
    }
    return pts
  }, [])
  const ringGeo = useMemo(() => new THREE.TorusGeometry(0.36, 0.0085, 20, 200), [])
  const ringMat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#cfe8f4', metalness: 0.9, roughness: 0.22, emissive: new THREE.Color('#7cc4e4'), emissiveIntensity: 0.16 }),
    [],
  )
  const eMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#eaf8ff', emissive: new THREE.Color('#9ad8f2'), emissiveIntensity: 0.7, roughness: 0.25 }), [])
  const speeds = [0.9, -0.7, 0.55]
  useFrame((state) => {
    const t = state.clock.elapsedTime
    orbits.current.forEach((g, i) => {
      if (g) g.rotation.z = t * speeds[i] + i * 2.1
    })
  })
  return (
    <group rotation={[0.15, 0, 0.1]}>
      {nucleus.map((p, i) => (
        <mesh key={i} position={p} material={i % 2 ? M.brass : M.brassLight}>
          <sphereGeometry args={[0.047, 32, 24]} />
        </mesh>
      ))}
      {[0, 1, 2].map((i) => (
        <group key={i} rotation={[0, (i * Math.PI) / 3, 0]}>
          <group rotation={[1.1, 0, 0]}>
            <mesh geometry={ringGeo} material={ringMat} />
            <group ref={(el) => (orbits.current[i] = el)}>
              <mesh position={[0.36, 0, 0]} material={eMat}>
                <sphereGeometry args={[0.03, 32, 24]} />
              </mesh>
            </group>
          </group>
        </group>
      ))}
    </group>
  )
}

/* ================================================================== *
 *  4 · TEACHING — open book with real page curvature and a wave diagram
 * ================================================================== */
function pageGeometry(side: number, layer: number, W = 0.4, D = 0.54) {
  const g = new THREE.PlaneGeometry(W, D, 36, 1)
  g.rotateX(-Math.PI / 2)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = Math.min(1, Math.max(0, (p.getX(i) + W / 2) / W)) // 0 spine → 1 outer edge
    const h = 0.06 * Math.sin(Math.PI * Math.pow(u, 0.9) * 0.8)
    p.setX(i, side * (u * W + 0.004))
    p.setY(i, h - layer * 0.0034)
  }
  g.computeVertexNormals()
  return g
}

export function OpenBook() {
  const left = useMemo(
    () =>
      canvasTexture(512, 700, (c) => {
        c.fillStyle = '#d8cfb8'
        c.fillRect(0, 0, 512, 700)
        const sh = c.createLinearGradient(512, 0, 300, 0)
        sh.addColorStop(0, 'rgba(60,45,25,.45)')
        sh.addColorStop(1, 'rgba(60,45,25,0)')
        c.fillStyle = sh
        c.fillRect(0, 0, 512, 700)
        c.fillStyle = 'rgba(70,60,40,.8)'
        c.fillRect(56, 62, 190, 14)
        c.fillStyle = 'rgba(70,60,40,.5)'
        const widths = [360, 392, 340, 396, 372, 300, 388, 354, 396, 250, 0, 372, 340, 392, 310, 380]
        widths.forEach((w, i) => {
          if (w) c.fillRect(56, 118 + i * 30, w, 7)
        })
      }),
    [],
  )
  const right = useMemo(
    () =>
      canvasTexture(512, 700, (c) => {
        c.fillStyle = '#d8cfb8'
        c.fillRect(0, 0, 512, 700)
        const sh = c.createLinearGradient(0, 0, 220, 0)
        sh.addColorStop(0, 'rgba(60,45,25,.45)')
        sh.addColorStop(1, 'rgba(60,45,25,0)')
        c.fillStyle = sh
        c.fillRect(0, 0, 512, 700)
        // axes
        c.strokeStyle = 'rgba(60,70,90,.8)'
        c.lineWidth = 3
        c.beginPath()
        c.moveTo(70, 70)
        c.lineTo(70, 330)
        c.lineTo(450, 330)
        c.stroke()
        // wave
        c.strokeStyle = '#2c5f86'
        c.lineWidth = 4
        c.beginPath()
        for (let x = 70; x <= 440; x += 2) {
          const y = 200 + Math.sin(((x - 70) / 370) * Math.PI * 4) * 85
          if (x === 70) c.moveTo(x, y)
          else c.lineTo(x, y)
        }
        c.stroke()
        c.strokeStyle = 'rgba(60,70,90,.35)'
        c.setLineDash([6, 8])
        c.lineWidth = 2
        c.beginPath()
        c.moveTo(70, 200)
        c.lineTo(450, 200)
        c.stroke()
        c.setLineDash([])
        c.fillStyle = 'rgba(70,60,40,.5)'
        ;[380, 366, 340, 392, 310, 372, 280].forEach((w, i) => c.fillRect(64, 392 + i * 32, w, 7))
      }),
    [],
  )
  const geos = useMemo(() => {
    const out: { g: THREE.BufferGeometry; side: number; layer: number }[] = []
    for (const side of [-1, 1]) for (let l = 0; l < 7; l++) out.push({ g: pageGeometry(side, l), side, layer: l })
    return out
  }, [])
  const topMats = useMemo(
    () => [
      new THREE.MeshPhysicalMaterial({ map: left, roughness: 0.92, side: THREE.DoubleSide }),
      new THREE.MeshPhysicalMaterial({ map: right, roughness: 0.92, side: THREE.DoubleSide }),
    ],
    [left, right],
  )
  const markGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.026, 0.3, 1, 12)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getY(i) * 6) * 0.006)
    g.computeVertexNormals()
    return g
  }, [])
  return (
    <group rotation={[0.62, 0, 0]}>
      {/* covers, slightly raised toward the outside like a book resting open */}
      {[-1, 1].map((k) => (
        <group key={k} rotation={[0, 0, k * -0.05]} position={[0, -0.04, 0]}>
          <RoundedBox args={[0.43, 0.02, 0.58]} radius={0.008} smoothness={4} position={[k * 0.215, 0, 0]} material={M.leather} />
        </group>
      ))}
      <mesh material={M.leather} position={[0, -0.042, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.016, 0.016, 0.58, 24]} />
      </mesh>
      {geos.map(({ g, side, layer }, i) => (
        <mesh
          key={i}
          geometry={g}
          material={layer === 0 ? topMats[side < 0 ? 0 : 1] : layer % 2 ? M.paperEdge : M.ivory}
        />
      ))}
      {/* ribbon bookmark */}
      <mesh geometry={markGeo} material={M.ribbonRed} position={[0.012, 0.005, 0.38]} rotation={[-1.2, 0, 0]} />
    </group>
  )
}

/* ================================================================== *
 *  5 · RESEARCH — compound microscope
 * ================================================================== */
function cog(rOut: number, rIn: number, teeth: number, len: number) {
  const s = new THREE.Shape()
  const n = teeth * 4
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const r = i % 4 < 2 ? rOut : rIn
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    if (i === 0) s.moveTo(x, y)
    else s.lineTo(x, y)
  }
  s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.003, bevelSegments: 2 })
  g.translate(0, 0, -len / 2)
  return toCreasedNormals(g, 0.5)
}

export function Microscope() {
  const arm = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(
          [
            new THREE.Vector3(0.22, 0.05, 0),
            new THREE.Vector3(0.245, 0.2, 0),
            new THREE.Vector3(0.235, 0.38, 0),
            new THREE.Vector3(0.18, 0.54, 0),
            new THREE.Vector3(0.08, 0.64, 0),
            new THREE.Vector3(-0.005, 0.67, 0),
          ],
          false,
          'centripetal',
        ),
        80,
        0.043,
        28,
      ),
    [],
  )
  const objective = useMemo(
    () =>
      lathe(
        [
          [0, 0],
          [0.012, 0],
          [0.016, 0.014],
          [0.026, 0.05],
          [0.029, 0.09],
          [0.03, 0.17],
          [0.0, 0.17],
        ],
        40,
      ),
    [],
  )
  const eyepiece = useMemo(
    () =>
      lathe(
        [
          [0, 0],
          [0.034, 0],
          [0.036, 0.02],
          [0.04, 0.028],
          [0.04, 0.12],
          [0.046, 0.128],
          [0.046, 0.165],
          [0.036, 0.172],
          [0.0, 0.172],
        ],
        48,
      ),
    [],
  )
  const coarse = useMemo(() => cog(0.058, 0.052, 28, 0.034), [])
  const fine = useMemo(() => cog(0.036, 0.031, 24, 0.028), [])
  return (
    <group>
      {/* base + illuminator */}
      <RoundedBox args={[0.58, 0.06, 0.38]} radius={0.026} smoothness={5} position={[0.04, 0.03, 0]} material={M.enamel} />
      <mesh position={[-0.12, 0.066, 0]} material={M.steelDark}>
        <cylinderGeometry args={[0.058, 0.064, 0.018, 48]} />
      </mesh>
      <mesh position={[-0.12, 0.076, 0]} material={M.glow}>
        <cylinderGeometry args={[0.044, 0.044, 0.006, 48]} />
      </mesh>
      {/* arm */}
      <mesh geometry={arm} material={M.enamel} />
      <mesh position={[0.22, 0.05, 0]} material={M.enamel}>
        <sphereGeometry args={[0.043, 28, 20]} />
      </mesh>
      {/* head */}
      <mesh position={[-0.03, 0.665, 0]} material={M.enamel}>
        <cylinderGeometry args={[0.058, 0.064, 0.1, 40]} />
      </mesh>
      {/* eyepiece (leaning toward the viewer) */}
      <group position={[-0.03, 0.7, 0]} rotation={[0, 0, 0.5]}>
        <mesh geometry={eyepiece} material={M.black} position={[0, 0.02, 0]} />
        <mesh material={M.brass} position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.044, 0.004, 12, 40]} />
        </mesh>
      </group>
      {/* nosepiece + objectives */}
      <mesh position={[-0.03, 0.598, 0]} material={M.steelDark}>
        <cylinderGeometry args={[0.07, 0.075, 0.024, 48]} />
      </mesh>
      <mesh geometry={objective} position={[-0.03, 0.41, 0]} material={M.steel} />
      <mesh position={[-0.03, 0.55, 0]} material={M.brass} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.03, 0.004, 12, 40]} />
      </mesh>
      <group position={[0.035, 0.592, 0]} rotation={[0, 0, 0.62]}>
        <mesh geometry={objective} position={[0, -0.14, 0]} scale={[0.9, 0.82, 0.9]} material={M.steelDark} />
      </group>
      {/* stage + slide + clips */}
      <RoundedBox args={[0.12, 0.05, 0.15]} radius={0.012} smoothness={4} position={[0.16, 0.265, 0]} material={M.enamel} />
      <RoundedBox args={[0.36, 0.022, 0.27]} radius={0.01} smoothness={4} position={[-0.06, 0.27, 0]} material={M.black} />
      <mesh position={[-0.06, 0.285, 0]} material={M.glass}>
        <boxGeometry args={[0.15, 0.005, 0.055]} />
      </mesh>
      <mesh position={[-0.06, 0.2885, 0]} material={M.rubber}>
        <cylinderGeometry args={[0.009, 0.009, 0.002, 20]} />
      </mesh>
      {[-1, 1].map((k) => (
        <mesh key={k} position={[-0.135, 0.285, k * 0.045]} material={M.steel}>
          <boxGeometry args={[0.052, 0.005, 0.012]} />
        </mesh>
      ))}
      {/* focus knobs (both sides of the arm) */}
      {[-1, 1].map((k) => (
        <group key={k} position={[0.243, 0.17, 0]}>
          <mesh geometry={coarse} material={M.black} position={[0, 0, k * 0.07]} />
          <mesh geometry={fine} material={M.steel} position={[0, 0, k * 0.107]} />
          <mesh material={M.brass} position={[0, 0, k * 0.125]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.014, 0.014, 0.006, 24]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ================================================================== *
 *  6 · PROJECTS — prism dispersing a beam into a spectrum
 * ================================================================== */
const SPECTRUM = ['#ff4a3d', '#ff9a2e', '#ffe03a', '#58e07b', '#37c6ff', '#4a6bff', '#9a52ff']

export function Prism() {
  const s = 0.34
  const h = (s * Math.sqrt(3)) / 2
  const geom = useMemo(() => {
    const t = new THREE.Shape()
    t.moveTo(-s / 2, -h / 3)
    t.lineTo(s / 2, -h / 3)
    t.lineTo(0, (2 * h) / 3)
    t.closePath()
    return bevelled(t, 0.24, 0.008, 0.6)
  }, [h])
  const edges = useMemo(() => new THREE.EdgesGeometry(geom, 35), [geom])
  const fadeOut = useMemo(
    () =>
      canvasTexture(
        4,
        128,
        (c) => {
          const g = c.createLinearGradient(0, 0, 0, 128)
          g.addColorStop(0, '#000')
          g.addColorStop(0.7, '#aaa')
          g.addColorStop(1, '#fff')
          c.fillStyle = g
          c.fillRect(0, 0, 4, 128)
        },
        false,
      ),
    [],
  )
  const fadeIn = useMemo(
    () =>
      canvasTexture(
        4,
        128,
        (c) => {
          const g = c.createLinearGradient(0, 0, 0, 128)
          g.addColorStop(0, '#fff')
          g.addColorStop(0.3, '#aaa')
          g.addColorStop(1, '#000')
          c.fillStyle = g
          c.fillRect(0, 0, 4, 128)
        },
        false,
      ),
    [],
  )
  const beam = (color: string, map: THREE.Texture, r: number, opacity: number) =>
    new THREE.MeshBasicMaterial({
      color,
      alphaMap: map,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    })
  const incoming = useMemo(() => ({ core: beam('#ffffff', fadeIn, 0.006, 1), halo: beam('#cfe6ff', fadeIn, 0.02, 0.22) }), [fadeIn])
  const rays = useMemo(
    () => SPECTRUM.map((c) => ({ core: beam(c, fadeOut, 0.006, 1), halo: beam(c, fadeOut, 0.016, 0.2) })),
    [fadeOut],
  )
  // entry & exit points on the two faces
  const entry = new THREE.Vector3(-s / 4 - 0.002, h / 6 - h / 3 + h / 3 - 0.012, 0)
  const exit = new THREE.Vector3(s / 4 + 0.002, h / 6 - 0.045, 0)
  const inLen = 0.62
  const outLen = 0.7
  return (
    <group>
      <mesh geometry={geom} material={M.glass} />
      <lineSegments geometry={edges}>
        <lineBasicMaterial color="#e8f6ff" transparent opacity={0.85} />
      </lineSegments>
      {/* incoming white beam */}
      <group position={[entry.x - inLen, entry.y, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <mesh position={[0, inLen / 2, 0]} material={incoming.core}>
          <cylinderGeometry args={[0.006, 0.006, inLen, 12, 1, true]} />
        </mesh>
        <mesh position={[0, inLen / 2, 0]} material={incoming.halo}>
          <cylinderGeometry args={[0.02, 0.02, inLen, 16, 1, true]} />
        </mesh>
      </group>
      {/* internal beam */}
      <mesh position={[(entry.x + exit.x) / 2, (entry.y + exit.y) / 2, 0]} rotation={[0, 0, Math.atan2(exit.y - entry.y, exit.x - entry.x) - Math.PI / 2]}>
        <cylinderGeometry args={[0.005, 0.005, entry.distanceTo(exit), 10, 1, true]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      {/* dispersed rays */}
      {rays.map((m, i) => {
        const ang = -0.1 - i * 0.052 // red bends least, violet most
        return (
          <group key={i} position={[exit.x, exit.y, 0]} rotation={[0, 0, ang - Math.PI / 2]}>
            <mesh position={[0, outLen / 2, 0]} material={m.core}>
              <cylinderGeometry args={[0.005, 0.005, outLen, 10, 1, true]} />
            </mesh>
            <mesh position={[0, outLen / 2, 0]} material={m.halo}>
              <cylinderGeometry args={[0.014, 0.014, outLen, 12, 1, true]} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

/* ------------------------------------------------------------------ */
export const PROPS = [
  { id: 'cap', Component: GraduationCap, size: 0.92 },
  { id: 'medal', Component: ScoutMedal, size: 0.92 },
  { id: 'atom', Component: Atom, size: 1.0 },
  { id: 'book', Component: OpenBook, size: 0.98 },
  { id: 'microscope', Component: Microscope, size: 1.08 },
  { id: 'prism', Component: Prism, size: 1.35 },
] as const
