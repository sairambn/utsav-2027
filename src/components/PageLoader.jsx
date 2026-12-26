import { LotusMark } from './Ornament.jsx'

/** Minimal, zero-jank luxury gold lotus shimmer loader for Suspense boundaries. */
export default function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-live="polite" aria-label="Loading page">
      <div className="page-loader-ring" aria-hidden="true">
        <LotusMark size={32} className="page-loader-lotus" />
      </div>
      <span className="page-loader-label">Loading</span>
    </div>
  )
}
