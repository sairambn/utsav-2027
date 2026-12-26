import { EVENT } from '../data/event.js'
import { emptyForm, normalize } from './validation.js'

export * from './validation.js'

// Production uses VITE_REGISTRATION_ENDPOINT (dual Google Sheets + Drive Apps Script).
// Local dev uses Vite's /api proxy only when running on localhost.
const isLocalDev = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/i.test(location.hostname)
export const ENDPOINT =
  import.meta.env.VITE_REGISTRATION_ENDPOINT ||
  (isLocalDev ? '/api/registrations' : '')

export const DRAFT_KEY = 'utsav2k27:draft'

export async function submitRegistration(form, endpoint = ENDPOINT, fetcher = fetch, paymentProof = null) {
  if (!endpoint) throw new Error('Online registration is not connected yet.')
  const payload = normalize(form)
  const body = {
    ...payload,
    event: EVENT.name,
    submittedAt: new Date().toISOString(),
  }
  if (paymentProof && paymentProof.dataBase64) {
    body.paymentProof = {
      name: paymentProof.name,
      mimeType: paymentProof.mimeType,
      dataBase64: paymentProof.dataBase64,
    }
  }
  const res = await fetcher(endpoint, {
    method: 'POST',
    // text/plain avoids CORS preflight, which Google Apps Script Web Apps cannot answer.
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(data?.error || `Server replied with status ${res.status}.`)
  }
  if (!data || data.ok !== true) throw new Error(data?.error || 'The server did not confirm the entry.')
  return data
}

export const storage = {
  load() {
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY))
      if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return emptyForm()
      return {
        ...emptyForm(),
        ...saved,
        members: Array.isArray(saved.members) ? saved.members.map((m) => String(m ?? '')) : [],
        consent: saved.consent === true,
      }
    } catch {
      return emptyForm()
    }
  },
  hasDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      if (!raw) return false
      const parsed = JSON.parse(raw)
      return Boolean(parsed && typeof parsed === 'object')
    } catch {
      return false
    }
  },
  save(form) {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(form)); return true }
    catch { return false }
  },
  clear() {
    try { localStorage.removeItem(DRAFT_KEY) } catch { /* storage unavailable */ }
  },
}
