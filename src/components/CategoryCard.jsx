import { memo } from 'react'
import { Link } from 'react-router-dom'
import { categoryFeeSummary } from '../data/event.js'
import { PROPS } from '../data/props.js'

export const ENTRY_LABEL = {
  individual: 'Solo (1)',
  pair: 'Couple (2)',
  both: 'Solo or group (7–9)',
}

/** One competition row styled like a printed Kanchipuram programme listing. */
const CategoryCard = memo(function CategoryCard({ category, headingLevel = 3, onCopyLink }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  return (
    <article className="cat-card" data-silk={category.id}>
      <div className="cat-silk">
        <div className="cat-prop">
          <img src={PROPS[category.id]} alt="" width="112" height="112" loading="lazy" decoding="async" />
        </div>
        <Heading>{category.title}</Heading>
      </div>
      <div className="cat-body">
        <p>{category.text}</p>
        <dl className="cat-facts">
          <div><dt>Entry</dt><dd>{ENTRY_LABEL[category.mode]}</dd></div>
          <div><dt>Fee</dt><dd>{categoryFeeSummary(category)}</dd></div>
        </dl>
        <div className="cat-footer no-print">
          <Link className="btn small" to={`/register?category=${category.id}`} aria-label={`Register for ${category.title}`}>
            Register
          </Link>
          {onCopyLink && (
            <button type="button" className="link-btn" onClick={() => onCopyLink(category)}>
              Copy link
            </button>
          )}
        </div>
      </div>
    </article>
  )
})

export default CategoryCard
