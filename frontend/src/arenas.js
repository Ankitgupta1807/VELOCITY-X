export const ENTRY_FEE = 3000, MIN_PLAYERS = 2, MAX_PLAYERS = 8
export const ARENAS = [
  { id: 'olympic', kind: 'stadium', icon: '🏟️', name: 'International Olympic Stadium', tag: 'Floodlit bowl · LED boards · packed crowd', cap: '60,000', climate: 'Dusk, 22°C', surface: 'Mondo track', sky: '#0a1830', ground: '#2c7a3a', sun: '#ffd9a0', sunPos: [-100, 8, 60], track: '#b5412a', cam: [-6, 3, 9], c1: '#1a2c5c', c2: '#2c7a3a' },
  { id: 'beach', kind: 'beach', icon: '🏖️', name: 'Beach Arena', tag: 'Coastline · palms · temporary track', cap: '8,000', climate: 'Sunny, 31°C', surface: 'Modular track on sand', sky: '#7cc4ee', ground: '#e0cb98', sun: '#fff6e0', sunPos: [100, 45, 60], track: '#c4553a', cam: [-8, 3, 9], c1: '#5bb5ea', c2: '#e0cb98' },
  { id: 'neon', kind: 'neon', icon: '🌆', name: 'Futuristic Neon Arena', tag: 'Neon rings · digital boards · night', cap: '25,000', climate: 'Night, 18°C', surface: 'Polymer lanes', sky: '#05020f', ground: '#0a0a18', sun: '#7aa8ff', track: '#1a2b6b', cam: [-6, 2.5, 9], c1: '#3b0f7a', c2: '#00bcd4' },
  { id: 'mountain', kind: 'mountain', icon: '🏔️', name: 'Mountain Arena', tag: 'Alpine peaks · pine forest · crisp air', cap: '5,000', climate: 'Clear, 12°C', surface: 'Mondo track', sky: '#9fc5e8', ground: '#3f7a3a', sun: '#ffffff', sunPos: [60, 35, -40], track: '#a8452e', cam: [-8, 3, 9], c1: '#8fb4d8', c2: '#3f7a3a' },
  { id: 'indoor', kind: 'indoor', icon: '🏛️', name: 'Indoor Championship Arena', tag: 'Timber roof · tiered seating · hall lights', cap: '12,000', climate: 'Indoor, 20°C', surface: 'Banked indoor track', sky: '#14161c', ground: '#7a5636', sun: '#ffe9c4', track: '#9e3b2b', cam: [-6, 2.5, 9], c1: '#3a2a1c', c2: '#7a5636' },
  { id: 'desert', kind: 'desert', icon: '🏜️', name: 'Desert Arena', tag: 'Dunes · golden hour · heat haze', cap: '6,000', climate: 'Golden hour, 36°C', surface: 'Modular track on sand', sky: '#f0b878', ground: '#d9a45b', sun: '#ffc27a', sunPos: [100, 6, -50], track: '#a63f2a', cam: [-8, 3, 9], c1: '#f0a050', c2: '#d9a45b' },
]
export const NAMES = ['Arjun Rao', 'Marcus Cole', 'Kenji Sato', 'Luca Romano', 'Omar Haddad', 'Dmitri Volkov', 'Tariq Bell', 'Rohan Mehta']
export const laneZ = (i) => -1.75 + i * 0.5
// Client-side PREVIEW only. Authoritative money maths lives in the Java backend (BigDecimal).
export const previewPrize = (n) => { const total = n * ENTRY_FEE; return { total, winner: total * 0.8, software: total * 0.2 } }
export const inr = (v) => '₹' + Number(v).toLocaleString('en-IN')
