import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ArenaScene from './ArenaScene.jsx'
import { Squad, MODELS, TINTS } from './Character.jsx'
import Race from './Race.jsx'
import { ARENAS, NAMES, MIN_PLAYERS, MAX_PLAYERS, ENTRY_FEE, previewPrize, inr } from './arenas.js'

const hasGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false } })()
const shuffle = (a) => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1])
const makeRoster = (names) => { const t = shuffle([0, 1, 2, 3, 4, 5, 6, 7]); return Array.from({ length: MAX_PLAYERS }, (_, i) => ({ name: names?.[i] ?? NAMES[i], model: Math.floor(Math.random() * MODELS.length), tintIdx: t[i], tint: TINTS[t[i]] })) }
const STEPS = [['setup', 'Athletes'], ['arena', 'Arena'], ['summary', 'Prize Pool'], ['race', 'Race']]
const load = () => { try { return JSON.parse(localStorage.getItem('vc_history') || '[]') } catch { return [] } }

export default function App() {
  const [screen, setScreen] = useState('landing'), [count, setCount] = useState(6), [roster, setRoster] = useState(() => makeRoster())
  const [sel, setSel] = useState(0), [arenaId, setArenaId] = useState(null), [prev, setPrev] = useState('olympic')
  const [history, setHistory] = useState(load), [logs, setLogs] = useState([]), [admin, setAdmin] = useState(false), [pin, setPin] = useState(''), [mode, setMode] = useState(''), [server, setServer] = useState([])
  const players = roster.slice(0, count), arena = ARENAS.find(a => a.id === arenaId), prevArena = ARENAS.find(a => a.id === prev), prize = previewPrize(count)
  const log = (m, level = 'info') => setLogs(l => [{ ts: new Date().toLocaleTimeString(), level, m }, ...l].slice(0, 100))
  const finish = (rec) => { setHistory(h => { const n = [rec, ...h]; localStorage.setItem('vc_history', JSON.stringify(n)); return n }); log('Race finished — winner ' + rec.winner)
    fetch('/api/tournaments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(rec) }).catch(() => log('Could not sync tournament to backend', 'error')) }
  const signIn = async () => { try { const r = await fetch('/api/tournaments', { headers: { Authorization: 'Basic ' + btoa('admin:' + pin) } })
    if (r.ok) { setServer(await r.json()); setMode('backend'); setAdmin(true); log('Admin signed in (backend role ADMIN)') } else log('Admin login rejected by backend', 'error')
  } catch { if (pin === 'admin') { setMode('demo'); setAdmin(true); log('Admin signed in (OFFLINE demo, backend unreachable)') } else log('Failed admin login (offline demo)', 'error') } }
  const go = (s) => { setScreen(s); log('Screen → ' + s) }
  const total = history.reduce((s, h) => s + h.total, 0)
  if (!hasGL) return <div className="center nogl"><h1>VELOCITY CHAMPIONSHIP</h1><p>WebGL is not available in this browser, so the 3D game can't run. Please enable hardware acceleration or try another browser.</p></div>
  const bgArena = screen === 'arena' ? prevArena : (arena || ARENAS[0])
  return <div className="app">
    {screen !== 'race' && <div className="bg"><ArenaScene arena={bgArena} spin={screen === 'landing'} cam={screen === 'arena' ? [-9, 4, 12] : [-15, 1, 4.5]} target={screen === 'arena' ? [0, 1, 0] : [-18, 0.4, 0]}>
      {['landing', 'setup', 'summary'].includes(screen) && <Squad list={screen === 'landing' ? roster.slice(0, 5) : players} selected={screen === 'setup' ? sel : -1} />}</ArenaScene></div>}
    {screen !== 'race' && <header><b className="logo" onClick={() => setScreen('landing')}>VELOCITY<span>CHAMPIONSHIP</span></b>
      <div className="steps">{STEPS.slice(0, 3).map(([k, l], i) => <button key={k} className={screen === k ? 'on' : ''} onClick={() => go(k)}><i>{i + 1}</i>{l}</button>)}</div>
      <nav><button onClick={() => go('history')}>History</button><button onClick={() => go('admin')}>Admin</button></nav></header>}
    <AnimatePresence mode="wait"><motion.main key={screen} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
      {screen === 'landing' && <div className="hero"><small className="eyebrow">200 M · INTERNATIONAL SPRINT SERIES</small><h1>Eight lanes.<br /><span>One champion.</span></h1><p>Build your field, choose your arena, watch the sprint decide it — scored by a Java server-side engine.</p><button className="cta" onClick={() => go('setup')}>Start Tournament</button></div>}
      {screen === 'setup' && <aside className="panel left"><h2>Athletes</h2><label>Participants <b>{count}</b></label>
        <input type="range" min={MIN_PLAYERS} max={MAX_PLAYERS} value={count} onChange={e => { setCount(+e.target.value); setSel(s => Math.min(s, +e.target.value - 1)) }} />
        <div className="list">{players.map((p, i) => <div key={i} className={'item ' + (sel === i ? 'on' : '')} onClick={() => setSel(i)}><i style={{ background: p.tint }} /><small>L{i + 1}</small>
          <input value={p.name} maxLength={20} onClick={e => e.stopPropagation()} onChange={e => setRoster(roster.map((x, j) => j === i ? { ...x, name: e.target.value } : x))} /><em>{MODELS[p.model].name}</em></div>)}</div>
        <button className="cta alt" onClick={() => { setRoster(makeRoster(roster.map(r => r.name))); log('Athlete models shuffled') }}>🎲 Shuffle characters</button>
        <button className="cta" onClick={() => go('arena')}>Choose Arena →</button><small>Characters are TEMPORARY sourced models (Soldier, Xbot, Robot) with colour variants.</small></aside>}
      {screen === 'arena' && <><div className="titlebar"><h1>CHOOSE YOUR ARENA</h1><small>Same 200 m distance and rules everywhere — no lane advantage.</small></div>
        <aside className="panel right"><div className="icon">{prevArena.icon}</div><h2>{prevArena.name}</h2><p>{prevArena.tag}</p>
          <dl><dt>Capacity</dt><dd>{prevArena.cap}</dd><dt>Conditions</dt><dd>{prevArena.climate}</dd><dt>Surface</dt><dd>{prevArena.surface}</dd></dl><small>Drag to rotate · scroll to zoom</small>
          <button className="cta" onClick={() => { setArenaId(prev); log('Arena confirmed: ' + prevArena.name); go('summary') }}>Confirm Arena</button></aside>
        <div className="carousel">{ARENAS.map(a => <div key={a.id} className={'acard ' + (prev === a.id ? 'on' : '')} onClick={() => setPrev(a.id)} style={{ '--c1': a.c1, '--c2': a.c2 }}><div className="art"><span>{a.icon}</span></div><b>{a.name}</b><small>{a.tag}</small>{arenaId === a.id && <em>✓ SELECTED</em>}</div>)}</div></>}
      {screen === 'summary' && <aside className="panel left"><h2>Prize Pool</h2><p>{arena ? arena.name : 'No arena selected'} · {count} athletes</p>
        <div className="stats"><div><small>Entry</small><b>{inr(ENTRY_FEE)}</b></div><div><small>Collection</small><b>{inr(prize.total)}</b></div><div className="gold"><small>Winner 80%</small><b>{inr(prize.winner)}</b></div><div><small>Platform 20%</small><b>{inr(prize.software)}</b></div></div>
        <p className="notice">Simulated prototype — test mode only. No real-money payments, wallets or payouts. Figures shown are a preview; the Java backend calculates the official amounts with BigDecimal. Real-money use needs legal review and compliance approval.</p>
        <button className="cta" disabled={!arena} onClick={() => go('race')}>{arena ? 'Start Race' : 'Select an arena first'}</button></aside>}
      {screen === 'race' && arena && <Race players={players} arena={arena} onBack={() => go('summary')} onFinish={finish} log={log} />}
      {screen === 'history' && <div className="page"><h1>Tournament History</h1>{history.length === 0 ? <p>No tournaments yet.</p> : <table><thead><tr><th>Date</th><th>Arena</th><th>Players</th><th>Winner</th><th>Time</th><th>Collection</th><th>Winner prize</th></tr></thead><tbody>{history.map(h => <tr key={h.id}><td>{new Date(h.ts).toLocaleString()}</td><td>{h.arena}</td><td>{h.participants}</td><td>{h.winner}</td><td>{h.time.toFixed(3)}s</td><td>{inr(h.total)}</td><td>{inr(h.winnerAmount)}</td></tr>)}</tbody></table>}</div>}
      {screen === 'admin' && <div className="page"><h1>Admin Dashboard</h1>{!admin ? <div className="panel inline"><p>Admin sign-in: uses backend role ADMIN (password = velocity.admin.password). If the backend is offline, demo PIN <code>admin</code> works.</p><input type="password" value={pin} onChange={e => setPin(e.target.value)} /><button className="cta" onClick={signIn}>Sign in</button></div> :
        <><div className="stats"><div><small>Tournaments</small><b>{history.length}</b></div><div><small>Total collection (sim)</small><b>{inr(total)}</b></div><div><small>Errors logged</small><b>{logs.filter(l => l.level === 'error').length}</b></div><div><small>Mode</small><b>TEST · {mode}</b></div></div>
          <h3>Tournaments</h3><table><tbody>{history.map(h => <tr key={h.id}><td>#{String(h.id).slice(-5)}</td><td>{h.arena}</td><td>{h.participants} players</td><td>{h.winner}</td><td>seed {h.seed}</td><td>{h.src}</td></tr>)}</tbody></table>
          {mode === 'backend' && <><h3>Backend database ({server.length})</h3><table><tbody>{server.map(h => <tr key={h.id}><td>#{h.id}</td><td>{h.arena}</td><td>{h.participants} players</td><td>{h.winner}</td><td>₹{h.total}</td></tr>)}</tbody></table></>}<h3>Race & system log</h3><div className="logs">{logs.map((l, i) => <div key={i} className={l.level}>[{l.ts}] {l.m}</div>)}</div></>}</div>}
    </motion.main></AnimatePresence></div>
}
