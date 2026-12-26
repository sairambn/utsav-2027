import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Section from '../components/Section.jsx'
import PaymentDetailsCard from '../components/PaymentDetailsCard.jsx'
import { CategoryIcon, CornerFiligree, LotusMark } from '../components/Ornament.jsx'
import { useClipboard } from '../hooks/useClipboard.js'
import { useToast } from '../context/ToastContext.jsx'
import { CATEGORIES, DEPARTMENTS, EVENT, FEES, YEARS, categoryModeLabel } from '../data/event.js'
import {
  ENDPOINT,
  calculateFee,
  effectiveEntryType,
  emptyForm,
  formatINR,
  isClosed,
  normalize,
  storage,
  submitRegistration,
  validate,
} from '../lib/registration.js'

function Field({ id, label, required = false, error, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {required && <span className="req" aria-hidden="true">*</span>}
      </label>
      {children}
      {error && <p className="error" id={`${id}-error`}>{error}</p>}
    </div>
  )
}

function adaptForCategory(prev, categoryId) {
  const cat = CATEGORIES.find((c) => c.id === categoryId)
  if (!cat) return { ...prev, category: categoryId }
  if (cat.mode === 'individual') {
    return { ...prev, category: categoryId, entryType: 'individual', members: [] }
  }
  if (cat.mode === 'pair') {
    const partner = prev.members[0] || ''
    return { ...prev, category: categoryId, entryType: 'team', members: [partner] }
  }
  const minOthers = (cat.teamMin || FEES.groupMin) - 1 // 6 others => 7 total
  const maxOthers = cat.max - 1                        // 8 others => 9 total
  const nextType = prev.entryType === 'team' ? 'team' : 'individual'
  let nextMembers = []
  if (nextType === 'team') {
    const kept = prev.members.slice(0, maxOthers)
    nextMembers = kept.length >= minOthers
      ? kept
      : [...kept, ...Array(minOthers - kept.length).fill('')]
  }
  return { ...prev, category: categoryId, entryType: nextType, members: nextMembers }
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Could not read the payment screenshot. Please choose it again.'))
    reader.readAsDataURL(file)
  })
}

function hasAnyInput(form) {
  return Boolean(
    form.name || form.registerNo || form.email || form.phone ||
    form.department || form.year || form.category || form.notes ||
    form.members.some(Boolean),
  )
}

export default function Register() {
  const [params] = useSearchParams()
  const receiptRef = useRef(null)
  const addMemberRef = useRef(null)
  const [form, setForm] = useState(() => {
    const draft = storage.load()
    const picked = params.get('category')
    return picked && CATEGORIES.some((c) => c.id === picked)
      ? adaptForCategory(draft, picked)
      : draft
  })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState({ type: 'idle', message: '' })
  const [receipt, setReceipt] = useState(null)
  const [paymentProof, setPaymentProof] = useState(null)
  const [confirmClear, setConfirmClear] = useState(false)
  const { copy, copied } = useClipboard(2000)
  const { showToast } = useToast()

  useEffect(() => {
    const picked = params.get('category')
    if (picked && CATEGORIES.some((c) => c.id === picked)) {
      setForm((prev) => (prev.category === picked ? prev : adaptForCategory(prev, picked)))
      setErrors((e) => ({ ...e, category: undefined, members: undefined }))
    }
  }, [params])

  useEffect(() => {
    if (status.type !== 'done' && !receipt) {
      if (hasAnyInput(form)) storage.save(form)
    }
  }, [form, status.type, receipt])

  useEffect(() => {
    if (receipt) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      receiptRef.current?.focus({ preventScroll: true })
    }
  }, [receipt])

  if (isClosed()) {
    return (
      <Section level={1} title="Registration Closed" intro={`Registrations for ${EVENT.officialName} are now closed.`} />
    )
  }

  const category = CATEGORIES.find((c) => c.id === form.category)
  const entryType = effectiveEntryType(category, form.entryType)
  const isPair = category?.mode === 'pair'
  const isIndividualOnly = category?.mode === 'individual'
  const showMembers = Boolean(category && (isPair || (category.mode === 'both' && entryType === 'team')))
  const minOtherMembers = isPair ? 1 : (category?.teamMin || FEES.groupMin) - 1
  const participantTotal = showMembers ? 1 + form.members.length : 1
  const liveFee = calculateFee(category, entryType, participantTotal)

  // Team-aware live 4-step completion tracking
  const step1Done = Boolean(form.name.trim() && form.registerNo.trim() && form.department && form.year && form.phone.trim() && form.email.trim())
  const filledMembers = form.members.filter((m) => m.trim().length >= 2)
  const membersSatisfied = !showMembers || (isPair ? filledMembers.length === 1 : filledMembers.length >= minOtherMembers)
  const step2Done = Boolean(category && membersSatisfied)
  const step3Done = Boolean(form.transactionId.trim() && paymentProof)
  const step4Done = Boolean(form.consent)
  const totalSlots = showMembers ? 9 : 8
  const filledSlots =
    [form.name, form.registerNo, form.department, form.year, form.phone, form.email, form.category].filter((v) => String(v || '').trim()).length +
    (showMembers && membersSatisfied ? 1 : 0) +
    (form.consent ? 1 : 0)
  const completionPct = Math.round((filledSlots / totalSlots) * 100)

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
    if (confirmClear) setConfirmClear(false)
  }

  const validateField = (key) => {
    const found = validate({ ...form, entryType })
    setErrors((e) => ({ ...e, [key]: found[key] }))
  }

  const onCategoryChange = (value) => {
    setForm((f) => adaptForCategory(f, value))
    setErrors((e) => ({ ...e, category: undefined, members: undefined }))
  }

  const onEntryTypeChange = (nextType) => {
    if (isIndividualOnly || isPair) return
    const minOthers = (category?.teamMin || FEES.groupMin) - 1
    setForm((f) => {
      if (nextType !== 'team') return { ...f, entryType: 'individual', members: [] }
      const kept = f.members.slice(0, (category?.max || FEES.groupMax) - 1)
      const members = kept.length >= minOthers
        ? kept
        : [...kept, ...Array(minOthers - kept.length).fill('')]
      return { ...f, entryType: 'team', members }
    })
    setErrors((e) => ({ ...e, members: undefined }))
  }

  const removeMember = (idx) => {
    set('members', form.members.filter((_, j) => j !== idx))
    setTimeout(() => {
      const target = document.getElementById(`member-input-${Math.max(0, idx - 1)}`) || addMemberRef.current
      target?.focus()
    }, 0)
  }

  const clearDraft = () => {
    storage.clear()
    setForm(emptyForm())
    setPaymentProof(null)
    setErrors({})
    setConfirmClear(false)
    setStatus({ type: 'idle', message: '' })
  }

  const bind = (key) => ({
    id: key,
    name: key,
    value: form[key],
    onChange: (e) => set(key, e.target.value),
    onBlur: () => { if (String(form[key] || '').trim()) validateField(key) },
    'aria-invalid': Boolean(errors[key]),
    'aria-describedby': errors[key] ? `${key}-error` : undefined,
  })

  async function copyRef(refId) {
    const ok = await copy(refId)
    showToast(ok ? 'Reference ID copied!' : 'Could not copy Reference ID automatically.')
  }

  async function onSubmit(e) {
    e.preventDefault()
    const candidate = { ...form, entryType }
    const found = validate(candidate)
    if (!paymentProof) found.paymentProof = 'Upload your payment screenshot to continue.'
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      const target = document.getElementById(first)
      target?.focus()
      target?.scrollIntoView?.({ block: 'center', behavior: 'smooth' })
      return setStatus({ type: 'error', message: 'Please review the highlighted fields before submitting.' })
    }

    const cleaned = normalize(candidate)
    if (!ENDPOINT) {
      const saved = storage.save(cleaned)
      return setStatus({
        type: 'error',
        message: `Online registration is not connected yet, so your entry has NOT been sent. ${saved ? 'A draft is saved on this device.' : 'This browser could not save a draft.'}`,
      })
    }

    setStatus({ type: 'sending', message: 'Submitting your registration…' })
    try {
      const paymentProofData = await fileToDataUrl(paymentProof)
      const res = await submitRegistration(cleaned, ENDPOINT, fetch, {
        name: paymentProof.name,
        type: paymentProof.type,
        dataUrl: paymentProofData,
      })
      storage.clear()
      setReceipt({
        id: res.id || '',
        ...cleaned,
        categoryTitle: category?.title || cleaned.category,
        fee: calculateFee(category, cleaned.entryType, 1 + cleaned.members.length),
        submittedAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }),
      })
      setForm(emptyForm())
      setPaymentProof(null)
      setStatus({ type: 'done', message: 'Registration received successfully.' })
    } catch (err) {
      setStatus({
        type: 'error',
        message: `Your entry was not confirmed. ${err.message} Your details are still here, so you can try again.`,
      })
    }
  }

  if (receipt) {
    return (
      <Section
        level={1}
        title="Entry Pass Confirmed"
        intro={`Thank you for registering for ${EVENT.officialName}! Save or print this digital entry pass for your records.`}
      >
        <div ref={receiptRef} tabIndex={-1} className="card pass-ticket" role="status">
          <CornerFiligree />
          <div className="receipt-head">
            <div className="receipt-badge" aria-hidden="true">✓</div>
            <p className="eyebrow" style={{ marginBottom: '0.25rem' }}>{EVENT.officialName} · Digital Entry Pass</p>
            <h2 style={{ margin: '0 0 0.3rem', fontSize: '1.55rem' }}>{receipt.categoryTitle}</h2>
            <p className="meta" style={{ margin: 0 }}>{EVENT.dateLabel} · {EVENT.host}, {EVENT.college}</p>
            {receipt.id && (
              <div className="ref-box">
                <span>{receipt.id}</span>
                <button
                  type="button"
                  className="btn small ghost no-print copy-btn"
                  onClick={() => copyRef(receipt.id)}
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            )}
          </div>

          <dl className="receipt-grid">
            <div><dt>Student Name</dt><dd>{receipt.name}</dd></div>
            <div><dt>Register Number</dt><dd>{receipt.registerNo}</dd></div>
            <div><dt>Department &amp; Year</dt><dd>{receipt.department} · Year {receipt.year}</dd></div>
            <div><dt>Mobile Number</dt><dd>{receipt.phone}</dd></div>
            <div><dt>Email</dt><dd>{receipt.email}</dd></div>
            <div><dt>Entry Type</dt><dd>{receipt.entryType === 'team' ? `${receipt.members.length === 1 ? 'Couple' : 'Group'} (${1 + receipt.members.length} participants)` : 'Solo (1 participant)'}</dd></div>
            {receipt.fee && (
              <div><dt>Registration Fee</dt><dd>{formatINR(receipt.fee.amount)} ({receipt.fee.formula})</dd></div>
            )}
            {receipt.members.length > 0 && (
              <div style={{ gridColumn: '1 / -1' }}>
                <dt>Team Members / Partner</dt>
                <dd>{receipt.members.join(', ')}</dd>
              </div>
            )}
            {receipt.transactionId && (
              <div><dt>Transaction ID / UTR</dt><dd>{receipt.transactionId}</dd></div>
            )}
            {receipt.notes && (
              <div style={{ gridColumn: '1 / -1' }}>
                <dt>Theme / Music Notes</dt>
                <dd>{receipt.notes}</dd>
              </div>
            )}
            <div><dt>Submitted</dt><dd>{receipt.submittedAt}</dd></div>
            <div><dt>Next Step</dt><dd>Watch for SAC briefing &amp; rehearsal updates</dd></div>
          </dl>

          <div className="actions no-print">
            <button type="button" className="btn" onClick={() => window.print()}>Print Entry Pass</button>
            <button
              type="button"
              className="btn ghost"
              onClick={() => { setReceipt(null); setStatus({ type: 'idle', message: '' }) }}
            >
              Register Another Entry
            </button>
          </div>
        </div>
      </Section>
    )
  }

  return (
    <Section
      level={1}
      title="Participant Registration"
      intro={`Register for ${EVENT.officialName} (${EVENT.dateLabel}). For team or pair entries, the team leader submits once with all member names.`}
    >
      {!ENDPOINT && (
        <p className="note">Preview mode: entries are not sent to the organisers yet.</p>
      )}

      <div className="step-rail step-rail-4 no-print" aria-label="Registration progress">
        <div className={`step-pill${step1Done ? ' done' : ' active'}`}>
          <span>{step1Done ? '✓' : '1'}</span>
          <strong>Student</strong>
        </div>
        <div className={`step-pill${step2Done ? ' done' : step1Done ? ' active' : ''}`}>
          <span>{step2Done ? '✓' : '2'}</span>
          <strong>Category</strong>
        </div>
        <div className={`step-pill${step3Done ? ' done' : step2Done ? ' active' : ''}`}>
          <span>{step3Done ? '✓' : '3'}</span>
          <strong>Payment (optional)</strong>
        </div>
        <div className={`step-pill${step4Done ? ' done' : (step2Done ? ' active' : '')}`}>
          <span>{step4Done ? '✓' : '4'}</span>
          <strong>Confirm</strong>
        </div>
      </div>

      {hasAnyInput(form) && (
        <div className="draft-banner no-print">
          <span>
            {confirmClear ? 'Clear all saved details from this device?' : 'A draft of your details is auto-saved on this device.'}
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {confirmClear ? (
              <>
                <button type="button" className="btn small danger" onClick={clearDraft}>Yes, clear</button>
                <button type="button" className="btn small ghost" onClick={() => setConfirmClear(false)}>Cancel</button>
              </>
            ) : (
              <button type="button" className="btn small ghost" onClick={() => setConfirmClear(true)}>Clear draft</button>
            )}
          </div>
        </div>
      )}

      <div className="reg-layout">
        <form className="form card" onSubmit={onSubmit} noValidate>
          <p className="form-section-title">1. Student Details</p>

          <Field id="name" label="Student Name" required error={errors.name}>
            <input {...bind('name')} autoComplete="name" maxLength={80} placeholder="Full name as in college records" />
          </Field>

          <Field id="registerNo" label="Register Number" required error={errors.registerNo}>
            <input {...bind('registerNo')} maxLength={20} placeholder="e.g. 310823104001" style={{ textTransform: 'uppercase' }} />
          </Field>

          <Field id="department" label="Department" required error={errors.department}>
            <select {...bind('department')}>
              <option value="">Select department</option>
              {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </Field>

          <Field id="year" label="Year of Study" required error={errors.year}>
            <select {...bind('year')}>
              <option value="">Select year</option>
              {YEARS.map((y) => <option key={y} value={y}>Year {y}</option>)}
            </select>
          </Field>

          <Field id="phone" label="Mobile Number" required error={errors.phone}>
            <input {...bind('phone')} type="tel" inputMode="numeric" maxLength={18} autoComplete="tel" placeholder="10-digit mobile number" />
          </Field>

          <Field id="email" label="Email Address" required error={errors.email}>
            <input {...bind('email')} type="email" autoComplete="email" placeholder="student@example.com" />
          </Field>

          <p className="form-section-title">2. Competition Entry</p>

          <div className="wide">
            <Field id="category" label="Competition Category" required error={errors.category}>
              <select
                id="category"
                name="category"
                value={form.category}
                onChange={(e) => onCategoryChange(e.target.value)}
                aria-invalid={Boolean(errors.category)}
                aria-describedby={errors.category ? 'category-error' : undefined}
              >
                <option value="">Select a category</option>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.number}. {c.title}</option>
                ))}
              </select>
            </Field>
            <div className="quick-cats no-print" role="group" aria-label="Quick pick competition category">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={form.category === c.id}
                  className={`quick-cat-pill${form.category === c.id ? ' active' : ''}`}
                  onClick={() => onCategoryChange(c.id)}
                >
                  <CategoryIcon id={c.id} size={16} />
                  <span>{c.title}</span>
                </button>
              ))}
            </div>
            {category && (
              <div className="category-hint">
                <strong>{category.title}</strong> ({categoryModeLabel(category)}) — {category.text}
              </div>
            )}
          </div>

          <div className="wide">
            <div className="field">
              <span id="entry-type-label" className="field-label">
                Individual / Team <span className="req" aria-hidden="true">*</span>
              </span>
              <div className="segmented" role="radiogroup" aria-labelledby="entry-type-label">
                <label className={`seg-option${entryType === 'individual' ? ' active' : ''}${isPair ? ' disabled' : ''}`}>
                  <input
                    type="radio"
                    name="entryType"
                    value="individual"
                    checked={entryType === 'individual'}
                    disabled={isPair}
                    onChange={() => onEntryTypeChange('individual')}
                  />
                  Individual / Solo (₹{FEES.solo})
                </label>
                <label className={`seg-option${entryType === 'team' ? ' active' : ''}${isIndividualOnly ? ' disabled' : ''}`}>
                  <input
                    type="radio"
                    name="entryType"
                    value="team"
                    checked={entryType === 'team'}
                    disabled={isIndividualOnly}
                    onChange={() => onEntryTypeChange('team')}
                  />
                  {isPair ? `Couple (2) · ₹${FEES.couple}` : `Group (${FEES.groupMin}–${FEES.groupMax}) · ₹${FEES.groupPerHead}/head`}
                </label>
              </div>
            </div>
          </div>

          {showMembers && (
            <fieldset
              className="wide"
              id="members"
              tabIndex={-1}
              aria-describedby={errors.members ? 'members-error' : undefined}
            >
              <legend>
                {isPair
                  ? 'Partner’s Name (excluding you · Couple ₹700)'
                  : `Group Members’ Names (excluding you · ${minOtherMembers}–${category.max - 1} more = ${category.teamMin || FEES.groupMin}–${category.max} total)`}
              </legend>
              {form.members.map((m, i) => (
                <div className="member" key={i}>
                  <span className="member-label">{isPair ? '★' : `${i + 1}.`}</span>
                  <input
                    id={`member-input-${i}`}
                    aria-label={isPair ? 'Partner name' : `Team member ${i + 1} name`}
                    value={m}
                    maxLength={80}
                    placeholder={isPair ? 'Enter partner’s full name' : `Member ${i + 1} full name`}
                    onChange={(e) => set('members', form.members.map((x, j) => (j === i ? e.target.value : x)))}
                  />
                  {!isPair && form.members.length > minOtherMembers && (
                    <button
                      type="button"
                      className="btn ghost small"
                      onClick={() => removeMember(i)}
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              {!isPair && category && form.members.length + 1 < category.max && (
                <button
                  ref={addMemberRef}
                  type="button"
                  className="btn ghost small"
                  onClick={() => set('members', [...form.members, ''])}
                >
                  + Add Member (₹{FEES.groupPerHead} extra)
                </button>
              )}
              {errors.members && <p className="error" id="members-error">{errors.members}</p>}
            </fieldset>
          )}

          <p className="form-section-title">3. Payment Details</p>

          <div className="wide">
            <PaymentDetailsCard fee={liveFee} />
          </div>

          <div className="wide">
            <Field id="transactionId" label="Payment Reference (UTR / Transaction ID)" required error={errors.transactionId}>
              <input
                {...bind('transactionId')}
                maxLength={60}
                placeholder="e.g. UPI transaction ID or bank UTR number"
                style={{ textTransform: 'uppercase' }}
              />
              <p className="meta" style={{ margin: '0.45rem 0 0', lineHeight: 1.55 }}>
                Required — enter your UPI transaction ID or bank UTR number after completing the payment.
              </p>
            </Field>
          </div>

          <div className="wide">
            <Field id="paymentProof" label="Upload Payment Screenshot" required error={errors.paymentProof}>
              <input
                id="paymentProof"
                name="paymentProof"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                required
                aria-invalid={Boolean(errors.paymentProof)}
                aria-describedby={errors.paymentProof ? 'paymentProof-error' : 'payment-proof-help'}
                onChange={(e) => {
                  const file = e.target.files?.[0] || null
                  if (file && !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
                    e.target.value = ''
                    setPaymentProof(null)
                    setErrors((old) => ({ ...old, paymentProof: 'Choose a JPG, PNG, or WEBP image.' }))
                    return
                  }
                  if (file && file.size > 5 * 1024 * 1024) {
                    e.target.value = ''
                    setPaymentProof(null)
                    setErrors((old) => ({ ...old, paymentProof: 'Image must be 5 MB or smaller.' }))
                    return
                  }
                  setPaymentProof(file)
                  setErrors((old) => ({ ...old, paymentProof: undefined }))
                }}
              />
              <p id="payment-proof-help" className="meta" style={{ margin: '0.45rem 0 0', lineHeight: 1.55 }}>
                Required — upload a clear screenshot of your successful payment. Accepted: JPG, PNG, WEBP · Maximum 5 MB.
              </p>
              {paymentProof && <p className="meta" style={{ margin: '0.45rem 0 0' }}>Selected: {paymentProof.name}</p>}
            </Field>
          </div>

          <p className="form-section-title">4. Notes &amp; Declaration</p>

          <div className="wide">
            <Field id="notes" label="State / Region, Theme, or Music Notes (optional)">
              <textarea
                {...bind('notes')}
                rows={3}
                maxLength={500}
                placeholder="Share your costume theme, represented region, or performance notes if helpful."
              />
              <div className="char-count">{form.notes.length} / 500</div>
            </Field>
          </div>

          <div className="wide">
            <label className="check">
              <input
                id="consent"
                type="checkbox"
                checked={form.consent}
                aria-invalid={Boolean(errors.consent)}
                aria-describedby={errors.consent ? 'consent-error' : undefined}
                onChange={(e) => set('consent', e.target.checked)}
              />
              <span>
                I have read the <Link to="/categories">UTSAV 2027 rules &amp; regulations</Link> and agree that the Student Affairs Council (SAC) may use these details to coordinate the event, briefings, and rehearsals.
              </span>
            </label>
            {errors.consent && <p className="error" id="consent-error">{errors.consent}</p>}
          </div>

          <div className="wide center" style={{ marginTop: '0.5rem' }}>
            <button type="submit" className="btn" disabled={status.type === 'sending'}>
              {status.type === 'sending' ? 'Submitting…' : 'Submit Registration'}
            </button>
            <p
              role={status.type === 'error' ? 'alert' : 'status'}
              className={`status-msg${status.type === 'error' ? ' error' : ''}`}
            >
              {status.message}
            </p>
          </div>
        </form>

        <aside className="card reg-preview no-print" aria-label="Live entry summary">
          <CornerFiligree />
          <div className="preview-head">
            <span>Live Entry Preview</span>
            {category ? <CategoryIcon id={category.id} size={20} /> : <LotusMark size={18} />}
          </div>

          <dl className="preview-list">
            <div>
              <dt>Participant</dt>
              <dd>{form.name.trim() || <span className="meta">Your name here</span>}</dd>
            </div>
            <div>
              <dt>Register No. / Dept</dt>
              <dd>
                {form.registerNo.trim() ? form.registerNo.toUpperCase() : '—'}
                {form.department ? ` · ${form.department}` : ''}
                {form.year ? ` (Yr ${form.year})` : ''}
              </dd>
            </div>
            <div>
              <dt>Category</dt>
              <dd>{category ? category.title : <span className="meta">Choose a category</span>}</dd>
            </div>
            <div>
              <dt>Participation</dt>
              <dd>
                <span className={`badge ${entryType === 'team' ? 'pair' : 'individual'}`}>
                  {entryType === 'team'
                    ? (filledMembers.length > 0 ? `Team · ${1 + filledMembers.length} total` : 'Team · Add members')
                    : 'Individual'}
                </span>
              </dd>
            </div>
            <div>
              <dt>Event Date</dt>
              <dd>{EVENT.dateLabel}</dd>
            </div>
            {liveFee && (
              <div>
                <dt>Estimated Fee</dt>
                <dd style={{ color: 'var(--gold-bright)', fontSize: '1.15rem' }}>
                  {formatINR(liveFee.amount)} <span className="meta" style={{ fontSize: '0.78rem', fontWeight: 400 }}>({liveFee.formula})</span>
                </dd>
              </div>
            )}
          </dl>

          <div className="preview-meter">
            <div className="bar-head" style={{ fontSize: '0.8rem', marginBottom: '0.35rem' }}>
              <span>Form Completion</span>
              <span>{completionPct}%</span>
            </div>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${completionPct}%` }} />
            </div>
          </div>
        </aside>
      </div>
    </Section>
  )
}
