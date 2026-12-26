import PageBanner from '../components/PageBanner.jsx'
import Section from '../components/Section.jsx'
import { useClipboard } from '../hooks/useClipboard.js'
import { CONTACTS, EVENT, FAQS } from '../data/event.js'

function Person({ person }) {
  const { copy, copied } = useClipboard(2000)
  return (
    <li className="person">
      <span className={`avatar${person.group === 'faculty' ? ' is-faculty' : ''}`} aria-hidden="true">
        {person.initials}
      </span>
      <div className="person-info">
        <h2>{person.name}</h2>
        <p>{person.role}</p>
        <a href={`tel:${person.tel}`}>{person.phone}</a>
      </div>
      <div className="person-actions no-print">
        <a className="btn small" href={`tel:${person.tel}`}>Call</a>
        <a
          className="btn small ghost"
          href={`https://wa.me/${person.whatsapp}?text=${encodeURIComponent(`Hi ${person.name}, I have a question about ${EVENT.officialName}.`)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp
        </a>
        <button
          type="button"
          className="btn small ghost"
          onClick={() => copy(person.phone, `Copied ${person.name}’s number`, 'Could not copy automatically.')}
        >
          {copied ? 'Copied ✓' : 'Copy'}
        </button>
      </div>
    </li>
  )
}

export default function Contact() {
  const faculty = CONTACTS.filter((c) => c.group === 'faculty')
  const students = CONTACTS.filter((c) => c.group !== 'faculty')

  return (
    <>
      <PageBanner
        title="Talk to a coordinator"
        intro="Questions about registration, categories, fees or rehearsals? Call or message any of us."
      />
      <section className="section narrow" aria-label="Coordinators">
        <h2 className="group-heading">Faculty Coordinator</h2>
        <ul className="people">
          {faculty.map((p) => <Person key={p.name} person={p} />)}
        </ul>
        <h2 className="group-heading" style={{ marginTop: '2.25rem' }}>Student Coordinators</h2>
        <ul className="people">
          {students.map((p) => <Person key={p.name} person={p} />)}
        </ul>
      </section>

      <div className="band">
        <Section title="Common questions" className="narrow">
          <div className="faq">
            {FAQS.map((f) => (
              <details key={f.q} name="faq">
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </Section>
      </div>
    </>
  )
}
