import { useEffect, useId, useRef, useState } from 'react'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf']
const IMAGE_EXT_RE = /\.(jpe?g|png|webp|heic|heif)$/i
const MAX_RAW_BYTES = 5 * 1024 * 1024
const MAX_PDF_BYTES = 2 * 1024 * 1024
const MAX_COMPRESSED_BYTES = 3 * 1024 * 1024
const MAX_DIM = 1400

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Could not read the selected file.'))
    reader.readAsDataURL(file)
  })
}

async function compressImage(file) {
  const objectUrl = URL.createObjectURL(file)
  try {
    return await new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, MAX_DIM / Math.max(img.naturalWidth || 1, img.naturalHeight || 1))
        const width = Math.max(1, Math.round(img.naturalWidth * scale))
        const height = Math.max(1, Math.round(img.naturalHeight * scale))
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) return reject(new Error('Image compression unavailable in this browser.'))
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, width, height)
        ctx.drawImage(img, 0, 0, width, height)
        const jpegUrl = canvas.toDataURL('image/jpeg', 0.82)
        const base64 = jpegUrl.split(',')[1] || ''
        const approxBytes = Math.round((base64.length * 3) / 4)
        if (approxBytes > MAX_COMPRESSED_BYTES) {
          return reject(new Error('Screenshot is still over 3 MB after compression. Try cropping it slightly.'))
        }
        resolve({
          name: file.name.replace(/\.[^.]+$/, '') + '.jpg',
          mimeType: 'image/jpeg',
          dataBase64: base64,
          size: approxBytes,
          previewUrl: jpegUrl,
          isPdf: false,
        })
      }
      img.onerror = () => reject(new Error('This image format could not be processed. Try a JPG or PNG screenshot.'))
      img.src = objectUrl
    })
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

/**
 * Clean drag-and-drop GPay / UPI payment screenshot uploader styled in Kanchipuram Silk.
 */
export default function PaymentProofUpload({ value, onChange, disabled = false, error }) {
  const inputId = useId()
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [localError, setLocalError] = useState('')

  useEffect(() => {
    if (!value && inputRef.current) inputRef.current.value = ''
  }, [value])

  const shownError = localError || error
  const busy = processing || disabled

  const handleFile = async (file) => {
    if (!file || busy) return
    setLocalError('')

    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
    const isAllowedImage = ALLOWED_TYPES.includes(file.type) || (!file.type && IMAGE_EXT_RE.test(file.name))
    if (!isPdf && !isAllowedImage) {
      setLocalError('Please upload a JPG, PNG, WebP screenshot or PDF receipt.')
      return
    }
    if (file.size > MAX_RAW_BYTES) {
      setLocalError('File is too large. Please upload a file under 5 MB.')
      return
    }
    if (isPdf && file.size > MAX_PDF_BYTES) {
      setLocalError('PDF receipts must be under 2 MB. A screenshot works even faster!')
      return
    }

    setProcessing(true)
    try {
      if (isPdf) {
        const dataUrl = await fileToDataUrl(file)
        const base64 = dataUrl.split(',')[1] || ''
        onChange({
          name: file.name,
          mimeType: 'application/pdf',
          dataBase64: base64,
          size: file.size,
          previewUrl: null,
          isPdf: true,
        })
      } else {
        const compressed = await compressImage(file)
        onChange(compressed)
      }
    } catch (err) {
      setLocalError(err.message || 'Could not process that file. Please try again.')
    } finally {
      setProcessing(false)
    }
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer?.files?.[0])
  }

  return (
    <div className="field">
      <label htmlFor={inputId}>
        Payment Screenshot <span className="meta">(optional · recommended if paid)</span>
      </label>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,application/pdf"
        className="sr-only-input"
        disabled={busy}
        aria-invalid={Boolean(shownError)}
        aria-describedby={shownError ? `${inputId}-error` : `${inputId}-hint`}
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {!value ? (
        <label
          htmlFor={inputId}
          className={`dropzone${dragging ? ' dragging' : ''}${shownError ? ' has-error' : ''}`}
          onDragOver={(e) => { e.preventDefault(); if (!busy) setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <span>
            <strong>{processing ? 'Optimizing screenshot…' : 'Tap to upload GPay / UPI screenshot'}</strong>
            <small id={`${inputId}-hint`}>JPG, PNG, WebP or PDF · Auto-compressed (max 5 MB)</small>
          </span>
        </label>
      ) : (
        <div className="dropzone filled">
          {value.isPdf ? (
            <div className="upload-pdf-thumb" aria-hidden="true">PDF</div>
          ) : (
            <img src={value.previewUrl} alt={`Payment screenshot preview: ${value.name}`} />
          )}
          <span style={{ flex: 1 }}>
            <strong>{value.name}</strong>
            <small>Ready to upload · {formatBytes(value.size)}</small>
          </span>
          <div className="upload-actions">
            <button type="button" className="payment-copy-btn" disabled={busy} onClick={() => inputRef.current?.click()}>
              Replace
            </button>
            <button type="button" className="payment-copy-btn upload-remove-btn" disabled={busy} onClick={() => { setLocalError(''); onChange(null) }}>
              Remove
            </button>
          </div>
        </div>
      )}

      {shownError && <p className="error" id={`${inputId}-error`}>{shownError}</p>}
    </div>
  )
}
