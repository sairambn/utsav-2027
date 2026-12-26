import { Link, useLocation } from 'react-router-dom'
import { useScrollThreshold } from '../hooks/useScrollThreshold.js'
import { EVENT } from '../data/event.js'

/** Subtle floating mobile action pill for effortless one-tap registration. */
export default function StickyCTA() {
  const { pathname } = useLocation()
  const hiddenRoute = pathname === '/register' || pathname === '/admin'
  const visible = useScrollThreshold(360, !hiddenRoute)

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
