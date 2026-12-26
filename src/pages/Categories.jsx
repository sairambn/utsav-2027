import { useState } from 'react'
import Section from '../components/Section.jsx'
import PageBanner from '../components/PageBanner.jsx'
import CategoryCard from '../components/CategoryCard.jsx'
import RegisterLink from '../components/RegisterLink.jsx'
import {
  CATEGORIES,
  ELIGIBILITY,
  EVENT,
  GUIDELINES,
  JUDGING_FOCUS,
  RULES,
} from '../data/event.js'

const FILTERS = [
  ['all', 'All (3)'],
  ['individual', 'Solo'],
  ['pair', 'Couple'],
  ['team', 'Group (7–9)'],
]

export default function Categories() {
  const [filter, setFilter] = useState('all')
  const shown = filter === 'all' ? CATEGORIES : CATEGORIES.filter((c) => c.mode === filter)

  return (
    <>
      <PageBanner
        title="Registration fees & rules"
        intro={`${EVENT.dateLabel} · ${EVENT.college}.`}
      />
      <section className="section" aria-label="Registration fees">
        <div className="filter-bar no-print" role="group" aria-label="Filter participation type">
          {FILTERS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              className={`pill-btn${filter === key ? ' active' : ''}`}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="cat-grid">
          {shown.map((c) => (
            <CategoryCard key={c.id} category={c} headingLevel={2} />
          ))}
        </div>

        <p className="form-only-note">
          Registration and payment details are submitted <strong>only through the official Google Form</strong>.
        </p>

        <div className="actions center no-print">
          <RegisterLink className="btn">Register on Google Form</RegisterLink>
          <button type="button" className="btn ghost" onClick={() => window.print()}>Print guidelines</button>
        </div>
      </section>

      <div className="band">
        <Section title="Eligibility" className="narrow">
          <ul className="coordinator-list">
            {ELIGIBILITY.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </Section>
      </div>

      <Section title="Competition guidelines" intro="Official UTSAV 2027 showcase criteria and themes.">
        <div className="def-grid">
          {GUIDELINES.map((g) => (
            <div key={g.number}>
              <span className="cat-num">{g.number}</span>
              <h3>{g.title}</h3>
              <p>{g.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <div className="band">
        <Section title="General rules and regulations">
          <ol className="rules-list">
            {RULES.map((rule) => <li key={rule}>{rule}</li>)}
          </ol>
        </Section>
      </div>

      <Section title="What the jury looks for" intro="Jury decisions are final.">
        <div className="def-grid">
          {JUDGING_FOCUS.map((item) => (
            <div key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </Section>
    </>
  )
}
