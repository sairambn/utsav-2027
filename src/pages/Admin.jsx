import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Section from '../components/Section.jsx'
import { CATEGORIES, DEPARTMENTS } from '../data/event.js'
import { calculateFee, formatINR } from '../lib/validation.js'

const titleOf = (id) => CATEGORIES.find((c) => c.id === id)?.title || id

async function api(path, options = {}) {
  const res = await fetch(path, { credentials: 'include', ...options })
  if (res.status === 401) throw new Error('unauthorized')
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.error || `Error ${res.status}`)
  return res.headers.get('content-type')?.includes('json') ? res.json() : res
}

function downloadCsv(rows) {
  const esc = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`
  const header = ['Ref ID', 'Name', 'Register No', 'Department', 'Year', 'Category', 'Entry Type', 'Participants', 'Fee (INR)', 'UTR / Transaction ID', 'Mobile', 'Email', 'Proof URL', 'Submitted']
  const lines = [
    header.map(esc).join(','),
    ...rows.map((r) => {
      const cat = CATEGORIES.find((c) => c.id === r.category)
      const count = 1 + (Array.isArray(r.members) ? r.members.length : 0)
      const fee = r.feeAmount ?? calculateFee(cat, r.entryType, count)?.amount ?? ''
      return [
        r.id, r.name, r.registerNo, r.department, r.year, titleOf(r.category),
        r.entryType, count, fee, r.transactionId || '', r.phone, r.email,
        r.proofUrl || '', r.submittedAt,
      ].map(esc).join(',')
    }),
  ]
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'utsav-2027-registrations.csv'
  a.click()
  URL.revokeObjectURL(url)
}

export default function Admin() {
  const [rows, setRows] = useState(null)
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [q, setQ] = useState('')
  const [catFilter, setCatFilter] = useState('')
  const [deptFilter, setDeptFilter] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [confirmRow, setConfirmRow] = useState(null)
  const dialogRef = useRef(null)

  const load = useCallback(() => {
    setBusy(true)
    return api('/api/admin/registrations')
      .then((d) => { setRows(d.registrations || []); setError('') })
      .catch((e) => { if (e.message === 'unauthorized') setRows(null); else setError(e.message) })
      .finally(() => setBusy(false))
  }, [])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    const el = dialogRef.current
    if (!el) return
    if (confirmRow && !el.open) {
      if (typeof el.showModal === 'function') el.showModal()
      else el.setAttribute('open', '')
    } else if (!confirmRow && el.open) {
      if (typeof el.close === 'function') el.close()
      else el.removeAttribute('open')
    }
  }, [confirmRow])

  const login = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      setPassword('')
      await load()
    } catch (err) {
      setError(err.message === 'unauthorized' ? 'Incorrect password.' : 'Organiser API is unavailable on static hosting. Please manage live entries directly in the Google Sheet.')
    }
  }

  const logout = () => api('/api/admin/logout', { method: 'POST' }).catch(() => {}).finally(() => setRows(null))

  const remove = async (row) => {
    setConfirmRow(null)
    try {
      await api(`/api/admin/registrations/${row.id}`, { method: 'DELETE' })
      setRows((prev) => prev.filter((x) => x.id !== row.id))
    } catch (err) {
      setError(err.message)
    }
  }

  const filtered = useMemo(() => {
    if (!rows) return []
    const needle = q.trim().toLowerCase()
    const list = rows.filter((r) => {
      if (catFilter && r.category !== catFilter) return false
      if (deptFilter && r.department !== deptFilter) return false
      if (!needle) return true
      return [r.id, r.name, r.registerNo, r.department, r.transactionId, r.email, r.phone]
        .some((v) => String(v || '').toLowerCase().includes(needle))
    })
    return [...list].sort((a, b) => {
      if (sortBy === 'name') return String(a.name).localeCompare(String(b.name))
      if (sortBy === 'category') return String(a.category).localeCompare(String(b.category))
      return String(b.submittedAt || '').localeCompare(String(a.submittedAt || ''))
    })
  }, [rows, q, catFilter, deptFilter, sortBy])

  const stats = useMemo(() => {
    const list = rows || []
    let participants = 0
    let fees = 0
    const byCat = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]))
    for (const r of list) {
      const cat = CATEGORIES.find((c) => c.id === r.category)
      const count = 1 + (Array.isArray(r.members) ? r.members.length : 0)
      participants += count
      fees += r.feeAmount ?? calculateFee(cat, r.entryType, count)?.amount ?? 0
      if (byCat[r.category] !== undefined) byCat[r.category] += 1
    }
    return { entries: list.length, participants, fees, byCat }
  }, [rows])

  if (rows === null) {
    return (
      <Section level={1} title="Organiser Sign In" intro="Live UTSAV 2027 registrations are archived in the private dual Google Sheets backend. Sign in here when connected to the local organiser API.">
        <form className="login" onSubmit={login}>
          <div className="field">
            <label htmlFor="admin-pw">Password</label>
            <div className="pw-wrap">
              <input
                id="admin-pw"
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button type="button" className="pw-toggle" onClick={() => setShowPw((v) => !v)}>
                {showPw ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <button type="submit" className="btn">Sign In</button>
        </form>
      </Section>
    )
  }

  return (
    <Section level={1} title="Organiser Dashboard" intro="Manage entries, verify payment references and export CSV rosters.">
      <div className="kpi-grid">
        <div className="kpi"><span>Entries</span><strong>{stats.entries}</strong></div>
        <div className="kpi"><span>Participants</span><strong>{stats.participants}</strong></div>
        <div className="kpi"><span>Est. Fees</span><strong>{formatINR(stats.fees)}</strong></div>
        <div className="kpi"><span>Shown</span><strong>{filtered.length}</strong></div>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Entries by Category</h2>
        <div className="breakdown">
          {CATEGORIES.map((c) => {
            const count = stats.byCat[c.id] || 0
            const pct = stats.entries ? Math.round((count / stats.entries) * 100) : 0
            return (
              <div key={c.id}>
                <div className="bar-head"><span>{c.title}</span><strong>{count} ({pct}%)</strong></div>
                <div className="bar-track"><div className="bar-fill" style={{ width: `${pct}%` }} /></div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="toolbar no-print">
        <div className="search-wrap">
          <input placeholder="Search name, register no, UTR…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search entries" />
          {q && <button type="button" className="search-clear" onClick={() => setQ('')} aria-label="Clear search">✕</button>}
        </div>
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} aria-label="Filter category">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
        <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} aria-label="Filter department">
          <option value="">All depts</option>
          {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort entries">
          <option value="newest">Newest</option>
          <option value="name">Name</option>
          <option value="category">Category</option>
        </select>
        <button type="button" className="btn small ghost" onClick={() => load()} disabled={busy}>Refresh</button>
        <button type="button" className="btn small" onClick={() => downloadCsv(filtered)}>Export CSV</button>
        <button type="button" className="btn small ghost" onClick={() => window.print()}>Print</button>
        <button type="button" className="btn small ghost" onClick={logout}>Sign Out</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th className="sticky-col">Ref ID</th>
              <th>Student</th>
              <th>Dept / Yr</th>
              <th>Category</th>
              <th>Entry</th>
              <th>Fee / UTR</th>
              <th>Contact</th>
              <th className="no-print">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => {
              const cat = CATEGORIES.find((c) => c.id === r.category)
              const count = 1 + (Array.isArray(r.members) ? r.members.length : 0)
              const fee = r.feeAmount ?? calculateFee(cat, r.entryType, count)?.amount ?? null
              return (
                <tr key={r.id}>
                  <td className="sticky-col ref-pill">{r.id}</td>
                  <td><strong>{r.name}</strong><br /><span className="meta">{r.registerNo}</span></td>
                  <td>{r.department} · Yr {r.year}</td>
                  <td>{titleOf(r.category)}</td>
                  <td>
                    <span className={`badge ${r.entryType === 'team' ? 'pair' : 'individual'}`}>
                      {r.entryType === 'team' ? `Team (${count})` : 'Solo'}
                    </span>
                  </td>
                  <td>
                    {fee !== null ? formatINR(fee) : '—'}
                    {r.transactionId && <><br /><span className="meta">{r.transactionId}</span></>}
                    {r.proofUrl && <><br /><a href={r.proofUrl} target="_blank" rel="noopener noreferrer">Proof</a></>}
                  </td>
                  <td>{r.phone}<br /><span className="meta">{r.email}</span></td>
                  <td className="no-print">
                    <button type="button" className="btn small danger" onClick={() => setConfirmRow(r)}>Delete</button>
                  </td>
                </tr>
              )
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="meta" style={{ textAlign: 'center', padding: '2rem' }}>No matching registrations found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <dialog ref={dialogRef} className="confirm-dialog" onClose={() => setConfirmRow(null)}>
        {confirmRow && (
          <div className="confirm-body">
            <h2>Delete entry {confirmRow.id}?</h2>
            <p>Remove <strong>{confirmRow.name}</strong> ({confirmRow.registerNo}) from {titleOf(confirmRow.category)}?</p>
            <div className="actions">
              <button type="button" className="btn danger" onClick={() => remove(confirmRow)}>Delete</button>
              <button type="button" className="btn ghost" onClick={() => setConfirmRow(null)}>Cancel</button>
            </div>
          </div>
        )}
      </dialog>
    </Section>
  )
}
