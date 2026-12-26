import { useEffect, useRef, useState } from 'react'

export default function Lightbox({ items, index, onChangeIndex, onClose, downloadForIndex }) {
  const ref = useRef(null)
  const triggerRef = useRef(null)
  const [zoomed, setZoomed] = useState(false)
  const isOpen = index !== null && index >= 0 && index < items.length
  const item = isOpen ? items[index] : null
  const downloadMeta = isOpen && downloadForIndex ? downloadForIndex(index) : null
  const multi = items.length > 1

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    if (isOpen && !el.open) {
      triggerRef.current = document.activeElement
      setZoomed(false)
      if (typeof el.showModal === 'function') {
        el.showModal()
      } else {
        el.setAttribute('open', '')
      }
      document.body.style.overflow = 'hidden'
    } else if (!isOpen && el.open) {
      if (typeof el.close === 'function') el.close()
      else el.removeAttribute('open')
      document.body.style.overflow = ''
      triggerRef.current?.focus?.()
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return undefined
    const onKey = (e) => {
      if (multi && e.key === 'ArrowRight' && !zoomed) {
        e.preventDefault()
        onChangeIndex((index + 1) % items.length)
        setZoomed(false)
      } else if (multi && e.key === 'ArrowLeft' && !zoomed) {
        e.preventDefault()
        onChangeIndex((index - 1 + items.length) % items.length)
        setZoomed(false)
      } else if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, multi, index, items.length, onChangeIndex, onClose, zoomed])

  const prev = () => { setZoomed(false); onChangeIndex((index - 1 + items.length) % items.length) }
  const next = () => { setZoomed(false); onChangeIndex((index + 1) % items.length) }

  return (
    <dialog
      ref={ref}
      className="lightbox"
      aria-label={item?.title || 'Image viewer'}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose() }}
    >
      {item && (
        <div className="lightbox-body">
          <div className="lightbox-top">
            <div className="lightbox-title">
              <strong>{item.title}</strong>
              {multi && <span className="lightbox-hint"> · {index + 1} / {items.length}</span>}
            </div>
            <button type="button" className="lightbox-close" onClick={onClose} aria-label="Close viewer">
              ✕
            </button>
          </div>
          <div className={`lightbox-stage${zoomed ? ' zoomed' : ''}`}>
            <img
              className="lightbox-main"
              src={item.src}
              alt={item.alt}
              onClick={() => setZoomed((z) => !z)}
            />
          </div>
          <div className="lightbox-controls">
            <div className="lightbox-btns">
              {multi && (
                <>
                  <button type="button" className="btn small ghost" onClick={prev} aria-label="Previous image">← Prev</button>
                  <button type="button" className="btn small ghost" onClick={next} aria-label="Next image">Next →</button>
                </>
              )}
              <button type="button" className="btn small ghost" aria-pressed={zoomed} onClick={() => setZoomed((z) => !z)}>
                {zoomed ? 'Fit' : 'Zoom'}
              </button>
            </div>
            {downloadMeta && (
              <a className="btn small" href={downloadMeta.href} download={downloadMeta.filename}>
                Download HD
              </a>
            )}
          </div>
          {multi && (
            <div className="lightbox-thumbs" role="group" aria-label="Thumbnails">
              {items.map((it, i) => (
                <button
                  key={it.src}
                  type="button"
                  className={`lightbox-thumb${i === index ? ' active' : ''}`}
                  aria-label={`View ${it.title}`}
                  aria-current={i === index ? 'true' : undefined}
                  onClick={() => { setZoomed(false); onChangeIndex(i) }}
                >
                  <img src={it.src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </dialog>
  )
}
