import { Link } from 'react-router-dom'
import { REGISTER_URL, EVENT } from '../data/event.js'

function calendarFile() {
  // 29 January 2027, 12:45 PM – 3:45 PM IST (07:15 UTC – 10:15 UTC)
  const dtStart = '20270129T071500Z'
  const dtEnd = '20270129T101500Z'
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SAC//UTSAV//EN', 'BEGIN:VEVENT',
    'UID:utsav-20270129@jeppiaar', `DTSTAMP:${dtStart}`,
    `DTSTART:${dtStart}`, `DTEND:${dtEnd}`,
    `SUMMARY:${EVENT.officialName} — ${EVENT.type}`,
    `DESCRIPTION:${EVENT.tagline} ${EVENT.feeLabel}. Duration: Solo 5 mins · Couple 7 mins · Group 9 mins. Register: ${REGISTER_URL}`,
    `LOCATION:${EVENT.college.replaceAll(',', '\\,')}`,
    'END:VEVENT', 'END:VCALENDAR',
  ]
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join('\r\n'))}`
}

/** Crisp action ribbon immediately beneath the Hero walk. */
export default function QuickActions() {
  return (
    <div className="quick-band">
      <div className="quick">
        <p>
          <strong>{EVENT.dateLabel} · {EVENT.timeLabel}</strong>
          <span>{EVENT.college} · {EVENT.feeLabel}</span>
        </p>
        <div>
          <a className="btn ghost small" href={calendarFile()} download="utsav-2027.ics">Add to calendar</a>
          <Link className="btn ghost small" to="/categories">Fees &amp; Rules</Link>
        </div>
      </div>
    </div>
  )
}
