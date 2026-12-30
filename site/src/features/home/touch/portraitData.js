import { clamp } from './mathx'
import { COLOR_SECONDS } from './settings'

/* The portrait is stored as a packed binary (portrait.bin): per dot x, y (1/16 px), ink radius, colour radius, rgb —
   then, for the paint-fill dots, the index of the dot each one grows from. */
export const PORTRAIT = { N: 73686, Np: 51392, W: 1024, H: 1536 }
export const AX = 492, AY = 478                 // between his eyes — where the single dot sits
export const STRIDE = 16                        // floats per dot in the static GPU buffer

const GOLD = Math.PI * (3 - Math.sqrt(5))

/* Seeded PRNG + value noise: the dot order and colour timing must be identical on every visit. */
function makeRand(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s) }
function noise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy)
  return (hash(ix, iy) * (1 - u) + hash(ix + 1, iy) * u) * (1 - v) + (hash(ix, iy + 1) * (1 - u) + hash(ix + 1, iy + 1) * u) * v
}

/* Slice the packed file into typed arrays (copies, so alignment never matters). */
function unpack(buffer) {
  const { N, Np } = PORTRAIT
  let o = 0
  const take = (Type, n) => { const a = new Type(buffer.slice(o, o + n * Type.BYTES_PER_ELEMENT)); o += a.byteLength; return a }
  return { X: take(Uint16Array, N), Y: take(Uint16Array, N), RM: take(Uint8Array, N), RC: take(Uint8Array, N), COL: take(Uint8Array, N * 3), PAR: take(Uint32Array, N - Np) }
}

/* The single dot is a sunflower (golden-angle spiral) of every dot in the portrait:
   ring by ring it matches the portrait from between the eyes outward, so it opens like a flower. */
function sunflower(px, py) {
  const { Np } = PORTRAIT
  const seedX = new Float32Array(Np), seedY = new Float32Array(Np), seedRank = new Float32Array(Np)
  const dist = new Float32Array(Np), ang = new Float32Array(Np)
  for (let i = 0; i < Np; i++) { dist[i] = Math.hypot(px(i) - AX, py(i) - AY); ang[i] = Math.atan2(py(i) - AY, px(i) - AX) }
  const byDist = Array.from({ length: Np }, (_, i) => i).sort((a, b) => dist[a] - dist[b])
  for (let c = 0; c < Np; c += 420) {
    const dots = byDist.slice(c, c + 420).sort((a, b) => ang[a] - ang[b])
    const spots = dots.map((_, k) => { const j = c + k, a = Math.atan2(Math.sin(j * GOLD), Math.cos(j * GOLD)); return [a, Math.pow((j + 0.5) / Np, 0.72)] }).sort((a, b) => a[0] - b[0])
    dots.forEach((d, k) => { seedX[d] = Math.cos(spots[k][0]) * spots[k][1]; seedY[d] = Math.sin(spots[k][0]) * spots[k][1] })
  }
  byDist.forEach((d, k) => { seedRank[d] = k / Np })
  return { seedX, seedY, seedRank }
}

/* Packed file → everything the GPU and the cursor physics need. */
export function decodePortrait(buffer) {
  const { N, Np, H } = PORTRAIT
  const { X, Y, RM, RC, COL, PAR } = unpack(buffer)
  const rand = makeRand(1234567)
  const px = (i) => X[i] / 16 - 256, py = (i) => Y[i] / 16 - 256
  const { seedX, seedY, seedRank } = sunflower(px, py)

  const order = Array.from({ length: N }, (_, i) => i)
  for (let i = N - 1; i > 0; i--) { const j = (rand() * (i + 1)) | 0; [order[i], order[j]] = [order[j], order[i]] }

  const stat = new Float32Array(N * STRIDE), hx = new Float32Array(N), hy = new Float32Array(N), klass = new Uint8Array(N)
  for (let k = 0; k < N; k++) {
    const i = order[k], x = px(i), y = py(i), fill = i >= Np, par = fill ? PAR[i - Np] : i
    const r = rand()
    // colour rises from the bottom up, with a little cloud of noise so the edge is never a line
    let u = (H + 190 - y + (noise(x / 90, y / 90) - 0.5) * 170 + (noise(x / 24, y / 24) - 0.5) * 50) / (H + 190)
    u = clamp(u, 0, 1)
    const tc = COLOR_SECONDS * (0.35 * u + 0.65 * Math.acos(1 - 2 * u) / Math.PI) + rand() * 0.35
    stat.set([x, y, px(par), py(par), fill ? 0 : RM[i] / 40, RC[i] / 40, COL[i * 3] / 255, COL[i * 3 + 1] / 255, COL[i * 3 + 2] / 255, seedX[par], seedY[par], seedRank[par], tc, r, fill ? 1 : 0, 0], k * STRIDE)
    hx[k] = x; hy[k] = y; klass[k] = (rand() * 16) | 0
  }
  return { N, stat, hx, hy, klass }
}
