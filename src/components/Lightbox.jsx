import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Accessible cinema Lightbox backed by the native <dialog> element with
 * keyboard navigation (ArrowLeft/ArrowRight/Z/Esc), touch swipe, zoom toggle,
 * aria-live captions, and thumbnail strip.
 */
export default function Lightbox({
  items,
  index,
  onChangeIndex,
  onClose,
  hdSrcForIndex,
}) {
  const dialogRef = useRef(null)
  const touchStartX = useRef(null)
  const [zoomed, setZoomed] = useState(false)

  const isOpen = index !== null && index >= 0 && index < items.length
  const safeIndex = isOpen ? index : 0
  const current = items[safeIndex]

  useEffect(() => {
    const el = dialogRef.current
    if (!el) return
    if (isOpen) {
      if (!el.open) el.showModal()
    } else if (el.open) {
      el.close()
    }
    setZoomed(false)
  }, [isOpen, safeIndex])

  const prev = useCallback(() => {
    if (!items.length) return
    setZoomed(false)
    onChangeIndex((safeIndex - 1 + items.length) % items.length)
  }, [items.length, onChangeIndex, safeIndex])

  const next = useCallback(() => {
    if (!items.length) return
    setZoomed(false)
    onChangeIndex((safeIndex + 1) % items.length)
  }, [items.length, onChangeIndex, safeIndex])

  useEffect(() => {
    if (!isOpen) return undefined
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') prev()
      else if (e.key === 'ArrowRight') next()
      else if (e.key === 'z' || e.key === 'Z') setZoomed((z) => !z)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, prev, next])

  const onTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null
  }

  const onTouchEnd = (e) => {
    if (touchStartX.current === null || zoomed) return
    const delta = (e.changedTouches?.[0]?.clientX ?? 0) - touchStartX.current
    touchStartX.current = null
    if (delta > 50) prev()
    else if (delta < -50) next()
  }

  if (!current) return null

  const mainSrc = hdSrcForIndex?.(safeIndex) || current.src

  return (
    <dialog
      ref={dialogRef}
      className="lightbox"
      aria-label={current.title}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose()
      }}
    >
      <div
        className="lightbox-body"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div className="lightbox-top">
          <span className="lightbox-hint">← / → browse · Z zoom · Esc close</span>
          <button
            type="button"
            className="lightbox-close"
            aria-label="Close gallery"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className={`lightbox-stage${zoomed ? ' zoomed' : ''}`}>
          <img
            key={current.src}
            className="lightbox-main"
            src={mainSrc}
            alt={current.alt}
            onClick={() => setZoomed((z) => !z)}
          />
        </div>

        <div className="lightbox-controls">
          <button type="button" className="btn small ghost" onClick={prev}>← Previous</button>
          <span className="lightbox-meta" aria-live="polite">
            {current.title} ({safeIndex + 1} / {items.length})
          </span>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button type="button" className="btn small ghost" onClick={() => setZoomed((z) => !z)}>
              {zoomed ? 'Fit (1×)' : 'Zoom (2×)'}
            </button>
            <button type="button" className="btn small ghost" onClick={next}>Next →</button>
          </div>
        </div>

        <div className="lightbox-thumbs" aria-label="Choose artwork">
          {items.map((it, i) => (
            <button
              key={it.src}
              type="button"
              className={`lightbox-thumb${i === safeIndex ? ' active' : ''}`}
              aria-label={`Show ${it.title}`}
              aria-current={i === safeIndex ? 'true' : undefined}
              onClick={() => {
                setZoomed(false)
                onChangeIndex(i)
              }}
            >
              <img src={it.src} alt="" style={it.pos ? { objectPosition: it.pos } : undefined} />
            </button>
          ))}
        </div>
      </div>
    </dialog>
  )
}
