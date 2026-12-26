import { memo } from 'react'
import { Link } from 'react-router-dom'
import SpotlightCard from './SpotlightCard.jsx'
import { CategoryIcon } from './Ornament.jsx'
import { useClipboard } from '../hooks/useClipboard.js'
import { categoryModeLabel } from '../data/event.js'

const CategoryCard = memo(function CategoryCard({
  category,
  headingLevel = 3,
  showCopyLink = false,
  ctaLabel = 'Enter now →',
  onCopyLink,
}) {
  const { copy } = useClipboard()
  const Heading = `h${headingLevel}`

  const handleCopy = () => {
    if (onCopyLink) {
      onCopyLink(category)
      return
    }
    const url = `${window.location.origin}/#/register?category=${category.id}`
    copy(url, `Copied direct link for ${category.title}!`)
  }

  return (
    <SpotlightCard className="card interactive category-card">
      <span className="cat-watermark" aria-hidden="true">{category.number}</span>
      <div className="cat-top">
        <span className="cat-icon">
          <CategoryIcon id={category.id} size={24} />
        </span>
        <span className={`badge ${category.mode}`}>{categoryModeLabel(category)}</span>
      </div>
      <Heading>{category.title}</Heading>
      <p className="meta">{category.text}</p>
      <div className="chips" aria-label="Presentation focus">
        {category.focus.map((tag) => <span className="chip" key={tag}>{tag}</span>)}
      </div>
      <div className="cat-footer">
        {showCopyLink ? (
          <button type="button" className="link-btn no-print" onClick={handleCopy}>
            Copy link
          </button>
        ) : (
          <span className="meta" style={{ fontSize: '0.82rem' }}>Category {category.number}</span>
        )}
        <Link className="card-link" to={`/register?category=${category.id}`}>
          {ctaLabel}
        </Link>
      </div>
    </SpotlightCard>
  )
})

export default CategoryCard
