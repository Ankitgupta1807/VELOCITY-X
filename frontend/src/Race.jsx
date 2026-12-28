import React, { Suspense, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import ArenaScene from './ArenaScene.jsx'
import Character, { MODELS, TINTS } from './Character.jsx'
import { previewPrize, inr, laneZ } from './arenas.js'

// OFFLINE DEMO fallback only (same motion model as the Java engine). The backend is the authority.
const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
const dist = (p, t) => { const s = t - p.reaction; return s <= 0 ? 0 : Math.min(200, p.vmax * (s - p.tau * (1 - Math.exp(-s / p.tau)))) }
function demo(names, seed) {
  const r = rng(seed), ps = names.map((name, i) => ({ lane: i + 1, name, vmax: 10.8 + r(), tau: 1.2 + r() * 0.6, reaction: 0.12 + r() * 0.1 }))
  const runners = ps.map(p => { let lo = p.reaction, hi = 60; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; dist(p, m) >= 200 ? hi = m : lo = m }
    return { lane: p.lane, name: p.name, finishTime: Math.round(hi * 1000) / 1000, frames: Array.from({ length: Math.ceil((hi + 1) / 0.1) + 1 }, (_, k) => dist(p, k * 0.1)) } })
  runners.slice().sort((a, b) => a.finishTime - b.finishTime || a.lane - b.lane).forEach((x, i) => x.rank = i + 1)
  const s = runners.slice().sort((a, b) => a.rank - b.rank)
  return { runners, winnerLane: s[0].lane, margin: Math.round((s[1].finishTime - s[0].finishTime) * 1000) / 1000 }
}
const at = (f, t) => { const k = Math.max(0, t) / 0.1, i = Math.min(Math.floor(k), f.length - 1), j = Math.min(i + 1, f.length - 1); return f[i] + (f[j] - f[i]) * (k - i) }
const viaWS = (seed, names, wsRef, serverT) => new Promise((res, rej) => {
  const ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws/race'); const to = setTimeout(() => { ws.close(); rej() }, 2500)
  ws.onopen = () => ws.send(JSON.stringify({ seed, names })); ws.onerror = () => { clearTimeout(to); rej() }
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.result) { clearTimeout(to); wsRef.current = ws; res({ ...m.result, finance: m.finance, src: 'Java backend via WebSocket (authoritative)' }) } else if (m.t !== undefined) serverT.current = m.t }
})
const MODES = ['Wide', 'Tracking', 'Side Follow', 'Finish', 'Overhead']

function Runner({ r, p, tRef, phaseRef, isWinner }) {
  const g = useRef(), lean = useRef(), pitch = useRef(0), speed = useRef(1), cur = useRef('idle'), [anim, setAnim] = useState('idle')
  useFrame(() => {
    const t = tRef.current, ph = phaseRef.current, raced = ph === 'race' || ph === 'done', dd = raced ? at(r.frames, t) : 0
    let x = -18 + dd / 200 * 36, a = 'idle'
    if (dd > 0 && dd < 200) { a = 'run'; speed.current = Math.min(1.8, 0.55 + (at(r.frames, t + 0.1) - dd) * 10 * 0.1) }
    else if (dd >= 200) { const tf = t - r.finishTime; x = 18 + 2.4 * (1 - Math.exp(-Math.max(0, tf) * 1.2)); a = tf < 2.4 ? 'run' : 'idle'; speed.current = Math.max(0.5, 1.1 - tf * 0.4) }
    if (ph === 'done' && isWinner) a = 'win'
    g.current.position.x = x
    const crouch = dd === 0 && (ph === 'marks' || (ph === 'race' && t < 0.3)); pitch.current += ((crouch ? 0.5 : 0) - pitch.current) * 0.15; lean.current.rotation.x = pitch.current
    if (a !== cur.current) { cur.current = a; setAnim(a) }
  })
  return <group ref={g} position={[-18, 0, laneZ(r.lane - 1)]} rotation-y={Math.PI / 2}><group ref={lean}><Character model={p.model} tint={p.tint} anim={anim} speedRef={speed} /></group></group>
}
function Rig({ mode, data, tRef, phaseRef, introRef, active }) {
  const look = useRef(new THREE.Vector3(-18, 0.3, 0)), P = new THREE.Vector3(), L = new THREE.Vector3()
  useFrame(({ camera, clock }, d) => {
    if (!active) return
    const ph = phaseRef.current, t = tRef.current, lead = Math.max(...data.runners.map(r => at(r.frames, t))), lx = -18 + lead / 200 * 36
    const win = data.runners.find(r => r.rank === 1); let p, l
    if (ph === 'intro') { const z = laneZ(introRef.current); p = [-17.1, 0.32, z + 0.1]; l = [-18, 0.3, z] }
    else if (ph === 'marks') { p = [-16.2, 0.45, 3]; l = [-18, 0.25, 0] }
    else if (ph === 'done') { const a = clock.elapsedTime * 0.35, z = laneZ(win.lane - 1); p = [20.4 + Math.cos(a) * 1.4, 0.5, z + Math.sin(a) * 1.4]; l = [20.4, 0.3, z] }
    else if (mode === 'Tracking') { p = [lx - 3.5, 2.2, 4.5]; l = [lx + 2, 0.2, 0] }
    else if (mode === 'Side Follow') { p = [lx, 0.45, 3.2]; l = [lx + 1.2, 0.3, 0] }
    else if (mode === 'Finish') { p = [19.8, 0.55, 2.4]; l = [16, 0.3, 0] }
    else { p = [lx, 14, 3]; l = [lx, 0, 0] }
    camera.position.lerp(P.set(...p), 1 - Math.exp(-d * 4)); look.current.lerp(L.set(...l), 1 - Math.exp(-d * 6)); camera.lookAt(look.current)
  })
  return null
}
const Podium = ({ ranked }) => ranked.slice(0, 3).map((r, i) => <group key={r.lane} position={[23.2, 0, [0, -0.7, 0.7][i]]}><mesh position={[0, [0.18, 0.12, 0.08][i], 0]} castShadow receiveShadow><boxGeometry args={[0.6, [0.36, 0.24, 0.16][i], 0.6]} /><meshStandardMaterial color={['#d4af37', '#c0c0c0', '#b87333'][i]} metalness={0.6} roughness={0.35} /></mesh></group>)
const Trophy = ({ z }) => <group position={[21.6, 0, z]}><mesh position={[0, 0.06, 0]} castShadow><cylinderGeometry args={[0.1, 0.12, 0.12]} /><meshStandardMaterial color="#3a2a10" /></mesh>
  <mesh position={[0, 0.2, 0]} castShadow><cylinderGeometry args={[0.1, 0.04, 0.22, 16]} /><meshStandardMaterial color="#d4af37" metalness={1} roughness={0.2} /></mesh></group>

export default function Race({ players, arena, onBack, onFinish, log }) {
  const names = players.map(p => p.name)
  const [seed, setSeed] = useState(() => Date.now() % 100000), [data, setData] = useState(null), [phase, setPhase] = useState('loading')
  const [mode, setMode] = useState('Tracking'), [intro, setIntro] = useState(0), [hud, setHud] = useState({ t: -3, order: [] })
  const wsRef = useRef(null), serverT = useRef(null), tRef = useRef(-3), phaseRef = useRef('loading'), introRef = useRef(0), saved = useRef(false)
  const go = (p) => { phaseRef.current = p; setPhase(p) }
  useEffect(() => { saved.current = false; setData(null); go('loading'); tRef.current = -3; introRef.current = 0; setIntro(0)
    if (wsRef.current) wsRef.current.close()
    viaWS(seed, names, wsRef, serverT).catch(() => fetch('/api/races/simulate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ seed, names }) }).then(r => { if (!r.ok) throw 0; return r.json() }).then(d => ({ ...d, src: 'Java backend REST (authoritative)' })))
      .then(d => { setData(d); log('Race simulated by ' + d.src + ', seed ' + seed); go('intro') })
      .catch(() => { setData({ ...demo(names, seed), src: 'OFFLINE DEMO — Java backend not reachable' }); log('Backend unreachable — offline demo race used', 'error'); go('intro') }) }, [seed])
  useEffect(() => { if (phase !== 'intro') return; const id = setInterval(() => { if (introRef.current >= players.length - 1) { clearInterval(id); go('marks') } else { introRef.current++; setIntro(introRef.current) } }, 2300); return () => clearInterval(id) }, [phase])
  useEffect(() => { if (phase !== 'marks') return; const id = setTimeout(() => { tRef.current = -3; go('race') }, 2800); return () => clearTimeout(id) }, [phase])
  useEffect(() => { if (!data) return; const maxF = Math.max(...data.runners.map(r => r.finishTime)); let last = performance.now()
    const id = setInterval(() => { const n = performance.now(); if (phaseRef.current === 'race') tRef.current += (n - last) / 1000; last = n; const t = tRef.current
      const order = data.runners.map(r => ({ ...r, d: at(r.frames, t) })).sort((a, b) => (b.d >= 200) - (a.d >= 200) || (b.d >= 200 ? a.finishTime - b.finishTime : b.d - a.d))
      setHud({ t, order })
      if (phaseRef.current === 'race' && t > maxF + 3) { go('done'); if (!saved.current) { saved.current = true
        const w = data.runners.find(r => r.rank === 1), f = data.finance ? { total: +data.finance.collection, winner: +data.finance.winner, software: +data.finance.software } : previewPrize(names.length)
        onFinish({ id: Date.now(), ts: new Date().toISOString(), arena: arena.name, participants: names.length, winner: w.name, time: w.finishTime, margin: data.margin, total: f.total, winnerAmount: f.winner, software: f.software, seed, src: data.src, ranking: data.runners.slice().sort((a, b) => a.rank - b.rank).map(r => ({ name: r.name, time: r.finishTime })) }) } } }, 100)
    return () => clearInterval(id) }, [data])
  const fin = data?.finance ? { total: +data.finance.collection, winner: +data.finance.winner, software: +data.finance.software } : previewPrize(names.length)
  const win = data?.runners.find(r => r.rank === 1), ranked = data ? data.runners.slice().sort((a, b) => a.rank - b.rank) : []
  const orbit = phase === 'race' && mode === 'Wide'
  return <div className="race">
    <div className="bg">{data && <ArenaScene arena={arena} orbit={orbit} cam={arena.cam}>
      {data.runners.map(r => <Runner key={r.lane + '-' + seed} r={r} p={players[r.lane - 1]} tRef={tRef} phaseRef={phaseRef} isWinner={r.rank === 1} />)}
      <Rig mode={mode} data={data} tRef={tRef} phaseRef={phaseRef} introRef={introRef} active={!orbit} />
      {phase === 'done' && <><Podium ranked={ranked} /><Trophy z={laneZ(win.lane - 1)} /><Sparkles count={160} scale={[5, 4, 5]} position={[20.4, 2, laneZ(win.lane - 1)]} size={7} speed={0.6} color="#d4af37" /></>}
    </ArenaScene>}</div>
    <div className="hud">
      {phase === 'loading' && <div className="center"><h2>Simulating race…</h2></div>}
      {phase === 'intro' && <><div className="lower"><small>ATHLETE {intro + 1} / {players.length} · LANE {intro + 1}</small><h1>{players[intro].name}</h1><small>{MODELS[players[intro].model].name} model</small></div><button className="skip" onClick={() => go('marks')}>Skip intro ›</button></>}
      {phase === 'marks' && <div className="center"><h1 className="gold">ON YOUR MARKS</h1></div>}
      {phase === 'race' && <>
        <div className="board"><h3>LIVE · 200 M</h3>{hud.order.map((r, i) => <div key={r.lane} className="row"><b>{i + 1}</b><i style={{ background: TINTS[players[r.lane - 1].tintIdx] }} /><span>{r.name}</span><em>{r.d >= 200 ? r.finishTime.toFixed(3) + 's' : Math.round(r.d) + ' m'}</em></div>)}</div>
        <div className="cams">{MODES.map(m => <button key={m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>{m}</button>)}</div>
        <div className="clock">{Math.max(0, hud.t).toFixed(2)}s<small>{serverT.current != null ? ' ● server ' + serverT.current.toFixed(1) + 's' : ''}</small></div>
        {hud.t < 0 && <div className="big">{hud.t < -2 ? 'READY' : Math.ceil(-hud.t)}</div>}{hud.t >= 0 && hud.t < 0.8 && <div className="big">GO!</div>}
        <div className="track">{hud.order.map(r => <i key={r.lane} style={{ left: Math.min(100, r.d / 2) + '%', background: TINTS[players[r.lane - 1].tintIdx], top: (r.lane - 1) * 7 }} />)}</div></>}
      {phase === 'done' && win && <div className="result"><div className="trophy">🏆</div><small>OFFICIAL WINNER</small><h1 className="gold">{win.name}</h1><p>{win.finishTime.toFixed(3)} s · margin {data.margin.toFixed(3)} s</p>
        <div className="podium">{ranked.slice(0, 3).map(r => <div key={r.lane} className={'p' + r.rank}><b>{r.rank}</b><span>{r.name}</span><em>{r.finishTime.toFixed(3)}s</em></div>)}</div>
        <table><tbody>{ranked.map(r => <tr key={r.lane}><td>{r.rank}</td><td>{r.name}</td><td>{r.finishTime.toFixed(3)}s</td></tr>)}</tbody></table>
        <p>Collection {inr(fin.total)} · Winner {inr(fin.winner)} · Platform {inr(fin.software)}</p><small>Simulated tournament — test mode, no real payouts · {data.src}</small>
        <div><button className="cta" onClick={() => setSeed(Math.floor(Math.random() * 1e5))}>Race Again</button> <button className="cta alt" onClick={onBack}>Back</button></div></div>}
    </div></div>
}
