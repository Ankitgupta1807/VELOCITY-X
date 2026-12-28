import React, { Suspense, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useGLTF, useAnimations } from '@react-three/drei'
import * as SU from 'three/examples/jsm/utils/SkeletonUtils.js'
import { laneZ } from './arenas.js'

// Sourced sample models (three.js examples) — TEMPORARY, see public/models/LICENSES.txt
export const MODELS = [
  { name: 'Soldier', url: '/models/Soldier.glb', run: /^run$/i, idle: /^idle$/i, win: /^idle$/i },
  { name: 'Xbot', url: '/models/Xbot.glb', run: /^run$/i, idle: /^idle$/i, win: /^agree$/i },
  { name: 'Robot', url: '/models/RobotExpressive.glb', run: /^running$/i, idle: /^idle$/i, win: /^dance$/i },
]
MODELS.forEach(m => useGLTF.preload(m.url))
export const TINTS = ['#ffffff', '#ff8a8f', '#8fc0ff', '#ffd966', '#8fe3a0', '#c9a6ff', '#ffa968', '#7fe0d6']

export default function Character({ model = 0, tint = '#fff', anim = 'idle', speedRef, height = 0.35 }) {
  const M = MODELS[model % MODELS.length], gltf = useGLTF(M.url), group = useRef(), cur = useRef()
  const { obj, scale, off } = useMemo(() => {
    const c = SU.clone(gltf.scene)
    c.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; o.material = o.material.clone(); if (o.material.color) o.material.color.multiply(new THREE.Color(tint)) } })
    c.updateMatrixWorld(true); c.traverse(o => { if (o.isSkinnedMesh) o.skeleton.update() })
    const b = new THREE.Box3().setFromObject(c, true), h = (b.max.y - b.min.y) || 1 // precise=true: skinned bounds (verified: Soldier 1.83, Xbot 1.81, Robot 4.46)
    return { obj: c, scale: height / h, off: -b.min.y }
  }, [gltf, tint, height])
  const { actions, names } = useAnimations(gltf.animations, group)
  useEffect(() => {
    const n = names.find(x => (M[anim] || M.idle).test(x)) || names[0], a = actions[n]
    if (!a) return
    a.reset().fadeIn(0.25).play(); a.time = Math.random() * a.getClip().duration; cur.current = a
    return () => { a.fadeOut(0.25) }
  }, [anim, actions, names])
  useFrame(() => { if (cur.current) cur.current.timeScale = speedRef ? speedRef.current : 1 })
  return <group ref={group} scale={scale}><primitive object={obj} position-y={off} /></group>
}

export function Squad({ list, selected = -1, x = -18, anim = 'idle' }) {
  return list.map((p, i) => <group key={i} position={[x, 0, laneZ(i)]} rotation-y={Math.PI / 2}>
    <Suspense fallback={null}><Character model={p.model} tint={p.tint} anim={anim} /></Suspense>
    {selected === i && <mesh rotation-x={-Math.PI / 2} position-y={0.012}><ringGeometry args={[0.14, 0.19, 32]} /><meshBasicMaterial color="#d4af37" /></mesh>}
  </group>)
}
