import React, { Suspense, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Sky, Stars } from '@react-three/drei'

const tex = (base, noise, rep, speck) => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${speck},${Math.random() * noise})`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2) }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }

function CamRig({ target }) {
  const t = useRef(0)
  useFrame((s, d) => { if (t.current < 1.6) { t.current += d; s.camera.position.lerp({ x: target[0], y: target[1], z: target[2] }, 0.06) } })
  return null
}
function Crowd({ count = 1100, tint = false }) {
  const ref = useRef()
  useLayoutEffect(() => { const m = new THREE.Matrix4(), c = new THREE.Color(), pal = ['#e63946', '#2b6bff', '#f4c20d', '#fff', '#1fa65a', '#ff7a00', '#222', '#9b5de5']
    for (let i = 0; i < count; i++) { const side = i % 2 ? 1 : -1, row = Math.floor(Math.random() * 6)
      m.setPosition(-20 + Math.random() * 40, 0.5 + row * 0.7 + 0.55, side * (4 + row * 0.9)); ref.current.setMatrixAt(i, m)
      ref.current.setColorAt(i, c.set(pal[Math.floor(Math.random() * 8)])) }
    ref.current.instanceMatrix.needsUpdate = true; ref.current.instanceColor.needsUpdate = true }, [])
  return <instancedMesh ref={ref} args={[null, null, count]} castShadow><capsuleGeometry args={[0.1, 0.22, 4, 8]} /><meshStandardMaterial roughness={0.8} /></instancedMesh>
}
const Stands = ({ color = '#2a3350' }) => [-1, 1].map(s => <group key={s}>{Array.from({ length: 6 }, (_, i) =>
  <mesh key={i} position={[0, 0.5 + i * 0.7, s * (4 + i * 0.9)]} receiveShadow><boxGeometry args={[42, 0.7, 0.9]} /><meshStandardMaterial color={i % 2 ? color : '#3b476b'} roughness={0.9} /></mesh>)}</group>)
function LED({ n = 8 }) {
  const t = useMemo(() => { const c = document.createElement('canvas'); c.width = 512; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#05070d'; g.fillRect(0, 0, 512, 64); g.fillStyle = '#d4af37'; g.font = 'bold 40px Oswald, Arial'; g.fillText('VELOCITY  CHAMPIONSHIP  ◆  200 M', 14, 46)
    const x = new THREE.CanvasTexture(c); x.wrapS = THREE.RepeatWrapping; x.repeat.set(2, 1); x.colorSpace = THREE.SRGBColorSpace; return x }, [])
  useFrame((_, d) => { t.offset.x += d * 0.08 })
  return [-1, 1].map(s => <mesh key={s} position={[0, 0.2, s * 3.1]}><boxGeometry args={[40, 0.32, 0.05]} /><meshStandardMaterial map={t} emissiveMap={t} emissive="#fff" emissiveIntensity={1.4} /></mesh>)
}
function Water() {
  const ref = useRef(), t = useMemo(() => tex('#1b78b8', 0.5, [30, 6], '255,255,255'), [])
  useFrame((s, d) => { t.offset.x += d * 0.02; ref.current.position.y = -0.05 + Math.sin(s.clock.elapsedTime) * 0.02 })
  return <mesh ref={ref} position={[0, -0.05, -45]} rotation-x={-Math.PI / 2}><planeGeometry args={[300, 70]} /><meshStandardMaterial map={t} color="#2a8fd0" roughness={0.12} metalness={0.4} /></mesh>
}
const Palm = ({ p }) => <group position={p}><mesh position={[0, 1.5, 0]} rotation-z={0.08} castShadow><cylinderGeometry args={[0.1, 0.2, 3, 8]} /><meshStandardMaterial color="#6b4a2e" roughness={1} /></mesh>
  {[0, 1, 2, 3, 4].map(i => <mesh key={i} position={[Math.cos(i * 1.26) * 0.7, 3.1, Math.sin(i * 1.26) * 0.7]} rotation={[Math.sin(i * 1.26) * 0.9, 0, -Math.cos(i * 1.26) * 0.9]} castShadow><boxGeometry args={[1.5, 0.04, 0.4]} /><meshStandardMaterial color="#2f7d32" /></mesh>)}</group>
const Tree = ({ p, h = 3 }) => <group position={[p[0], 0, p[2]]}><mesh position={[0, h * 0.2, 0]}><cylinderGeometry args={[0.1, 0.14, h * 0.4]} /><meshStandardMaterial color="#4a3320" /></mesh><mesh position={[0, h * 0.6, 0]} castShadow><coneGeometry args={[0.9, h, 7]} /><meshStandardMaterial color="#1f4d2b" roughness={1} /></mesh></group>

function Scenery({ a }) {
  const xs = [-16, -8, 0, 8, 16]
  switch (a.kind) {
    case 'stadium': return <><Stands /><Crowd />{[-20, 20].flatMap(x => [-9, 9].map(z => <group key={x + '' + z} position={[x, 0, z]}><mesh position={[0, 4, 0]}><cylinderGeometry args={[0.15, 0.2, 8]} /><meshStandardMaterial color="#888" metalness={0.6} /></mesh><mesh position={[0, 8.2, 0]}><boxGeometry args={[1.6, 0.4, 0.8]} /><meshStandardMaterial color="#fff" emissive="#fff6d0" emissiveIntensity={2.5} /></mesh><pointLight position={[0, 8, 0]} intensity={8} distance={30} color="#fff2d0" /></group>))}
      <mesh position={[0, 4, -14]}><boxGeometry args={[12, 3, 0.2]} /><meshStandardMaterial color="#000" emissive="#2b6bff" emissiveIntensity={1.4} /></mesh></>
    case 'beach': return <><Water />{xs.map(x => <Palm key={x} p={[x + 2, 0, 6 + (Math.abs(x) % 3)]} />)}</>
    case 'neon': return <>{[-14, -5, 5, 14].map(x => <mesh key={x} position={[x, 3, 0]} rotation-y={Math.PI / 2}><torusGeometry args={[4, 0.12, 8, 48]} /><meshStandardMaterial color="#00e0ff" emissive="#00e0ff" emissiveIntensity={3} /></mesh>)}
      <gridHelper args={[200, 80, '#7a2cff', '#16164a']} position={[0, 0.01, 0]} /><Stars radius={80} count={1500} factor={3} fade /><Stands color="#150a33" /><Crowd count={500} /></>
    case 'mountain': return <>{[-60, -30, -5, 25, 55].map((x, i) => <group key={x} position={[x, 0, -60]}><mesh position={[0, 14 + i % 2 * 4, 0]}><coneGeometry args={[20, 28 + i % 2 * 8, 6]} /><meshStandardMaterial color="#7d8794" flatShading roughness={1} /></mesh><mesh position={[0, 24 + i % 2 * 7, 0]}><coneGeometry args={[7, 9, 6]} /><meshStandardMaterial color="#fff" flatShading /></mesh></group>)}{xs.flatMap(x => [-9, 10, 16].map(z => <Tree key={x + '' + z} p={[x + z % 4, 0, z]} h={3 + (x % 3)} />))}<Stands color="#3a4a3a" /><Crowd count={400} /></>
    case 'indoor': return <><Stands color="#4a3422" /><Crowd count={900} />{xs.map(x => <mesh key={x} position={[x * 1.2, 10, 0]}><boxGeometry args={[0.5, 0.6, 30]} /><meshStandardMaterial color="#8a5a30" roughness={0.7} /></mesh>)}<mesh position={[0, 11, 0]}><boxGeometry args={[46, 0.3, 30]} /><meshStandardMaterial color="#5c3d22" /></mesh>
      {[-14, 0, 14].map(x => <pointLight key={x} position={[x, 9, 0]} intensity={30} distance={26} color="#ffe9c4" />)}</>
    default: return <>{[[-25, -30, 14], [5, -38, 18], [32, -28, 12]].map(([x, z, r]) => <mesh key={x} position={[x, 0, z]} scale={[1, 0.3, 0.8]}><sphereGeometry args={[r, 24, 16]} /><meshStandardMaterial color="#e0b066" roughness={1} /></mesh>)}<Stands color="#8a6a3a" /><Crowd count={300} /></>
  }
}
function Track({ color }) {
  const t = useMemo(() => tex(color, 0.35, [12, 1], '0,0,0'), [color])
  return <group>
    <mesh position={[0, 0.03, 0]} receiveShadow><boxGeometry args={[40, 0.06, 4.4]} /><meshStandardMaterial map={t} roughness={0.9} /></mesh>
    {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[0, 0.065, -2 + i * 0.5]}><boxGeometry args={[40, 0.005, 0.02]} /><meshStandardMaterial color="#fff" /></mesh>)}
    {Array.from({ length: 8 }, (_, i) => <mesh key={'b' + i} position={[-18.25, 0.08, -1.75 + i * 0.5]}><boxGeometry args={[0.1, 0.04, 0.16]} /><meshStandardMaterial color="#222" metalness={0.5} /></mesh>)}
    <mesh position={[18, 0.07, 0]}><boxGeometry args={[0.12, 0.005, 4.4]} /><meshStandardMaterial color="#fff" /></mesh>
    <mesh position={[-18, 0.07, 0]}><boxGeometry args={[0.05, 0.005, 4.4]} /><meshStandardMaterial color="#d4af37" /></mesh>
  </group>
}
export default function ArenaScene({ arena, children, cam, orbit = true, target = [0, 1, 0], spin = false }) {
  const dark = ['neon', 'indoor', 'stadium'].includes(arena.kind), tgt = cam || arena.cam
  const ground = useMemo(() => tex(arena.ground, 0.4, [70, 70], arena.kind === 'neon' ? '80,80,200' : '0,0,0'), [arena.ground, arena.kind])
  return <Canvas shadows dpr={[1, 1.75]} camera={{ position: [0, 12, 40], fov: 42, near: 0.05 }} key={arena.id}>
    <color attach="background" args={[arena.sky]} /><fog attach="fog" args={[arena.sky, 45, 150]} />
    {arena.sunPos && <Sky sunPosition={arena.sunPos} turbidity={arena.kind === 'desert' ? 9 : 4} rayleigh={arena.kind === 'stadium' ? 3 : 1.4} />}
    <hemisphereLight args={[arena.sky, arena.ground, dark ? 0.25 : 0.55]} /><ambientLight intensity={dark ? 0.18 : 0.25} />
    <directionalLight position={[15, 25, 10]} intensity={dark ? 0.9 : 2.4} color={arena.sun} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-28} shadow-camera-right={28} shadow-camera-top={14} shadow-camera-bottom={-14} shadow-bias={-0.0004} />
    <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[300, 300]} /><meshStandardMaterial map={ground} roughness={1} /></mesh>
    <Track color={arena.track} /><Scenery a={arena} />{['stadium', 'neon', 'indoor'].includes(arena.kind) && <LED />}
    <Suspense fallback={null}>{children}</Suspense>
    {orbit && <CamRig key={tgt.join()} target={tgt} />}
    {orbit && <OrbitControls enablePan={false} minDistance={2} maxDistance={70} maxPolarAngle={Math.PI / 2.05} target={target} autoRotate={spin} autoRotateSpeed={0.6} />}
  </Canvas>
}
