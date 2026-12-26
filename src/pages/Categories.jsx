import { useState } from 'react'
import { Link } from 'react-router-dom'
import Section from '../components/Section.jsx'
import Draft from '../components/Draft.jsx'
import Reveal from '../components/Reveal.jsx'
import SpotlightCard from '../components/SpotlightCard.jsx'
import Toast from '../components/Toast.jsx'
import { CategoryIcon, CornerFiligree } from '../components/Ornament.jsx'
import {
  CATEGORIES,
  COORDINATOR_GUIDE,
  JUDGING_FOCUS,
  RULES,
  categoryModeLabel,
} from '../data/event.js'

const FILTERS = [
  ['all', 'All Categories (6)'],
  ['individual', 'Individual Only'],
  ['pair', 'One Pair'],
  ['both', 'Individual or Team'],
]

export default function Categories() {
  const [filter, setFilter] = useState('all')
  const [toast, setToast] = useState('')
  const shown = filter === 'all' ? CATEGORIES : CATEGORIES.filter((c) => c.mode === filter)

  const copyCatLink = async (cat) => {
    const url = `${window.location.origin}/#/register?category=${cat.id}`
    try {
      await navigator.clipboard.writeText(url)
      setToast(`Copied direct link for ${cat.title}!`)
    } catch {
      setToast('Could not copy link automatically.')
    }
  }

  return (
    <>
      <Section
        level={1}
        title="Competition Categories"
        intro="Official UTSAV 2027 competition guidelines issued by the Student Affairs Council (SAC), Jeppiaar Engineering College."
      >
        <Draft />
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

        <div className={`grid${shown.length === 1 ? ' single-result' : ''}`}>
          {shown.map((c, idx) => (
            <Reveal key={c.id} delay={(idx % 3) * 70}>
              <SpotlightCard className="card interactive category-card">
                <span className="cat-watermark" aria-hidden="true">{c.number}</span>
                <div className="cat-top">
                  <span className="cat-icon">
                    <CategoryIcon id={c.id} size={24} />
                  </span>
                  <span className={`badge ${c.mode}`}>{categoryModeLabel(c)}</span>
                </div>
                <h2>{c.title}</h2>
                <p className="meta">{c.text}</p>
                <div className="chips" aria-label="Presentation focus">
                  {c.focus.map((tag) => <span className="chip" key={tag}>{tag}</span>)}
                </div>
                <div className="cat-footer">
                  <button type="button" className="link-btn no-print" onClick={() => copyCatLink(c)}>
                    Copy link
                  </button>
                  <Link className="card-link" to={`/register?category=${c.id}`}>Enter →</Link>
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>

        <div className="actions no-print" style={{ marginTop: '2.2rem' }}>
          <Link className="btn" to="/register">Proceed to Registration</Link>
          <button type="button" className="btn ghost" onClick={() => window.print()}>Print Guidelines</button>
        </div>
      </Section>

      <Section title="General Rules & Regulations">
        <ol className="rules-list">
          {RULES.map((rule, idx) => (
            <Reveal as="li" key={rule} delay={idx * 45}>
              <span className="rule-num" aria-hidden="true">{idx + 1}</span>
              <span>{rule}</span>
            </Reveal>
          ))}
        </ol>
      </Section>

      <Section
        title="What the Jury Looks For"
        intro="Evaluations reflect the official competition guidelines across attire, confidence, coordination, and cultural representation. Jury decisions are final."
      >
        <div className="grid two">
          {JUDGING_FOCUS.map((item, idx) => (
            <Reveal key={item.title} delay={idx * 70}>
              <SpotlightCard className="card interactive" style={{ height: '100%' }}>
                <CornerFiligree />
                <h3>{item.title}</h3>
                <p className="meta">{item.text}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section title="Instructions for Department Coordinators">
        <Reveal>
          <div className="coordinator-card">
            <CornerFiligree />
            <p className="meta">
              Department Coordinators are requested to help maximise participation and smooth coordination across all six categories:
            </p>
            <ul className="coordinator-list">
              {COORDINATOR_GUIDE.map((step) => <li key={step}>{step}</li>)}
            </ul>
          </div>
        </Reveal>
      </Section>

      <Toast message={toast} onDone={() => setToast('')} />
    </>
  )
}
