import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { EVENT } from '../data/event.js'

/** Subtle floating mobile action pill for effortless one-tap registration. */
export default function StickyCTA() {
  const { pathname } = useLocation()
  const [visible, setVisible] = useState(false)
  const hiddenRoute = pathname === '/register' || pathname === '/admin'

  useEffect(() => {
    if (hiddenRoute) {
      setVisible(false)
      return undefined
    }
    const onScroll = () => setVisible(window.scrollY > 360)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [hiddenRoute])

  if (hiddenRoute || !visible) return null

  return (
    <div className="sticky-cta no-print" aria-label="Quick registration">
      <div className="sticky-cta-meta">
        <strong>{EVENT.officialName}</strong>
        <span>{EVENT.dateLabel}</span>
      </div>
      <Link to="/register" className="btn small">Register →</Link>
    </div>
  )
}
