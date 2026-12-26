// Shared by the browser and the server so both enforce the exact same rules.
import { CATEGORIES, DEPARTMENTS, FEES, YEARS, EVENT } from '../data/event.js'

export const emptyForm = () => ({
  name: '',
  registerNo: '',
  email: '',
  phone: '',
  department: '',
  year: '',
  category: '',
  entryType: 'individual',
  members: [],
  transactionId: '',
  notes: '',
  consent: false,
})

export function isClosed(event = EVENT, now = Date.now()) {
  if (!event.registrationOpen) return true
  return Boolean(event.registrationDeadline) && now > Date.parse(event.registrationDeadline)
}

/** Strips formatting from an Indian mobile number (+91, spaces, hyphens). */
export function cleanPhone(raw) {
  if (typeof raw !== 'string') return ''
  const digits = raw.replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2)
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1)
  return digits
}

/** Resolves effective entry type from the chosen category and user choice. */
export function effectiveEntryType(category, requested) {
  if (!category) return requested === 'team' ? 'team' : 'individual'
  if (category.mode === 'individual') return 'individual'
  if (category.mode === 'pair') return 'team'
  return requested === 'team' ? 'team' : 'individual'
}

/** Calculates exact registration fee based on category, entryType, and total participant count. */
export function calculateFee(category, entryType, participantCount = 1) {
  if (!category) return null
  if (category.mode === 'individual') {
    return { amount: FEES.solo, label: 'Solo Ramp Walk', formula: '1 participant' }
  }
  if (category.mode === 'pair') {
    return { amount: FEES.couple, label: 'Couple Ramp Walk', formula: 'One pair (2 participants)' }
  }
  if (entryType === 'team') {
    const safeCount = Number.isFinite(participantCount) ? Math.round(participantCount) : (category.teamMin || FEES.groupMin)
    const count = Math.max(category.teamMin || FEES.groupMin, Math.min(category.max || FEES.groupMax, safeCount))
    return {
      amount: count * FEES.groupPerHead,
      label: `Group Ramp Walk (${count} participants)`,
      formula: `${count} × ₹${FEES.groupPerHead} per head`,
    }
  }
  return { amount: FEES.solo, label: 'Solo Ramp Walk', formula: '1 participant' }
}

/** Format Indian rupee amount cleanly, e.g. ₹1,400 */
export function formatINR(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return ''
  return `₹${amount.toLocaleString('en-IN')}`
}

/** Returns { field: message } in DOM visual order. An empty object means the form is valid. */
export function validate(form) {
  const errors = {}
  const regNo = String(form.registerNo || '').replace(/\s+/g, '').toUpperCase()

  if (String(form.name || '').trim().length < 2) errors.name = 'Enter your full name.'
  if (!/^[A-Za-z0-9]{5,20}$/.test(regNo)) errors.registerNo = 'Use 5–20 letters or digits (no spaces).'
  if (!DEPARTMENTS.includes(form.department)) errors.department = 'Choose your department.'
  if (!YEARS.includes(form.year)) errors.year = 'Choose your year.'
  if (!/^[6-9]\d{9}$/.test(cleanPhone(String(form.phone || '')))) errors.phone = 'Enter a 10-digit Indian mobile number.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(form.email || '').trim())) errors.email = 'Enter a valid email address.'

  const category = CATEGORIES.find((c) => c.id === form.category)
  if (!category) {
    errors.category = 'Choose a competition category.'
  } else {
    const entryType = effectiveEntryType(category, form.entryType)
    const names = Array.isArray(form.members) ? form.members.map((m) => String(m || '').trim()) : []
    const size = names.length + 1

    if (category.mode === 'individual') {
      if (names.length > 0) errors.members = 'This category is for solo participation only.'
    } else if (category.mode === 'pair') {
      if (size !== 2) {
        errors.members = 'Best Traditional Couple requires exactly one pair (you and 1 partner).'
      } else if (names[0].length < 2) {
        errors.members = 'Enter your partner’s full name.'
      }
    } else if (entryType === 'individual') {
      if (names.length > 0) errors.members = 'Switch to Group entry to add team members.'
    } else {
      const teamMin = category.teamMin || FEES.groupMin
      if (size < teamMin || size > category.max) {
        errors.members = `Group entries need ${teamMin}–${category.max} participants, including you (₹${FEES.groupPerHead} per head).`
      } else if (names.some((n) => n.length < 2)) {
        errors.members = 'Enter a name for every group member, or remove the extra row.'
      }
    }
  }

  const txn = String(form.transactionId || '').trim()
  if (txn && !/^[A-Za-z0-9\-/_ ]{6,60}$/.test(txn)) {
    errors.transactionId = 'Enter a valid UTR / transaction reference (6–60 characters).'
  }

  if (!form.consent) errors.consent = 'Please accept the rules to continue.'
  return errors
}

const text = (v, max) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, max) : '')
const multilineText = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

/** Turns untrusted input into a form with expected fields and types only. */
export function normalize(input) {
  const d = input && typeof input === 'object' ? input : {}
  const categoryId = text(d.category, 40)
  const category = CATEGORIES.find((c) => c.id === categoryId)
  const entryType = effectiveEntryType(category, text(d.entryType, 20).toLowerCase())
  const rawMembers = Array.isArray(d.members) ? d.members.slice(0, 20).map((m) => text(m, 80)).filter(Boolean) : []
  const cleanedReg = typeof d.registerNo === 'string' ? d.registerNo.replace(/\s+/g, '').toUpperCase().slice(0, 20) : ''

  return {
    name: text(d.name, 80),
    registerNo: cleanedReg,
    email: text(d.email, 120).toLowerCase(),
    phone: cleanPhone(typeof d.phone === 'string' ? d.phone : ''),
    department: text(d.department, 40),
    year: text(d.year, 5),
    category: categoryId,
    entryType,
    members: entryType === 'individual' ? [] : rawMembers,
    transactionId: text(d.transactionId, 60).toUpperCase(),
    notes: multilineText(d.notes, 500),
    consent: d.consent === true,
  }
}
