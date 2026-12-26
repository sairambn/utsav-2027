import { REGISTER_URL, EVENT } from '../data/event.js'

const ymd = (date) => date.toISOString().slice(0, 10).replaceAll('-', '')

function calendarFile() {
  const day = EVENT.date.slice(0, 10)
  const start = day.replaceAll('-', '')
  const end = ymd(new Date(Date.parse(`${day}T00:00:00Z`) + 86400000))
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SAC//UTSAV//EN', 'BEGIN:VEVENT',
    `UID:utsav-${start}@jeppiaar`, `DTSTAMP:${start}T000000Z`,
    `DTSTART;VALUE=DATE:${start}`, `DTEND;VALUE=DATE:${end}`,
    `SUMMARY:${EVENT.officialName} — ${EVENT.type}`,
    `DESCRIPTION:${EVENT.tagline} ${EVENT.feeLabel}. Register: ${REGISTER_URL}`,
    `LOCATION:${EVENT.college.replaceAll(',', '\\,')}`,
    'END:VEVENT', 'END:VCALENDAR',
  ]
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join('\r\n'))}`
}

/** Crisp action ribbon immediately beneath the Hero walk. */
export default function QuickActions() {
  const share = () => {
    const text = `*${EVENT.officialName} — ${EVENT.type}*\n${EVENT.tagline}\n${EVENT.dateLabel} · ${EVENT.college}\n${EVENT.feeLabel}\n\nRegister & pay via official Google Form:\n${EVENT.siteUrl}`
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
  }
  return (
    <div className="quick-band">
      <div className="quick">
        <p>
          <strong>{EVENT.dateLabel}</strong>
          <span>{EVENT.college} · {EVENT.feeLabel}</span>
        </p>
        <div>
          <a className="btn ghost small" href={calendarFile()} download="utsav-2027.ics">Add to calendar</a>
          <button type="button" className="btn ghost small" onClick={share}>Share on WhatsApp</button>
        </div>
      </div>
    </div>
  )
}
