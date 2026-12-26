import { Link } from 'react-router-dom'
import Section from '../components/Section.jsx'
import Draft from '../components/Draft.jsx'
import Reveal from '../components/Reveal.jsx'
import { CornerFiligree, LotusMark } from '../components/Ornament.jsx'
import { COORDINATOR_GUIDE, EVENT, SCHEDULE } from '../data/event.js'

const badgeClass = (status) => {
  const s = status.toLowerCase()
  if (s.includes('open')) return 'status-open'
  if (s.includes('main')) return 'status-main'
  if (s.includes('mandatory')) return 'status-mandatory'
  return ''
}

export default function Schedule() {
  return (
    <>
      <Section
        level={1}
        title="Event Schedule"
        intro="Follow the road to the grand cultural showcase. Exact reporting times, venue, and rehearsal dates will be communicated by the SAC team."
      >
        <Draft />
        <Reveal>
          <div className="date-hero-card">
            <span className="badge status-main" style={{ marginBottom: '0.65rem' }}>
              <LotusMark size={13} /> Save the Date
            </span>
            <strong>{EVENT.dateLabel}</strong>
            <p className="tagline" style={{ fontSize: '1.25rem', margin: '0.3rem 0 0' }}>{EVENT.subtitle}</p>
          </div>
        </Reveal>

        <ol className="timeline">
          {SCHEDULE.map((s, idx) => {
            const isOpen = s.status.toLowerCase().includes('open')
            return (
              <Reveal as="li" key={s.step} delay={idx * 80} className={isOpen ? 'is-open' : ''}>
                <div className="timeline-head">
                  <h2>{s.step}. {s.title}</h2>
                  <span className={`badge ${badgeClass(s.status)}`}>{s.status}</span>
                </div>
                <p className="timeline-date">{s.date}</p>
                <p>{s.text}</p>
              </Reveal>
            )
          })}
        </ol>
      </Section>

      <Section className="compact" title="For Department Coordinators">
        <Reveal>
          <div className="coordinator-card">
            <CornerFiligree />
            <p className="meta">
              Please coordinate with your department faculty and nominated student coordinator to keep students updated on deadlines, briefings, and rehearsals.
            </p>
            <ul className="coordinator-list">
              {COORDINATOR_GUIDE.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <div className="actions no-print" style={{ marginTop: '1.6rem' }}>
              <Link className="btn" to="/register">Register a Participant / Team</Link>
              <Link className="btn ghost" to="/categories">View All 6 Categories</Link>
            </div>
          </div>
        </Reveal>
      </Section>
    </>
  )
}
