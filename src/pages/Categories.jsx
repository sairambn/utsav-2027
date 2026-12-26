import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import Section from '../components/Section.jsx'
import PageBanner from '../components/PageBanner.jsx'
import CategoryCard from '../components/CategoryCard.jsx'
import { useClipboard } from '../hooks/useClipboard.js'
import {
  CATEGORIES,
  COORDINATOR_GUIDE,
  EVENT,
  JUDGING_FOCUS,
  RULES,
} from '../data/event.js'

const FILTERS = [
  ['all', 'All (6)'],
  ['individual', 'Solo (1)'],
  ['pair', 'Couple (2)'],
  ['both', 'Solo / Group (7–9)'],
]

export default function Categories() {
  const [filter, setFilter] = useState('all')
  const { copy } = useClipboard()
  const shown = filter === 'all' ? CATEGORIES : CATEGORIES.filter((c) => c.mode === filter)

  const handleCopyLink = useCallback((cat) => {
    const url = `${EVENT.siteUrl}/#/register?category=${cat.id}`
    copy(url, `Copied direct link for ${cat.title}!`, 'Could not copy link automatically.')
  }, [copy])

  return (
    <>
      <PageBanner
        title="Categories and rules"
        intro={`Official SAC competition guidelines · ${EVENT.dateLabel} · ${EVENT.college}.`}
      />
      <section className="section" aria-label="Competitions">
        <div className="filter-bar no-print" role="group" aria-label="Filter categories by participation type">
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
            <CategoryCard key={c.id} category={c} headingLevel={2} onCopyLink={handleCopyLink} />
          ))}
        </div>

        <div className="actions center no-print">
          <Link className="btn" to="/register">Register your entry</Link>
          <button type="button" className="btn ghost" onClick={() => window.print()}>Print guidelines</button>
        </div>
      </section>

      <div className="band">
        <Section title="General rules and regulations">
          <ol className="rules-list">
            {RULES.map((rule) => <li key={rule}>{rule}</li>)}
          </ol>
        </Section>
      </div>

      <Section title="What the jury looks for" intro="Jury decisions are final and binding.">
        <div className="def-grid">
          {JUDGING_FOCUS.map((item) => (
            <div key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="For department coordinators" className="narrow">
        <ul className="coordinator-list">
          {COORDINATOR_GUIDE.map((step) => <li key={step}>{step}</li>)}
        </ul>
      </Section>
    </>
  )
}
