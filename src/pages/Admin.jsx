import { useEffect, useMemo, useRef, useState } from 'react'
import Section from '../components/Section.jsx'
import { CornerFiligree, LotusMark } from '../components/Ornament.jsx'
import { CATEGORIES, DEPARTMENTS } from '../data/event.js'

const titleOf = (id) => CATEGORIES.find((c) => c.id === id)?.title || id

const formatIST = (iso) => {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })
}

export default function Admin() {
  const searchRef = useRef(null)
  const confirmDialog = useRef(null)
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [rows, setRows] = useState(null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [entryType, setEntryType] = useState('')
  const [department, setDepartment] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [pendingDelete, setPendingDelete] = useState(null)

  // Press "/" to quickly jump into the search box while signed in.
  useEffect(() => {
    if (!rows) return undefined
    const onKey = (e) => {
      const tag = document.activeElement?.tagName
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [rows])

  async function api(path, options) {
    const res = await fetch(`/api/admin/${path}`, {
      ...options,
      headers: { Authorization: `Bearer ${encodeURIComponent(password)}` },
    }).catch(() => { throw new Error('Cannot reach the registration server.') })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      throw new Error(data?.error || 'Request failed.')
    }
    return res
  }

  async function run(task) {
    setBusy(true)
    setMessage('')
    try { await task() }
    catch (err) { setMessage(err.message) }
    finally { setBusy(false) }
  }

  const load = () => run(async () => {
    const data = await (await api('registrations')).json().catch(() => null)
    if (!Array.isArray(data?.rows)) throw new Error('Cannot reach the registration server.')
    setRows(data.rows)
  })

  const download = () => run(async () => {
    const url = URL.createObjectURL(await (await api('registrations.csv')).blob())
    Object.assign(document.createElement('a'), { href: url, download: 'utsav-2027-registrations.csv' }).click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  })

  const askDelete = (row) => {
    setPendingDelete(row)
    confirmDialog.current?.showModal()
  }

  const confirmDelete = () => {
    const row = pendingDelete
    confirmDialog.current?.close()
    setPendingDelete(null)
    if (!row) return
    run(async () => {
      await api(`registrations/${row.id}`, { method: 'DELETE' })
      setRows((list) => list.filter((r) => r.id !== row.id))
    })
  }

  const stats = useMemo(() => {
    if (!rows) return null
    const participants = rows.reduce((n, r) => n + 1 + (Array.isArray(r.members) ? r.members.length : 0), 0)
    const teamCount = rows.filter((r) => r.entryType === 'team').length
    const byCategory = CATEGORIES.map((c) => ({
      id: c.id,
      title: c.title,
      count: rows.filter((r) => r.category === c.id).length,
    }))
    const maxCat = Math.max(1, ...byCategory.map((c) => c.count))
    return { total: rows.length, participants, individual: rows.length - teamCount, team: teamCount, byCategory, maxCat }
  }, [rows])

  if (!rows) {
    return (
      <Section level={1} title="Organiser Dashboard" intro="Sign in with the server organiser password to view, filter, and export UTSAV 2027 registrations.">
        <form className="card login" onSubmit={(e) => { e.preventDefault(); load() }}>
          <CornerFiligree />
          <div style={{ display: 'flex', justifyContent: 'center', color: 'var(--gold)' }}>
            <LotusMark size={28} />
          </div>
          <div className="field" style={{ textAlign: 'left' }}>
            <label htmlFor="password">Organiser Password</label>
            <div className="pw-wrap">
              <input
                id="password"
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="pw-toggle"
                onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                {showPw ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
          <button type="submit" className="btn" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign In'}
          </button>
          {message && <p className="error" role="alert">{message}</p>}
        </form>
      </Section>
    )
  }

  const q = query.trim().toLowerCase()
  const shown = rows.filter((r) => {
    const members = Array.isArray(r.members) ? r.members : []
    const type = r.entryType === 'team' ? 'team' : 'individual'
    if (category && r.category !== category) return false
    if (entryType && type !== entryType) return false
    if (department && r.department !== department) return false
    if (!q) return true
    const ref = `u27-${String(r.id).padStart(4, '0')}`
    return [ref, r.name, r.registerNo, r.email, r.phone, r.department, r.notes, ...members]
      .some((v) => String(v || '').toLowerCase().includes(q))
  })

  return (
    <Section level={1} title="UTSAV 2027 Registrations">
      <div className="kpi-grid">
        <div className="kpi"><strong>{stats.total}</strong><span>Total Entries</span></div>
        <div className="kpi"><strong>{stats.participants}</strong><span>Participants</span></div>
        <div className="kpi"><strong>{stats.individual}</strong><span>Individual</span></div>
        <div className="kpi"><strong>{stats.team}</strong><span>Team / Pair</span></div>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <CornerFiligree />
        <h2 style={{ fontSize: '1.05rem', marginBottom: '1rem' }}>Category Breakdown</h2>
        <div className="breakdown">
          {stats.byCategory.map((c) => (
            <div className="bar-row" key={c.id}>
              <div className="bar-head">
                <span>{c.title}</span>
                <span>{c.count}</span>
              </div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${(c.count / stats.maxCat) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="toolbar no-print">
        <div className="search-wrap">
          <input
            ref={searchRef}
            aria-label="Search entries (press slash to focus)"
            placeholder="Search ref, name, reg. no., phone… (/)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button type="button" className="search-clear" aria-label="Clear search" onClick={() => setQuery('')}>✕</button>
          )}
        </div>
        <select aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
        <select aria-label="Filter by entry type" value={entryType} onChange={(e) => setEntryType(e.target.value)}>
          <option value="">All types</option>
          <option value="individual">Individual</option>
          <option value="team">Team / Pair</option>
        </select>
        <select aria-label="Filter by department" value={department} onChange={(e) => setDepartment(e.target.value)}>
          <option value="">All departments</option>
          {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <button type="button" className="btn small" onClick={load} disabled={busy}>Refresh</button>
        <button type="button" className="btn small" onClick={download} disabled={busy}>Download CSV</button>
        <button type="button" className="btn small ghost" onClick={() => window.print()}>Print</button>
        <button type="button" className="btn small ghost" onClick={() => { setRows(null); setPassword('') }}>Sign Out</button>
      </div>

      <p className="meta" style={{ marginBottom: '0.75rem' }}>
        Showing {shown.length} of {rows.length} entries
      </p>
      {message && <p className="error" role="alert" style={{ marginBottom: '0.75rem' }}>{message}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th className="sticky-col">Ref</th>
              <th>Student</th>
              <th>Reg. No.</th>
              <th>Contact</th>
              <th>Dept / Year</th>
              <th>Category</th>
              <th>Type</th>
              <th>Team &amp; Notes</th>
              <th>Submitted</th>
              <th className="no-print">Action</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => {
              const members = Array.isArray(r.members) ? r.members : []
              const type = r.entryType === 'team' ? 'Team' : 'Individual'
              return (
                <tr key={r.id}>
                  <td className="sticky-col"><span className="ref-pill">U27-{String(r.id).padStart(4, '0')}</span></td>
                  <td><strong>{r.name}</strong></td>
                  <td>{r.registerNo}</td>
                  <td>{r.phone}<br /><span className="meta">{r.email}</span></td>
                  <td>{r.department}<br /><span className="meta">Year {r.year}</span></td>
                  <td>{titleOf(r.category)}</td>
                  <td><span className={`badge ${r.entryType === 'team' ? 'pair' : 'individual'}`}>{type}</span></td>
                  <td>
                    {members.length > 0 ? members.join(', ') : <span className="meta">—</span>}
                    {r.notes && <p className="meta" style={{ margin: '0.35rem 0 0' }}>{r.notes}</p>}
                  </td>
                  <td><span className="meta">{formatIST(r.createdAt)}</span></td>
                  <td className="no-print">
                    <button type="button" className="btn small danger" onClick={() => askDelete(r)}>Delete</button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {shown.length === 0 && <p className="intro" style={{ marginTop: '1.5rem' }}>No matching entries found.</p>}

      <dialog
        ref={confirmDialog}
        className="confirm-dialog"
        aria-labelledby="confirm-del-title"
        onClick={(e) => { if (e.target === confirmDialog.current) { setPendingDelete(null); confirmDialog.current.close() } }}
      >
        <div className="confirm-body card">
          <CornerFiligree />
          <h2 id="confirm-del-title" style={{ marginTop: 0 }}>Delete Registration?</h2>
          <p className="meta">
            This will permanently remove <strong>{pendingDelete?.name}</strong> ({pendingDelete?.registerNo}) from {titleOf(pendingDelete?.category)}.
          </p>
          <div className="actions" style={{ marginTop: '1.25rem' }}>
            <button type="button" className="btn small ghost" onClick={() => { setPendingDelete(null); confirmDialog.current?.close() }}>Cancel</button>
            <button type="button" className="btn small danger" onClick={confirmDelete}>Yes, Delete</button>
          </div>
        </div>
      </dialog>
    </Section>
  )
}
