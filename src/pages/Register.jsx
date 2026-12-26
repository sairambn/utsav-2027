import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Section from '../components/Section.jsx'
import PaymentDetailsCard from '../components/PaymentDetailsCard.jsx'
import PaymentProofUpload from '../components/PaymentProofUpload.jsx'
import { CategoryIcon } from '../components/Ornament.jsx'
import { useClipboard } from '../hooks/useClipboard.js'
import { useToast } from '../context/ToastContext.jsx'
import { CATEGORIES, DEPARTMENTS, EVENT, FEES, YEARS, categoryFeeSummary } from '../data/event.js'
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
    return { ...prev, category: categoryId, entryType: 'team', members: [prev.members[0] || ''] }
  }
  const minOthers = (cat.teamMin || FEES.groupMin) - 1
  const maxOthers = cat.max - 1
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

function hasAnyInput(form) {
  return Boolean(
    form.name || form.registerNo || form.email || form.phone ||
    form.department || form.year || form.category || form.transactionId ||
    form.notes || form.consent || form.members.some(Boolean),
  )
}

export default function Register() {
  const [params] = useSearchParams()
  const receiptRef = useRef(null)
  const addMemberRef = useRef(null)
  const [restoredDraft, setRestoredDraft] = useState(() => storage.hasDraft())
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
      if (hasAnyInput(form)) {
        storage.save(form)
      } else {
        storage.clear()
        setRestoredDraft(false)
      }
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
  const filledMembers = form.members.filter((m) => m.trim().length >= 2)
  const liveCount = showMembers ? 1 + form.members.length : 1
  const liveFee = calculateFee(category, entryType, liveCount)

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
    setRestoredDraft(false)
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
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      const target = first === 'category'
        ? document.querySelector('input[name="category"]')
        : document.getElementById(first)
      target?.focus()
      target?.scrollIntoView?.({ block: 'center', behavior: 'smooth' })
      return setStatus({ type: 'error', message: 'Please review the highlighted fields before submitting.' })
    }

    const cleaned = normalize(candidate)
    if (!ENDPOINT) {
      const saved = storage.save(cleaned)
      return setStatus({
        type: 'error',
        message: `Online registration is not connected yet, so your entry has NOT been sent. ${saved ? 'Your draft is saved on this device.' : 'Please contact a coordinator.'}`,
      })
    }

    setStatus({ type: 'sending', message: paymentProof ? 'Uploading payment proof & submitting…' : 'Submitting your registration…' })
    try {
      const res = await submitRegistration(cleaned, ENDPOINT, fetch, paymentProof)
      storage.clear()
      setRestoredDraft(false)
      setReceipt({
        id: res.id || '',
        ...cleaned,
        categoryTitle: category?.title || cleaned.category,
        fee: calculateFee(category, cleaned.entryType, 1 + cleaned.members.length),
        proofAttempted: Boolean(paymentProof),
        proofSaved: Boolean(res.proofSaved),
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
    const refLabel = receipt.id || receipt.registerNo
    const entryLabel = receipt.entryType === 'team'
      ? `${receipt.members.length === 1 ? 'Couple' : 'Group'} (${1 + receipt.members.length} participants)`
      : 'Solo (1 participant)'
    const waText = [
      `*${EVENT.officialName} — Entry Pass*`,
      `Ref: ${refLabel}`,
      `Category: ${receipt.categoryTitle}`,
      `Participant: ${receipt.name} (${receipt.registerNo})`,
      `Dept: ${receipt.department} · Year ${receipt.year}`,
      `Entry: ${entryLabel}`,
      receipt.fee ? `Fee: ${formatINR(receipt.fee.amount)}` : '',
      `Date: ${EVENT.dateLabel}`,
    ].filter(Boolean).join('\n')

    return (
      <Section
        level={1}
        title="Entry Pass Confirmed"
        intro={`You’re registered for ${EVENT.officialName}! Save or print this pass for check-in.`}
      >
        <div ref={receiptRef} tabIndex={-1} className="ticket" data-silk={receipt.category} role="status">
          <div className="ticket-band">
            <span className="badge status-confirmed">Confirmed</span>
            <h2>{receipt.categoryTitle}</h2>
            <p>{EVENT.officialName} · {EVENT.dateLabel} · {EVENT.host}, {EVENT.college}</p>
          </div>

          <div className="ref-box">
            <span>Reference ID</span>
            <strong>{refLabel}</strong>
            <button
              type="button"
              className="btn small ghost no-print"
              onClick={() => copyRef(refLabel)}
            >
              {copied ? 'Copied ✓' : 'Copy'}
            </button>
          </div>

          {receipt.proofAttempted && !receipt.proofSaved && (
            <p className="note" style={{ margin: '1rem 1.75rem 0' }}>
              Your registration is confirmed, but the payment screenshot could not be saved automatically. Please keep it handy and share it with a coordinator during verification.
            </p>
          )}

          <dl className="summary">
            <div><dt>Student Name</dt><dd>{receipt.name}</dd></div>
            <div><dt>Register No.</dt><dd>{receipt.registerNo}</dd></div>
            <div><dt>Dept &amp; Year</dt><dd>{receipt.department} · Year {receipt.year}</dd></div>
            <div><dt>Entry Type</dt><dd>{entryLabel}</dd></div>
            {receipt.members.length > 0 && (
              <div><dt>Team / Partner</dt><dd>{receipt.members.join(', ')}</dd></div>
            )}
            {receipt.fee && (
              <div>
                <dt>Fee{receipt.transactionId ? ' / UTR' : ''}</dt>
                <dd>{formatINR(receipt.fee.amount)}{receipt.transactionId ? ` · ${receipt.transactionId}` : ''}</dd>
              </div>
            )}
            <div><dt>Submitted</dt><dd>{receipt.submittedAt}</dd></div>
          </dl>

          <div className="actions no-print" style={{ padding: '0 1.75rem 1.75rem', marginTop: 0 }}>
            <button type="button" className="btn" onClick={() => window.print()}>Print Entry Pass</button>
            <a
              className="btn ghost"
              href={`https://wa.me/?text=${encodeURIComponent(waText)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Share on WhatsApp
            </a>
            <button
              type="button"
              className="btn ghost"
              onClick={() => { setReceipt(null); setStatus({ type: 'idle', message: '' }) }}
            >
              Register Another
            </button>
          </div>
        </div>
      </Section>
    )
  }

  return (
    <Section
      level={1}
      title="Register"
      intro={`${EVENT.officialName} (${EVENT.dateLabel}) · ${EVENT.feeLabel}. For couple or group entries, the team leader submits once.`}
    >
      {!ENDPOINT && (
        <p className="note" style={{ marginBottom: '1.25rem' }}>
          Preview mode: backend endpoint is not connected yet, so entries are saved only on this device.
        </p>
      )}

      {restoredDraft && (
        <div className="draft-banner no-print">
          <span>{confirmClear ? 'Clear your saved draft from this device?' : 'Restored your saved draft from this device.'}</span>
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
        <form className="form" onSubmit={onSubmit} noValidate>
          <fieldset className="panel">
            <legend>1. Student Details</legend>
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
          </fieldset>

          <fieldset className="panel panel-divider" id="category" tabIndex={-1}>
            <legend>2. Competition</legend>
            <div className="wide">
              <div className="choice-grid" role="radiogroup" aria-label="Competition category">
                {CATEGORIES.map((c) => (
                  <label
                    key={c.id}
                    className={`choice${form.category === c.id ? ' active' : ''}`}
                    data-silk={c.id}
                  >
                    <input
                      type="radio"
                      name="category"
                      value={c.id}
                      checked={form.category === c.id}
                      onChange={() => onCategoryChange(c.id)}
                    />
                    <strong>{c.title}</strong>
                    <span>{categoryFeeSummary(c)}</span>
                  </label>
                ))}
              </div>
              {errors.category && <p className="error" id="category-error">{errors.category}</p>}
            </div>

            {category && (
              <div className="wide">
                <div className="field">
                  <span id="entry-type-label" className="field-label">
                    Entry Type <span className="req" aria-hidden="true">*</span>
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
                      Solo · ₹{FEES.solo}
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
            )}

            {showMembers && (
              <fieldset
                className="wide"
                id="members"
                tabIndex={-1}
                aria-describedby={errors.members ? 'members-error' : undefined}
              >
                <legend>
                  {isPair
                    ? 'Partner’s Name (Couple · ₹700 total)'
                    : `Other Group Members (${minOtherMembers}–${category.max - 1} names, excluding you)`}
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
                      <button type="button" className="btn ghost small" onClick={() => removeMember(i)}>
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
          </fieldset>

          <fieldset className="panel panel-divider">
            <legend>3. Payment &amp; Confirm</legend>
            <div className="wide">
              <PaymentDetailsCard fee={liveFee} />
            </div>
            <div className="wide">
              <p className="hint" style={{ fontSize: '0.94rem' }}>
                Paid already? Enter your Transaction ID / UTR or upload the screenshot below. Otherwise you can complete verification with SAC later.
              </p>
            </div>
            <div className="wide">
              <Field id="transactionId" label="Transaction ID / UTR (optional if paying later)" error={errors.transactionId}>
                <input
                  {...bind('transactionId')}
                  maxLength={60}
                  placeholder="Enter UPI / NEFT / bank reference"
                  style={{ textTransform: 'uppercase' }}
                />
              </Field>
            </div>
            <div className="wide">
              <PaymentProofUpload
                value={paymentProof}
                onChange={setPaymentProof}
                disabled={status.type === 'sending'}
              />
            </div>

            <div className="wide">
              <details className="notes-disclosure">
                <summary>Add costume theme or music notes (optional)</summary>
                <div className="field" style={{ marginTop: '0.65rem' }}>
                  <label htmlFor="notes" className="sr-only">Costume theme or music notes</label>
                  <textarea
                    {...bind('notes')}
                    rows={3}
                    maxLength={500}
                    placeholder="Share your represented region, theme, or stage cue notes."
                  />
                  <div className="char-count">{form.notes.length} / 500</div>
                </div>
              </details>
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
                  I have read the <Link to="/categories">UTSAV 2027 rules &amp; regulations</Link> and agree that SAC may use these details to coordinate the event.
                  <span className="req" aria-hidden="true">*</span>
                </span>
              </label>
              {errors.consent && <p className="error" id="consent-error">{errors.consent}</p>}
            </div>
          </fieldset>

          <div className="form-nav">
            <div className="form-nav-fee" style={{ textAlign: 'left' }}>
              {liveFee ? (
                <>
                  <span>{liveFee.label}</span><br />
                  <strong>{formatINR(liveFee.amount)}</strong>
                </>
              ) : (
                <span>Select a category to see fee</span>
              )}
            </div>
            <button type="submit" className="btn" disabled={status.type === 'sending'}>
              {status.type === 'sending' ? 'Submitting…' : 'Submit Registration'}
            </button>
          </div>
          {status.message && (
            <p
              role={status.type === 'error' ? 'alert' : 'status'}
              className={`status-msg${status.type === 'error' ? ' error' : ''}`}
            >
              {status.message}
            </p>
          )}
        </form>

        <aside className="reg-aside no-print" aria-label="Entry summary">
          <div className="mini-pass" data-silk={category?.id || undefined}>
            {category && <CategoryIcon id={category.id} size={24} />}
            <h2>{category ? category.title : 'Your Entry Pass'}</h2>
            <dl>
              <div>
                <dt>Participant</dt>
                <dd>{form.name.trim() || '—'}</dd>
              </div>
              <div>
                <dt>Dept &amp; Year</dt>
                <dd>
                  {form.department || '—'}
                  {form.year ? ` · Yr ${form.year}` : ''}
                </dd>
              </div>
              <div>
                <dt>Entry</dt>
                <dd>
                  {showMembers
                    ? `${isPair ? 'Couple' : 'Group'} (${filledMembers.length + 1} named)`
                    : 'Solo (1)'}
                </dd>
              </div>
              <div>
                <dt>Fee</dt>
                <dd className="big">{liveFee ? formatINR(liveFee.amount) : '—'}</dd>
              </div>
              <div>
                <dt>Event Date</dt>
                <dd>{EVENT.dateLabel}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </Section>
  )
}
