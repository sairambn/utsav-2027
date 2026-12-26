import Section from '../components/Section.jsx'
import Reveal from '../components/Reveal.jsx'
import SpotlightCard from '../components/SpotlightCard.jsx'
import { CornerFiligree, LotusMark } from '../components/Ornament.jsx'
import { useClipboard } from '../hooks/useClipboard.js'
import { CONTACTS, COORDINATOR_GUIDE, EVENT, FAQS } from '../data/event.js'

function CoordinatorCard({ person, featured = false }) {
  const { copy } = useClipboard(2000)

  return (
    <SpotlightCard className={`card interactive center contact-card${featured ? ' contact-faculty' : ''}`}>
      <CornerFiligree />
      <div className="contact-avatar" aria-hidden="true">
        {person.initials || person.name.slice(0, 1).toUpperCase()}
      </div>
      <span className={`badge${featured ? ' status-main' : ''}`} style={{ marginBottom: '0.6rem' }}>
        {featured && <LotusMark size={12} />}
        {person.role}
      </span>
      <h3 className="contact-name">{person.name}</h3>
      {person.phone && (
        <p className="contact-phone">
          <a href={`tel:${person.tel || person.phone}`}>{person.phone}</a>
        </p>
      )}
      {person.email && (
        <p className="meta"><a href={`mailto:${person.email}`}>{person.email}</a></p>
      )}
      <div className="contact-actions no-print">
        {person.phone && (
          <a className="btn small" href={`tel:${person.tel || person.phone}`}>Call</a>
        )}
        {person.whatsapp && (
          <a
            className="btn small ghost"
            href={`https://wa.me/${person.whatsapp}?text=${encodeURIComponent(`Hi ${person.name}, I have a query about ${EVENT.officialName}.`)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>
        )}
        {person.phone && (
          <button
            type="button"
            className="btn small ghost"
            onClick={() => copy(person.phone, `Copied ${person.name}’s number!`)}
          >
            Copy
          </button>
        )}
      </div>
    </SpotlightCard>
  )
}

export default function Contact() {
  const faculty = CONTACTS.filter((c) => c.group === 'faculty')
  const students = CONTACTS.filter((c) => c.group !== 'faculty')

  return (
    <>
      <Section
        level={1}
        title="Contact & Coordination"
        intro={`Reach out to our official ${EVENT.officialName} faculty and student event coordinators for registrations, rehearsals, or queries.`}
      >
        {faculty.length > 0 && (
          <Reveal>
            <div className="contact-faculty-wrap">
              {faculty.map((person) => (
                <CoordinatorCard key={person.name} person={person} featured />
              ))}
            </div>
          </Reveal>
        )}

        {students.length > 0 && (
          <div className="contact-grid">
            {students.map((person, idx) => (
              <Reveal key={person.name} delay={idx * 75}>
                <CoordinatorCard person={person} />
              </Reveal>
            ))}
          </div>
        )}
      </Section>

      <Section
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
