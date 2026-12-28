import React, { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
// TEMPORARY PLACEHOLDER athlete (procedural capsules). Replaced by Blender-rigged GLB in Phase 3.
const SKINS = ['#f1c9a5', '#c68642', '#8d5524', '#e0ac69', '#ffdbb4', '#a56a3b', '#6f4524', '#d9a77b']
export const KITS = ['#e63946', '#2b6bff', '#f4c20d', '#1fa65a', '#ffffff', '#ff7a00', '#9b5de5', '#00bcd4']
function Body({ i }) {
  const g = useRef(); useFrame((_, d) => { g.current.rotation.y += d * 0.6 })
  const skin = SKINS[i % 8], kit = KITS[i % 8]
  const M = (c) => <meshStandardMaterial color={c} roughness={0.6} />
  return <group ref={g} position={[0, -1, 0]}>
    <mesh position={[0, 1.55, 0]}><sphereGeometry args={[0.2, 24, 24]} />{M(skin)}</mesh>
    <mesh position={[0, 1.1, 0]}><capsuleGeometry args={[0.24, 0.5, 8, 16]} />{M(kit)}</mesh>
    {[-0.3, 0.3].map(x => <mesh key={x} position={[x, 1.05, 0]}><capsuleGeometry args={[0.07, 0.55, 6, 12]} />{M(skin)}</mesh>)}
    {[-0.13, 0.13].map(x => <group key={x}><mesh position={[x, 0.45, 0]}><capsuleGeometry args={[0.1, 0.6, 6, 12]} />{M(skin)}</mesh><mesh position={[x, 0.06, 0.06]}><boxGeometry args={[0.17, 0.1, 0.34]} />{M('#111')}</mesh></group>)}
  </group>
}
export default function Athlete({ index }) {
  return <Canvas camera={{ position: [0, 0.8, 3.2], fov: 40 }}>
    <ambientLight intensity={0.7} /><directionalLight position={[3, 4, 3]} intensity={2} /><Body i={index} />
  </Canvas>
}
