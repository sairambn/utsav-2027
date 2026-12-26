import { useEffect, useRef } from 'react'
import RegisterLink from './RegisterLink.jsx'
import title from '../assets/title-cut.webp'
import garland from '../assets/scene/garland.webp'
import curtainL from '../assets/scene/curtain-left.webp'
import curtainR from '../assets/scene/curtain-right.webp'
import pillar from '../assets/scene/pillar.webp'
import arch from '../assets/scene/arch.webp'
import wall from '../assets/scene/wall.webp'
import lamp from '../assets/scene/lamp.webp'
import hanging from '../assets/scene/hanging-lamp.webp'
import petal0 from '../assets/scene/petal0.webp'
import petal1 from '../assets/scene/petal1.webp'
import petal2 from '../assets/scene/petal2.webp'
import petal3 from '../assets/scene/petal3.webp'
import petal4 from '../assets/scene/petal4.webp'
import petal5 from '../assets/scene/petal5.webp'

const PETAL_SRCS = [petal0, petal1, petal2, petal3, petal4, petal5]
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))

function createPetals(count) {
  const r = (i, k) => (i * 0.618034 * k + k * 0.137) % 1
  return Array.from({ length: count }, (_, i) => ({
    x: r(i, 1) * 2 - 1,
    y: r(i, 3),
    z: 0.4 + r(i, 7) * 2.6,
    spin: r(i, 11) * Math.PI * 2,
    turn: (r(i, 13) - 0.5) * 2.1,
    fall: 0.032 + r(i, 17) * 0.048,
    sway: 14 + r(i, 19) * 26,
    sprite: i % PETAL_SRCS.length,
  }))
}

function drawCarpet(ctx, w, h, p, shiftX) {
  ctx.clearRect(0, 0, w, h)
  const cx = w / 2
  const horizon = h * (w < h ? 0.44 : 0.49)
  const floorH = Math.min(h * 0.52, w * 0.45)
  const cam = p * 3.4
  const NEAR = 0.3
  const FAR = 6.5 - cam
  if (FAR <= NEAR) return
  const half = Math.min(w * 0.25, h * 0.26)

  const x = (wx, d) => cx + (wx + shiftX * 1.4) / d
  const y = (d) => horizon + floorH / d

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

  quad(-half * 1.2, half * 1.2, NEAR, FAR, '#b88840')
  quad(-half, half, NEAR, FAR, '#7f1428')
  quad(-half * 0.87, -half * 0.81, NEAR, FAR, '#eab54a')
  quad(half * 0.81, half * 0.87, NEAR, FAR, '#eab54a')

  const STEP = 0.48
  for (let z = Math.floor(6.5 / STEP) * STEP; z > cam + NEAR; z -= STEP) {
    const d = z - cam
    const reach = 0.16
    if (d - reach < NEAR || d + reach > FAR) continue
    for (const [size, col] of [[0.56, '#eab54a'], [0.41, '#7f1428'], [0.23, '#d48b35'], [0.09, '#4c0716']]) {
      ctx.beginPath()
      ctx.moveTo(x(0, d - reach * size * 1.65), y(d - reach * size * 1.65))
      ctx.lineTo(x(half * size, d), y(d))
      ctx.lineTo(x(0, d + reach * size * 1.65), y(d + reach * size * 1.65))
      ctx.lineTo(x(-half * size, d), y(d))
      ctx.closePath()
      ctx.fillStyle = col
      ctx.fill()
    }
  }

  // Batched marigold edge garlands
  const GAP = 0.15
  const orange = []
  const yellow = []
  for (let z = Math.floor(6.5 / GAP) * GAP; z > cam + NEAR; z -= GAP) {
    const d = z - cam
    const r = (half * 0.062) / d
    const bucket = Math.round(z / GAP) % 2 ? orange : yellow
    const cy = y(d) - r * 0.35
    bucket.push([x(-half * 1.1, d), cy, r])
    bucket.push([x(half * 1.1, d), cy, r])
  }
  for (const [pts, col] of [[orange, '#f29a1f'], [yellow, '#ffc943']]) {
    if (!pts.length) continue
    ctx.beginPath()
    for (const [px, py, r] of pts) {
      ctx.moveTo(px + r, py)
      ctx.arc(px, py, r, 0, Math.PI * 2)
    }
    ctx.fillStyle = col
    ctx.fill()
  }

  // Soft atmospheric distance haze
  const haze = ctx.createLinearGradient(0, y(FAR), 0, y(NEAR))
  haze.addColorStop(0, 'rgba(34, 4, 14, 0.92)')
  haze.addColorStop(0.5, 'rgba(34, 4, 14, 0.25)')
  haze.addColorStop(1, 'rgba(34, 4, 14, 0)')
  quad(-half * 1.24, half * 1.24, NEAR, FAR, haze)
}

export default function StageHero({ onExplore }) {
  const rootRef = useRef(null)
  const floorRef = useRef(null)
  const petalRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root || !window.matchMedia) return undefined
    const stage = root.firstElementChild
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')

    const floorCtx = floorRef.current?.getContext('2d')
    const petalCtx = petalRef.current?.getContext('2d')
    const sprites = PETAL_SRCS.map((src) => {
      const im = new Image()
      im.src = src
      return im
    })

    let w = stage.clientWidth
    let h = stage.clientHeight
    let petals = createPetals(w < 700 ? 28 : 48)
    let targetP = 0
    let p = 0
    let targetPx = 0
    let px = 0
    let frame = 0
    let visible = true
    let start = performance.now()

    const resize = () => {
      w = stage.clientWidth
      h = stage.clientHeight
      if (w <= 0 || h <= 0) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      for (const cvs of [floorRef.current, petalRef.current]) {
        if (!cvs) continue
        cvs.width = Math.round(w * dpr)
        cvs.height = Math.round(h * dpr)
        cvs.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0)
      }
      petals = createPetals(w < 700 ? 28 : 48)
      if (floorCtx) drawCarpet(floorCtx, w, h, p, px)
    }

    const readScroll = () => {
      if (reduced.matches) { targetP = 0; return }
      const rect = root.getBoundingClientRect()
      const track = Math.max(1, root.offsetHeight - stage.offsetHeight)
      targetP = clamp(-rect.top / track)
    }

    const drawPetals = (t) => {
      if (!petalCtx || w <= 0 || h <= 0) return
      petalCtx.clearRect(0, 0, w, h)
      const cx = w / 2
      const horizon = h * 0.45
      for (const pt of petals) {
        const img = sprites[pt.sprite]
        if (!img.complete || !img.naturalWidth) continue
        const d = 0.35 + ((((pt.z - p * 2.2) % 2.6) + 2.6) % 2.6)
        const s = 1 / d
        const fallen = (pt.y + t * pt.fall) % 1
        const x = cx + (pt.x * w * 0.62 + Math.sin(t * 0.8 + pt.spin) * pt.sway + px * 1.3) * s
        const y = horizon + (fallen - 0.5) * h * 1.35 * s
        const size = Math.min(44, (w < 700 ? 18 : 24) * s)
        if (x < -size || x > w + size || y < -size || y > h + size) continue
        const alpha = clamp((d - 0.35) * 2.4) * clamp((2.95 - d) * 1.1) * 0.92
        petalCtx.save()
        petalCtx.globalAlpha = alpha
        petalCtx.translate(x, y)
        petalCtx.rotate(pt.spin + t * pt.turn)
        petalCtx.scale(1, 0.38 + 0.62 * Math.abs(Math.cos(t * pt.turn + pt.spin)))
        petalCtx.drawImage(img, -size / 2, -size / 2, size, (size * img.naturalHeight) / img.naturalWidth)
        petalCtx.restore()
      }
    }

    const tick = (now) => {
      frame = 0
      if (!visible) return
      const t = (now - start) / 1000
      p += (targetP - p) * 0.14
      px += (targetPx - px) * 0.08
      root.style.setProperty('--p', p.toFixed(4))
      root.style.setProperty('--px', (px / 24).toFixed(3))
      if (floorCtx) drawCarpet(floorCtx, w, h, p, px)
      if (!reduced.matches) drawPetals(t)
      frame = requestAnimationFrame(tick)
    }

    const onScroll = () => readScroll()
    const onPointer = (e) => {
      if (!fine.matches) return
      targetPx = (0.5 - e.clientX / Math.max(1, window.innerWidth)) * 44
    }
    const onLeave = () => { targetPx = 0 }

    const io = typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        if (visible && !frame) frame = requestAnimationFrame(tick)
      }, { threshold: 0.02 })
      : null

    resize()
    readScroll()
    p = targetP
    io?.observe(root)
    frame = requestAnimationFrame(tick)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', onPointer, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      io?.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointer)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <section className="stage-hero" ref={rootRef} aria-label="UTSAV 2K27 opening stage">
      <div className="stage-sticky">
        <canvas className="stage-floor" ref={floorRef} aria-hidden="true" />

        <img className="stage-wall" src={wall} alt="" aria-hidden="true" decoding="async" />
        <img className="stage-arch" src={arch} alt="" aria-hidden="true" decoding="async" />
        <img className="stage-lamp left" src={lamp} alt="" aria-hidden="true" decoding="async" />
        <img className="stage-lamp right" src={lamp} alt="" aria-hidden="true" decoding="async" />
        <img className="stage-hang left" src={hanging} alt="" aria-hidden="true" decoding="async" />
        <img className="stage-hang right" src={hanging} alt="" aria-hidden="true" decoding="async" />

        <div className="stage-vignette" aria-hidden="true" />

        <img className="stage-pillar left" src={pillar} alt="" aria-hidden="true" decoding="async" />
        <img className="stage-pillar right" src={pillar} alt="" aria-hidden="true" decoding="async" />
        <img className="stage-curtain left" src={curtainR} alt="" aria-hidden="true" decoding="async" />
        <img className="stage-curtain right" src={curtainL} alt="" aria-hidden="true" decoding="async" />
        <img className="stage-toran" src={garland} alt="" aria-hidden="true" width="731" height="436" decoding="async" />

        <canvas className="stage-petals" ref={petalRef} aria-hidden="true" />

        <div className="stage-center">
          <h1>
            <img src={title} alt="UTSAV 2K27" width="845" height="327" fetchPriority="high" />
          </h1>
          <div className="stage-actions">
            <RegisterLink className="btn btn-gold">Register</RegisterLink>
            <button type="button" className="btn btn-ghost" onClick={onExplore}>
              View Poster
            </button>
          </div>
          <span className="scroll-cue" aria-hidden="true">↓</span>
        </div>
      </div>
    </section>
  )
}
