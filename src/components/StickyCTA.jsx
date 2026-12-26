import { Link, useLocation } from 'react-router-dom'
import { useScrollThreshold } from '../hooks/useScrollThreshold.js'
import { EVENT } from '../data/event.js'

/** Floating mobile registration bar shown once scrolled past the opening hero. */
export default function StickyCTA() {
  const { pathname } = useLocation()
  const shown = useScrollThreshold(300)

  if (!shown || pathname === '/register' || pathname === '/admin') return null

  return (
    <div className="sticky-cta no-print" role="region" aria-label="Quick registration">
      <div>
        <strong>{EVENT.officialName}</strong>
        <span>{EVENT.dateLabel} · {EVENT.type}</span>
      </div>
      <Link to="/register" className="btn small">
        Register
      </Link>
    </div>
  )
}
