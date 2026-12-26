import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import Section from '../components/Section.jsx'
import Draft from '../components/Draft.jsx'
import Reveal from '../components/Reveal.jsx'
import SpotlightCard from '../components/SpotlightCard.jsx'
import CategoryCard from '../components/CategoryCard.jsx'
import { CornerFiligree } from '../components/Ornament.jsx'
import { useToast } from '../context/ToastContext.jsx'
import {
  CATEGORIES,
  COORDINATOR_GUIDE,
  FEES,
  JUDGING_FOCUS,
  RULES,
} from '../data/event.js'

const FILTERS = [
  ['all', 'All Categories (6)'],
  ['individual', 'Solo Only'],
  ['pair', 'Couple (2)'],
  ['both', 'Solo or Group (7–9)'],
]

export default function Categories() {
  const [filter, setFilter] = useState('all')
  const { showToast } = useToast()
  const shown = filter === 'all' ? CATEGORIES : CATEGORIES.filter((c) => c.mode === filter)

  const handleCopyLink = useCallback(async (cat) => {
    const url = `${window.location.origin}/#/register?category=${cat.id}`
    try {
      await navigator.clipboard.writeText(url)
      showToast(`Copied direct link for ${cat.title}!`)
    } catch {
      showToast('Could not copy link automatically.')
    }
  }, [showToast])

  return (
    <>
      <Section
        level={1}
        title="Competition Categories"
        intro="Official UTSAV 2027 competition guidelines issued by the Student Affairs Council (SAC), Jeppiaar Engineering College."
      >
        <Draft />
        <div className="fee-banner-grid">
          <div className="fee-pill-card">
            <span className="fee-pill-label">Solo Ramp Walk</span>
            <strong>₹{FEES.solo}</strong>
            <span className="meta">1 participant</span>
          </div>
          <div className="fee-pill-card featured">
            <span className="fee-pill-label">Couple Ramp Walk</span>
            <strong>₹{FEES.couple}</strong>
            <span className="meta">One pair (2 participants)</span>
          </div>
          <div className="fee-pill-card">
            <span className="fee-pill-label">Group Ramp Walk</span>
            <strong>₹{FEES.groupPerHead}<span>/head</span></strong>
            <span className="meta">{FEES.groupMin}–{FEES.groupMax} participants (₹1,400–₹1,800)</span>
          </div>
        </div>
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
              <CategoryCard
                category={c}
                headingLevel={2}
                showCopyLink
                ctaLabel="Enter →"
                onCopyLink={handleCopyLink}
              />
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
    </>
  )
}
