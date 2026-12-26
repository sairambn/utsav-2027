import { EVENT } from '../data/event.js'
import { emptyForm, normalize } from './validation.js'

export * from './validation.js'

// Order: your own URL from .env, else the bundled server. A file opened from disk has no server.
export const ENDPOINT =
  import.meta.env.VITE_REGISTRATION_ENDPOINT ||
  (typeof location !== 'undefined' && location.protocol.startsWith('http') ? '/api/registrations' : '')
export const DRAFT_KEY = 'utsav2k27:draft'

export async function submitRegistration(form, endpoint = ENDPOINT, fetcher = fetch, paymentProof = null) {
  if (!endpoint) throw new Error('No registration server is configured.')
  const payload = normalize(form)
  const res = await fetcher(endpoint, {
    method: 'POST',
    // text/plain avoids a CORS preflight, which Google Apps Script cannot answer.
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ ...payload, paymentProof, event: EVENT.name, submittedAt: new Date().toISOString() }),
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    if (res.status === 404 && endpoint === '/api/registrations') {
      throw new Error('Online registration backend is not connected on this static deployment yet. Your draft is saved — please coordinate with your department coordinator.')
    }
    throw new Error(data?.error || `Server replied with status ${res.status}.`)
  }
  if (!data || data.ok !== true) throw new Error(data?.error || 'The server did not confirm the entry.')
  return data
}

export const storage = {
  load() {
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY))
      return saved && typeof saved === 'object' ? { ...emptyForm(), ...saved } : emptyForm()
    } catch {
      return emptyForm()
    }
  },
  hasDraft() {
    try { return Boolean(localStorage.getItem(DRAFT_KEY)) }
    catch { return false }
  },
  save(form) {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(form)); return true }
    catch { return false }
  },
  clear() {
    try { localStorage.removeItem(DRAFT_KEY) } catch { /* storage unavailable */ }
  },
}
