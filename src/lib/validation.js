// Shared by the browser and the server, so both enforce the same rules.
import { CATEGORIES, DEPARTMENTS, YEARS, EVENT } from '../data/event.js'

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

/** Returns { field: message }. An empty object means the form is valid. */
export function validate(form) {
  const errors = {}
  if (form.name.trim().length < 2) errors.name = 'Enter your full name.'
  if (!/^[A-Za-z0-9]{5,20}$/.test(form.registerNo.trim())) errors.registerNo = 'Use 5–20 letters or digits (no spaces).'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) errors.email = 'Enter a valid email address.'
  if (!/^[6-9]\d{9}$/.test(cleanPhone(form.phone))) errors.phone = 'Enter a 10-digit Indian mobile number.'
  if (!DEPARTMENTS.includes(form.department)) errors.department = 'Choose your department.'
  if (!YEARS.includes(form.year)) errors.year = 'Choose your year.'

  const category = CATEGORIES.find((c) => c.id === form.category)
  if (!category) {
    errors.category = 'Choose a competition category.'
  } else {
    const entryType = effectiveEntryType(category, form.entryType)
    const names = form.members.map((m) => m.trim())
    const size = names.length + 1 // team leader included

    if (category.mode === 'individual') {
      if (names.length > 0) errors.members = 'This category is for individual participation only.'
    } else if (category.mode === 'pair') {
      if (size !== 2) {
        errors.members = 'Best Traditional Couple requires exactly one pair (you and 1 partner).'
      } else if (names[0].length < 2) {
        errors.members = 'Enter your partner’s full name.'
      }
    } else if (entryType === 'individual') {
      if (names.length > 0) errors.members = 'Switch to Team entry to add team members.'
    } else {
      if (size < 2 || size > category.max) {
        errors.members = `Team entries need 2–${category.max} participants, including you.`
      } else if (names.some((n) => n.length < 2)) {
        errors.members = 'Enter a name for every team member, or remove the empty row.'
      }
    }
  }

  if (!form.consent) errors.consent = 'Please accept the rules to continue.'
  return errors
}

const text = (v, max) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, max) : '')
const multilineText = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

/** Turns untrusted input into a form with the expected fields and types only. */
export function normalize(input) {
  const d = input && typeof input === 'object' ? input : {}
  const categoryId = text(d.category, 40)
  const category = CATEGORIES.find((c) => c.id === categoryId)
  const entryType = effectiveEntryType(category, text(d.entryType, 20).toLowerCase())
  const rawMembers = Array.isArray(d.members) ? d.members.slice(0, 20).map((m) => text(m, 80)) : []

  return {
    name: text(d.name, 80),
    registerNo: text(d.registerNo, 21).toUpperCase().replace(/\s+/g, ''),
    email: text(d.email, 120).toLowerCase(),
    phone: cleanPhone(typeof d.phone === 'string' ? d.phone : ''),
    department: text(d.department, 40),
    year: text(d.year, 5),
    category: categoryId,
    entryType,
    members: entryType === 'individual' ? rawMembers.filter(Boolean) : rawMembers,
    transactionId: text(d.transactionId, 60).toUpperCase(),
    notes: multilineText(d.notes, 500),
    consent: d.consent === true,
  }
}
