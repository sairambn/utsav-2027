import { useRef } from 'react'
import { Link } from 'react-router-dom'
import Section from '../components/Section.jsx'
import PageBanner from '../components/PageBanner.jsx'
import RegisterLink from '../components/RegisterLink.jsx'
import { useScrollLink } from '../hooks/useScrollLink.js'
import { ELIGIBILITY, EVENT, SCHEDULE } from '../data/event.js'

const STATUS_CLASS = {
  Open: 'is-open',
  Mandatory: 'is-mandatory',
  'Main Event': 'is-main',
}

export default function Schedule() {
  const lineRef = useRef(null)
  useScrollLink(lineRef)

  return (
    <>
      <PageBanner
        title="Schedule"
        intro={`${EVENT.dateLabel} · ${EVENT.timeLabel} — ${EVENT.subtitle}`}
      />
      <section className="section narrow" aria-label="Event timeline">
        <ol className="timeline" ref={lineRef}>
          {SCHEDULE.map((s) => (
            <li key={s.step} className={STATUS_CLASS[s.status] || ''}>
              <p className="timeline-date">
                {s.date}
                <span className="badge">{s.status}</span>
              </p>
              <h2>{s.title}</h2>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="band">
        <Section className="narrow" title="Eligibility">
          <ul className="coordinator-list">
            {ELIGIBILITY.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <div className="actions no-print">
            <RegisterLink className="btn">Register on Google Form</RegisterLink>
            <Link className="btn ghost" to="/categories">Fees &amp; rules</Link>
          </div>
        </Section>
      </div>
    </>
  )
}
