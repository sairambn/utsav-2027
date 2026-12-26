import { Link } from 'react-router-dom'
import Section from '../components/Section.jsx'
import Reveal from '../components/Reveal.jsx'
import SpotlightCard from '../components/SpotlightCard.jsx'
import { CornerFiligree, LotusMark } from '../components/Ornament.jsx'
import { CONTACTS, COORDINATOR_GUIDE, EVENT, FAQS } from '../data/event.js'

export default function Contact() {
  return (
    <>
      <Section
        level={1}
        title="Frequently Asked Questions"
        intro="Quick answers grounded in the official UTSAV 2027 Participant Registration & Competition Guidelines."
      >
        <Reveal>
          <div className="faq">
            {FAQS.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </Section>

      <Section title="Contact & Coordination" intro={`${EVENT.host} · ${EVENT.college}`}>
        {CONTACTS.length === 0 ? (
          <Reveal>
            <div className="coordinator-card center">
              <CornerFiligree />
              <LotusMark size={26} className="ribbon-lotus" />
              <h3 style={{ margin: '0.5rem 0 0.65rem' }}>Reach Out Through Your Department Coordinator</h3>
              <p className="meta" style={{ maxWidth: '640px', margin: '0 auto 1.35rem' }}>
                Direct coordinator phone numbers and emails will be updated here once announced by the Student Affairs Council (SAC).
                In the meantime, please contact your department’s faculty or student coordinator for registration deadlines, briefing timings, and rehearsal details.
              </p>
              <div className="actions no-print">
                <Link className="btn" to="/register">Open Registration Form</Link>
                <Link className="btn ghost" to="/categories">View Competition Rules</Link>
              </div>
            </div>
          </Reveal>
        ) : (
          <div className="grid">
            {CONTACTS.map((c, idx) => (
              <Reveal key={`${c.role}-${c.name}`} delay={idx * 70}>
                <SpotlightCard className="card interactive center">
                  <CornerFiligree />
                  <h3>{c.name}</h3>
                  <p className="meta">{c.role}</p>
                  {c.phone && <p><a href={`tel:${c.phone}`}>{c.phone}</a></p>}
                  {c.email && <p><a href={`mailto:${c.email}`}>{c.email}</a></p>}
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        )}
      </Section>

      <Section className="compact" title="Department Coordinator Checklist">
        <Reveal>
          <div className="coordinator-card">
            <CornerFiligree />
            <ul className="coordinator-list" style={{ marginTop: 0 }}>
              {COORDINATOR_GUIDE.map((step) => <li key={step}>{step}</li>)}
            </ul>
          </div>
        </Reveal>
      </Section>
    </>
  )
}
