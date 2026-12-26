import { useScrollThreshold } from '../hooks/useScrollThreshold.js'
import RegisterLink from './RegisterLink.jsx'
import { EVENT } from '../data/event.js'

/** Floating mobile registration bar opening the official Google Form. */
export default function StickyCTA() {
  const shown = useScrollThreshold(300)
  if (!shown) return null

  return (
    <div className="sticky-cta no-print" role="region" aria-label="Quick registration">
      <div>
        <strong>{EVENT.officialName}</strong>
        <span>{EVENT.dateLabel} · Official Form</span>
      </div>
      <RegisterLink className="btn small">
        Register
      </RegisterLink>
    </div>
  )
}
