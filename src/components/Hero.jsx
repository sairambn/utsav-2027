import { useEffect, useRef, useState } from 'react'
import RegisterLink from './RegisterLink.jsx'
import Countdown from './Countdown.jsx'
import { ENTRY_LABEL } from './CategoryCard.jsx'
import { CATEGORIES, EVENT, categoryFeeSummary } from '../data/event.js'
import { PROPS } from '../data/props.js'
import {
  GATES, GATE_Z, WALL_Z, camAt, clamp, createPetals, drawFloor, drawPetals, gateAhead, measure, progressForGate,
} from '../hero/scene.js'
import title from '../assets/title-cut.webp'
import garland from '../assets/scene/garland.webp'
import pillar from '../assets/scene/pillar.webp'
import wall from '../assets/scene/wall.webp'
import pavilion from '../assets/scene/pavilion.webp'
import arch from '../assets/scene/arch.webp'
import lamp from '../assets/scene/lamp.webp'
import hanging from '../assets/scene/hanging-lamp.webp'
import curtainL from '../assets/scene/curtain-left.webp'
import curtainR from '../assets/scene/curtain-right.webp'
import petal0 from '../assets/scene/petal0.webp'
import petal1 from '../assets/scene/petal1.webp'
import petal2 from '../assets/scene/petal2.webp'
import petal3 from '../assets/scene/petal3.webp'
import petal4 from '../assets/scene/petal4.webp'
import petal5 from '../assets/scene/petal5.webp'

const RES = 1.6
const PETAL_SRCS = [petal0, petal1, petal2, petal3, petal4, petal5]

const WORLD = [
  { key: 'wall', kind: 'wall', z: WALL_Z, src: wall, w: 795, h: 452 },
  { key: 'pav-l', kind: 'pavilion', z: WALL_Z - 0.35, side: -1, src: pavilion, w: 400, h: 460 },
  { key: 'pav-r', kind: 'pavilion', z: WALL_Z - 0.35, side: 1, src: pavilion, w: 400, h: 460 },
  ...GATE_Z.flatMap((z, i) => [
    { key: `hang-l${i}`, kind: 'hang', z: z + 0.3, side: -1, src: hanging, w: 120, h: 260 },
    { key: `hang-r${i}`, kind: 'hang', z: z + 0.85, side: 1, src: hanging, w: 120, h: 260 },
    { key: `lamp-l${i}`, kind: 'lamp', z: z + 0.55, side: -1, src: lamp, w: 100, h: 220 },
    { key: `lamp-r${i}`, kind: 'lamp', z: z + 0.55, side: 1, src: lamp, w: 100, h: 220 },
    { key: `gate${i}`, kind: 'arch', z, gate: i, src: arch, w: 438, h: 588 },
    { key: `prop${i}`, kind: 'prop', z: z - 0.01, gate: i, src: PROPS[CATEGORIES[i].id], w: 300, h: 360 },
  ]),
].sort((a, b) => b.z - a.z)

/** Scroll-driven perspective walk through six gates with seamless flower curtains & 3D petals. */
export default function Hero() {
  const rootRef = useRef(null)
  const floorRef = useRef(null)
  const petalRef = useRef(null)
  const itemRefs = useRef([])
  const [gate, setGate] = useState(0)

  useEffect(() => {
    const root = rootRef.current
    if (!root || !window.matchMedia) return undefined
    const stage = root.firstElementChild
    const still = window.matchMedia('(prefers-reduced-motion: reduce), (max-height: 480px) and (orientation: landscape)')
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    const floorCtx = floorRef.current?.getContext('2d')
    const petalCtx = petalRef.current?.getContext('2d')
    const sprites = PETAL_SRCS.map((src) => {
      const im = new Image()
      im.src = src
      return im
    })

    let m = measure(stage.clientWidth, stage.clientHeight)
    let petals = createPetals(m.width < 700 ? 26 : 44)
    let p = 0
    let target = 0
    let pointer = 0
    let shift = 0
    let frame = 0
    let visible = true
    let shownGate = 0
    let shownAct = 'title'
    const start = performance.now()

    const syncTop = () => {
      const header = document.querySelector('.header')
      const top = header ? Math.round(header.getBoundingClientRect().height) : 66
      root.style.setProperty('--top', `${top}px`)
      document.documentElement.style.setProperty('--header-h', `${top}px`)
    }

    const readScroll = () => {
      if (still.matches) { target = 0; return }
      const rect = root.getBoundingClientRect()
      const offset = parseFloat(getComputedStyle(stage).top) || 0
      const track = root.offsetHeight - stage.offsetHeight
      target = track > 0 ? clamp((offset - rect.top) / track) : 0
    }

    const resize = () => {
      syncTop()
      const w = stage.clientWidth
      const h = stage.clientHeight
      if (w <= 0 || h <= 0) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      m = measure(w, h)
      petals = createPetals(w < 700 ? 26 : 44)
      for (const cvs of [floorRef.current, petalRef.current]) {
        if (!cvs) continue
        cvs.width = Math.round(w * dpr)
        cvs.height = Math.round(h * dpr)
        cvs.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0)
      }
      for (let i = 0; i < WORLD.length; i++) {
        const el = itemRefs.current[i]
        if (!el) continue
        const { kind } = WORLD[i]
        const width = kind === 'wall' ? m.wallW
          : kind === 'pavilion' ? m.archW * 0.72
            : kind === 'arch' ? m.archW
              : kind === 'prop' ? m.archW * 0.5
                : kind === 'lamp' ? m.archW * 0.16
                  : m.archW * 0.14
        el.style.width = `${Math.max(0, width * RES)}px`
      }
      readScroll()
    }

    const place = (el, x, y, scale, opacity, anchorX = 0.5, anchorY = 1) => {
      if (opacity <= 0.01 || scale <= 0) { el.style.visibility = 'hidden'; return }
      el.style.visibility = 'visible'
      el.style.opacity = opacity.toFixed(3)
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${(scale / RES).toFixed(4)}) translate(${-anchorX * 100}%, ${-anchorY * 100}%)`
    }

    const render = (timeSec) => {
      if (m.width <= 0 || m.height <= 0) return
      const activeP = still.matches ? 0 : p
      const cam = camAt(activeP)
      const shiftX = shift + Math.sin(cam * 0.9) * m.archW * 0.012
      const bob = Math.sin(cam * 1.9) * 3

      root.style.setProperty('--p', activeP.toFixed(4))
      root.style.setProperty('--px', (shift / 24).toFixed(3))
      if (floorCtx) drawFloor(floorCtx, m, cam, shiftX)
      if (petalCtx && !still.matches) drawPetals(petalCtx, m, petals, sprites, timeSec, cam, shiftX)

      for (let i = 0; i < WORLD.length; i++) {
        const el = itemRefs.current[i]
        if (!el) continue
        const item = WORLD[i]
        const d = item.z - cam
        if (d < 0.24) { el.style.visibility = 'hidden'; continue }
        const s = 1 / d
        const fade = clamp((d - 0.24) / 0.28) * clamp((11.5 - d) / 4)
        const floorY = m.horizon + (m.floor + bob) * s

        if (item.kind === 'wall') {
          place(el, m.cx + shiftX * s, floorY + 2 * s, s, clamp(1.3 - d * 0.08))
        } else if (item.kind === 'pavilion') {
          place(el, m.cx + (shiftX + item.side * m.wallW * 0.44) * s, floorY + 4 * s, s, clamp(1.3 - d * 0.08))
        } else if (item.kind === 'arch') {
          place(el, m.cx + shiftX * s, floorY + m.archH * 0.02 * s, s, fade)
        } else if (item.kind === 'prop') {
          place(el, m.cx + shiftX * s, floorY - 2 * s, s, fade * (item.gate === shownGate ? 1 : 0.72))
        } else if (item.kind === 'lamp') {
          place(el, m.cx + (shiftX + item.side * m.archW * 0.47) * s, floorY, s, fade)
        } else {
          place(el, m.cx + (shiftX + item.side * m.archW * 0.22) * s, m.horizon - (m.archH * 0.56 - bob) * s, s, fade, 0.5, 0)
        }
      }

      const ahead = gateAhead(cam)
      const act = activeP < 0.067 ? 'title' : activeP >= 0.82 ? 'arrive' : 'walk'
      if (act !== shownAct) { shownAct = act; root.dataset.act = act }
      const nextGate = ahead === -1 ? GATES - 1 : ahead
      if (nextGate !== shownGate) { shownGate = nextGate; setGate(nextGate) }
    }

    const tick = (now) => {
      frame = 0
      if (!visible) return
      const timeSec = (now - start) / 1000
      if (still.matches) {
        p = 0
        shift = 0
        render(timeSec)
        return
      }
      p += (target - p) * 0.14
      shift += (pointer - shift) * 0.09
      render(timeSec)
      frame = requestAnimationFrame(tick)
    }

    const wake = () => {
      if (!frame && visible) frame = requestAnimationFrame(tick)
    }

    const onScroll = () => { readScroll(); wake() }
    const onResize = () => { resize(); render((performance.now() - start) / 1000); wake() }
    const onPointer = (e) => {
      if (!fine.matches) return
      pointer = (0.5 - e.clientX / Math.max(1, window.innerWidth)) * 42
    }
    const onPointerLeave = () => { pointer = 0 }

    const observer = typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        document.body.classList.toggle('in-walk', visible && !still.matches)
        if (visible) wake()
      }, { rootMargin: '-90px 0px -15% 0px' })
      : null

    resize()
    p = target
    render(0)
    observer?.observe(root)
    wake()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    window.visualViewport?.addEventListener('resize', onResize, { passive: true })
    window.addEventListener('orientationchange', onResize, { passive: true })
    window.addEventListener('pointermove', onPointer, { passive: true })
    document.addEventListener('pointerleave', onPointerLeave)
    still.addEventListener?.('change', onResize)
    return () => {
      cancelAnimationFrame(frame)
      observer?.disconnect()
      document.body.classList.remove('in-walk')
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      window.visualViewport?.removeEventListener('resize', onResize)
      window.removeEventListener('orientationchange', onResize)
      window.removeEventListener('pointermove', onPointer)
      document.removeEventListener('pointerleave', onPointerLeave)
      still.removeEventListener?.('change', onResize)
    }
  }, [])

  const goToGate = (i) => {
    const root = rootRef.current
    const stage = root?.firstElementChild
    if (!root || !stage) return
    const track = root.offsetHeight - stage.offsetHeight
    const offset = parseFloat(getComputedStyle(stage).top) || 0
    const top = window.scrollY + root.getBoundingClientRect().top - offset + track * progressForGate(i)
    window.scrollTo({ top, behavior: 'smooth' })
  }

  const skip = () => {
    const targetEl = document.getElementById('categories')
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth' })
      targetEl.setAttribute('tabindex', '-1')
      targetEl.focus({ preventScroll: true })
    }
  }

  const current = CATEGORIES[gate]

  return (
    <div className="walk" ref={rootRef} data-act="title">
      <div className="walk-stage">
        <canvas className="walk-floor" ref={floorRef} aria-hidden="true" />
        <div className="walk-world" aria-hidden="true">
          {WORLD.map((item, i) => (
            <img
              key={item.key}
              ref={(el) => { itemRefs.current[i] = el }}
              className={`obj obj-${item.kind}`}
              src={item.src}
              width={item.w}
              height={item.h}
              decoding="async"
              alt=""
              draggable="false"
            />
          ))}
        </div>
        <div className="walk-veil" aria-hidden="true" />
        <img className="pillar left" src={pillar} alt="" aria-hidden="true" decoding="async" />
        <img className="pillar right" src={pillar} alt="" aria-hidden="true" decoding="async" />
        {/* Swapped curtainL/curtainR so straight edges hug screen borders and drapes curve seamlessly inward */}
        <img className="curtain left" src={curtainR} alt="" aria-hidden="true" decoding="async" />
        <img className="curtain right" src={curtainL} alt="" aria-hidden="true" decoding="async" />
        <img className="toran" src={garland} alt="" aria-hidden="true" width="731" height="436" decoding="async" />
        <canvas className="walk-petals" ref={petalRef} aria-hidden="true" />

        <div className="walk-title">
          <h1>
            <img
              src={title}
              alt={`${EVENT.officialName} ${EVENT.type}`}
              width="845"
              height="327"
              fetchPriority="high"
            />
          </h1>
          <p className="tagline">{EVENT.tagline}</p>
          <p className="walk-when">
            <strong>{EVENT.dateLabel} · {EVENT.timeLabel}</strong> <span>at {EVENT.college}</span>
          </p>
          <div className="actions center">
            <RegisterLink className="btn">Register on Google Form</RegisterLink>
            <button type="button" className="btn ghost" onClick={skip}>Registration fees</button>
          </div>
          <p className="scroll-cue" aria-hidden="true">Scroll to walk the ramp</p>
        </div>

        <p className="sr-only" aria-live="polite">
          Gate {gate + 1} of {GATES}: {current.title}
        </p>

        <div className="gate-panel" data-silk={current.id}>
          <div className="gate-card" key={current.id}>
            <div className="gate-info">
              <h2>{current.title}</h2>
              <p className="gate-text">{current.text}</p>
              <p className="gate-facts">{ENTRY_LABEL[current.mode]} · {current.duration} · {categoryFeeSummary(current)}</p>
            </div>
            <RegisterLink className="btn" aria-label={`Register for ${current.title} on Google Form`}>
              Register
            </RegisterLink>
          </div>
          <div className="gate-nav" role="group" aria-label="Jump to a competition">
            {CATEGORIES.map((c, i) => (
              <button
                key={c.id}
                type="button"
                aria-label={`${c.number}. ${c.title}`}
                aria-current={i === gate ? 'step' : undefined}
                onClick={() => goToGate(i)}
              >
                <span />
              </button>
            ))}
          </div>
        </div>

        <div className="walk-arrive">
          <h2>Your walk starts here</h2>
          <Countdown date={EVENT.date} label={`Countdown to ${EVENT.dateLabel}`} />
          <RegisterLink className="btn">Register on Google Form</RegisterLink>
        </div>

        <button type="button" className="walk-skip no-print" onClick={skip}>Skip the walk</button>
      </div>
    </div>
  )
}
