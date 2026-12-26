import { useEffect, useRef } from 'react'

/** Thin molten-gold reading progress bar updated via rAF ref (zero React re-renders). */
export function ScrollProgress() {
  const barRef = useRef(null)

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const el = barRef.current
      if (!el) return
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      el.style.transform = `scaleX(${p})`
    }
    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  return (
    <div className="scroll-progress no-print" aria-hidden="true">
      <span ref={barRef} style={{ transform: 'scaleX(0)' }} />
    </div>
  )
}

/** Delicate layered gold lotus emblem used in dividers, eyebrows, and footer. */
export function LotusMark({ size = 22, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M16 4c2.6 5.2 4.6 8.4 4.6 12.2a4.6 4.6 0 1 1-9.2 0C11.4 12.4 13.4 9.2 16 4Z"
        stroke="currentColor"
        strokeWidth="1.4"
        fill="currentColor"
        fillOpacity="0.16"
      />
      <path
        d="M16 21c-4.5 0-8.6-2.5-10.8-6.4 4.2-.6 7.8.9 10.8 4.1 3-3.2 6.6-4.7 10.8-4.1-2.2 3.9-6.3 6.4-10.8 6.4Z"
        stroke="currentColor"
        strokeWidth="1.35"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path
        d="M6.5 23.5c3.1 2.2 6.3 3.2 9.5 3.2s6.4-1 9.5-3.2"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <circle cx="16" cy="14.5" r="1.4" fill="currentColor" />
    </svg>
  )
}

/** Four delicate Tamil-inspired corner filigree brackets for framed couture cards. */
export function CornerFiligree() {
  const corner = (cls) => (
    <svg className={`filigree ${cls}`} width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path d="M2 26V8a6 6 0 0 1 6-6h18" stroke="currentColor" strokeWidth="1.2" opacity="0.85" />
      <path d="M6 22V10a4 4 0 0 1 4-4h12" stroke="currentColor" strokeWidth="0.9" opacity="0.45" />
      <circle cx="8" cy="8" r="1.8" fill="currentColor" />
    </svg>
  )
  return (
    <>
      {corner('tl')}
      {corner('tr')}
      {corner('bl')}
      {corner('br')}
    </>
  )
}

/** Bespoke thin-line gold SVG icons for the 6 official UTSAV 2027 categories. */
export function CategoryIcon({ id, size = 24 }) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 28 28',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.5',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }

  switch (id) {
    case 'mr-ms-utsav':
      return (
        <svg {...props}>
          <path d="M4 20 6 9l5.5 5L14 7l2.5 7L22 9l2 11H4Z" fill="currentColor" fillOpacity="0.14" />
          <path d="M6 23h16" />
          <circle cx="14" cy="5" r="1.3" fill="currentColor" />
        </svg>
      )
    case 'traditional-ramp-walk':
      return (
        <svg {...props}>
          <path d="M14 4 23 14 14 24 5 14 14 4Z" fill="currentColor" fillOpacity="0.12" />
          <path d="M14 8.5 18.5 14 14 19.5 9.5 14 14 8.5Z" />
          <circle cx="14" cy="14" r="1.3" fill="currentColor" />
        </svg>
      )
    case 'ethnic-fashion-show':
      return (
        <svg {...props}>
          <path d="M14 3c1.6 5.2 4.8 8.4 10 10-5.2 1.6-8.4 4.8-10 10-1.6-5.2-4.8-8.4-10-10 5.2-1.6 8.4-4.8 10-10Z" fill="currentColor" fillOpacity="0.15" />
          <circle cx="22" cy="6" r="1.2" fill="currentColor" />
          <circle cx="6" cy="22" r="1" fill="currentColor" />
        </svg>
      )
    case 'best-traditional-couple':
      return (
        <svg {...props}>
          <path d="M10.5 21.5c-4-2.8-6.5-5.6-6.5-8.9A3.8 3.8 0 0 1 10.5 10a3.8 3.8 0 0 1 3.5-2" />
          <path d="M17.5 21.5c-2.6-1.8-4.5-3.7-5.5-5.6" />
          <path d="M17.5 21.5c4-2.8 6.5-5.6 6.5-8.9A3.8 3.8 0 0 0 17.5 10a3.8 3.8 0 0 0-3.5-2" fill="currentColor" fillOpacity="0.14" />
          <circle cx="14" cy="6" r="1.2" fill="currentColor" />
        </svg>
      )
    case 'cultural-costume':
      return (
        <svg {...props}>
          <path d="M6 23h16M8 23l1.5-8h9L20 23M10 15l1-5h6l1 5M12 10l2-5 2 5" fill="currentColor" fillOpacity="0.12" />
          <path d="M12.5 23v-4h3v4" />
        </svg>
      )
    case 'regional-showcase':
      return (
        <svg {...props}>
          <path d="M5 18c2.2 3.8 5.4 5.5 9 5.5s6.8-1.7 9-5.5c-3 1.2-6 1.7-9 1.7s-6-.5-9-1.7Z" fill="currentColor" fillOpacity="0.15" />
          <path d="M14 14.5c2.2-1.8 2.8-4.6 0-8.5-2.8 3.9-2.2 6.7 0 8.5Z" fill="currentColor" fillOpacity="0.3" />
          <path d="M9 23.5h10" />
        </svg>
      )
    default:
      return <LotusMark size={size} />
  }
}

/** Ambient warm temple-lamp golden embers rising gently in the hero. */
const EMBERS = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 43 + 7) % 94}%`,
  bottom: `${(i * 19) % 28}%`,
  width: `${2 + (i % 3) * 1.4}px`,
  height: `${2 + (i % 3) * 1.4}px`,
  animationDelay: `${-(i * 1.3)}s`,
  animationDuration: `${7 + (i % 5) * 1.8}s`,
}))

export function ShimmerEmbers() {
  return (
    <div className="embers" aria-hidden="true">
      {EMBERS.map((style, i) => <span key={i} style={style} />)}
    </div>
  )
}

/** Seamless infinite gold couture ribbon ticker strip. */
export function MarqueeTicker({ items }) {
  const row = (prefix) => items.map((text, idx) => (
    <span className="marquee-item" key={`${prefix}-${idx}`}>
      <span>{text}</span>
      <LotusMark size={14} className="marquee-lotus" />
    </span>
  ))

  return (
    <div className="marquee no-print" aria-hidden="true">
      <div className="marquee-track">
        {row('a')}
        {row('b')}
      </div>
    </div>
  )
}
