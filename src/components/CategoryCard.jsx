import { memo } from 'react'
import RegisterLink from './RegisterLink.jsx'
import { categoryFeeSummary } from '../data/event.js'
import { PROPS } from '../data/props.js'

export const ENTRY_LABEL = {
  individual: '1 participant',
  pair: '2 participants',
  team: '7–9 members',
}

/** One official participation tier row (Solo, Couple, or Group 7–9). */
const CategoryCard = memo(function CategoryCard({ category, headingLevel = 3 }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  return (
    <article className="cat-card" data-silk={category.id}>
      <div className="cat-silk">
        <div className="cat-prop">
          <img src={PROPS[category.id]} alt="" width="112" height="112" loading="lazy" decoding="async" />
        </div>
        <div>
          <span className="cat-num">{category.number}</span>
          <Heading>{category.title}</Heading>
        </div>
      </div>
      <div className="cat-body">
        <p>{category.text}</p>
        <dl className="cat-facts">
          <div><dt>Entry</dt><dd>{ENTRY_LABEL[category.mode]}</dd></div>
          {category.duration && <div><dt>Duration</dt><dd>{category.duration}</dd></div>}
          <div><dt>Fee</dt><dd>{categoryFeeSummary(category)}</dd></div>
        </dl>
        <div className="cat-footer no-print">
          <RegisterLink className="btn small" aria-label={`Register for ${category.title} on Google Form`}>
            Register
          </RegisterLink>
        </div>
      </div>
    </article>
  )
})

export default CategoryCard
