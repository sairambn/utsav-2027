// Geometry and drawing for the hero walk.
//
// One pinhole camera drives everything: an object `d` units ahead is drawn at
// scale s = 1 / d, so its offset from the vanishing point and its size both grow
// by the same factor as the camera approaches.

export const GATES = 6
export const GATE_Z = Array.from({ length: GATES }, (_, i) => 2.1 + i * 1.15)
export const WALL_Z = 10
export const CAM_END = WALL_Z - 1 / 0.72

const WALK_FROM = 0.05
const WALK_TO = 0.88

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))

export const camAt = (p) => clamp((p - WALK_FROM) / (WALK_TO - WALK_FROM)) * CAM_END

/** Scroll progress at which gate `i` is a comfortable distance ahead. */
export const progressForGate = (i) => WALK_FROM + ((GATE_Z[i] - 1.25) / CAM_END) * (WALK_TO - WALK_FROM)

/** The gate currently being approached, or -1 when the walk is over. */
export const gateAhead = (cam) => GATE_Z.findIndex((z) => z - cam > 0.35)

export function measure(width, height) {
  const w = Math.max(0, width || 0)
  const h = Math.max(0, height || 0)
  if (w <= 0 || h <= 0) {
    return { width: 0, height: 0, archW: 0, archH: 0, cx: 0, horizon: 0, floor: 0, wallW: 0 }
  }
  const portrait = w < h
  const archH = Math.min(h * 0.94, (w * 0.98 * 588) / 438)
  const archW = (archH * 438) / 588
  const horizon = h * (portrait ? 0.44 : 0.5)
  const floor = archH * 0.47
  const endScale = 1 / (WALL_Z - CAM_END)
  const panel = h < 700 ? 250 : 285
  const wallFit = Math.max(0, (horizon + floor * endScale - panel) / (endScale * (452 / 795)))
  return {
    width: w,
    height: h,
    archW,
    archH,
    cx: w / 2,
    horizon,
    floor,
    wallW: Math.max(0, Math.min(archW * 1.7, w * 1.12, wallFit)),
  }
}

/** Perspective-correct Kanchipuram red-and-zari carpet with batched marigold borders. */
export function drawFloor(ctx, m, cam, shiftX) {
  const { width, height, horizon, floor, archW } = m
  if (width <= 0 || height <= 0) return
  ctx.clearRect(0, 0, width, height)

  const NEAR = 0.32
  const FAR = WALL_Z - cam
  if (FAR <= NEAR) return
  const half = archW * 0.31
  const x = (worldX, d) => m.cx + (worldX + shiftX) / d
  const y = (d) => horizon + floor / d

  const quad = (l, r, d0, d1, fill) => {
    ctx.beginPath()
    ctx.moveTo(x(l, d0), y(d0))
    ctx.lineTo(x(r, d0), y(d0))
    ctx.lineTo(x(r, d1), y(d1))
    ctx.lineTo(x(l, d1), y(d1))
    ctx.closePath()
    ctx.fillStyle = fill
    ctx.fill()
  }

  quad(-half * 1.18, half * 1.18, NEAR, FAR, '#c99a52')
  quad(-half, half, NEAR, FAR, '#8d1a2c')
  quad(-half * 0.86, -half * 0.8, NEAR, FAR, '#eab54a')
  quad(half * 0.8, half * 0.86, NEAR, FAR, '#eab54a')

  const STEP = 0.5
  for (let z = Math.floor(WALL_Z / STEP) * STEP; z > cam + NEAR; z -= STEP) {
    const d = z - cam
    const reach = 0.17
    if (d - reach < NEAR || d + reach > FAR) continue
    for (const [size, colour] of [[0.56, '#eab54a'], [0.42, '#8d1a2c'], [0.24, '#d8913c'], [0.1, '#5d0b1c']]) {
      ctx.beginPath()
      ctx.moveTo(x(0, d - reach * size * 1.7), y(d - reach * size * 1.7))
      ctx.lineTo(x(half * size, d), y(d))
      ctx.lineTo(x(0, d + reach * size * 1.7), y(d + reach * size * 1.7))
      ctx.lineTo(x(-half * size, d), y(d))
      ctx.closePath()
      ctx.fillStyle = colour
      ctx.fill()
    }
  }

  // Batched marigolds (2 fill calls instead of ~100+) for smooth 60fps mobile scrolling.
  const GAP = 0.14
  const orange = []
  const yellow = []
  for (let z = Math.floor(WALL_Z / GAP) * GAP; z > cam + NEAR; z -= GAP) {
    const d = z - cam
    const r = (archW * 0.018) / d
    const bucket = Math.round(z / GAP) % 2 ? orange : yellow
    const cy = y(d) - r * 0.4
    bucket.push([x(-half * 1.09, d), cy, r])
    bucket.push([x(half * 1.09, d), cy, r])
  }

  for (const [pts, colour] of [[orange, '#f29a1f'], [yellow, '#ffc53a']]) {
    if (!pts.length) continue
    ctx.beginPath()
    for (const [px, py, r] of pts) {
      ctx.moveTo(px + r, py)
      ctx.arc(px, py, r, 0, Math.PI * 2)
    }
    ctx.fillStyle = colour
    ctx.fill()
  }

  // Single trapezoidal distance haze over the carpet (no slow source-atop pass).
  const haze = ctx.createLinearGradient(0, y(FAR), 0, y(NEAR))
  haze.addColorStop(0, 'rgba(74, 13, 34, 0.85)')
  haze.addColorStop(0.55, 'rgba(74, 13, 34, 0.18)')
  haze.addColorStop(1, 'rgba(74, 13, 34, 0)')
  quad(-half * 1.2, half * 1.2, NEAR, FAR, haze)
}
