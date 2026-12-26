import express from 'express'
import { DatabaseSync } from 'node:sqlite'
import { createHash, timingSafeEqual } from 'node:crypto'
import { normalize, validate, isClosed } from '../src/lib/validation.js'

const COLUMNS = [
  'id',
  'createdAt',
  'name',
  'registerNo',
  'email',
  'phone',
  'department',
  'year',
  'category',
  'entryType',
  'members',
  'notes',
]

/** Fixed-window counter per IP with periodic pruning of expired buckets. */
function limiter(max, windowMs = 10 * 60 * 1000) {
  const hits = new Map()
  const prune = (now) => {
    if (hits.size < 500) return
    for (const [k, v] of hits) {
      if (now > v.reset) hits.delete(k)
    }
  }
  const entry = (ip) => {
    const now = Date.now()
    prune(now)
    let e = hits.get(ip)
    if (!e || now > e.reset) hits.set(ip, (e = { count: 0, reset: now + windowMs }))
    return e
  }
  return {
    blocked: (ip) => entry(ip).count >= max,
    add: (ip) => { entry(ip).count++ },
  }
}

// Quotes each cell, and stops user text from running as a spreadsheet formula.
export function csvCell(value) {
  let s = String(value ?? '')
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return `"${s.replace(/"/g, '""')}"`
}

const digest = (s) => createHash('sha256').update(s).digest()

export function createApp({ dbPath = ':memory:', adminPassword = '', submitLimit = 100, staticDir } = {}) {
  const db = new DatabaseSync(dbPath)
  db.exec(`CREATE TABLE IF NOT EXISTS registrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    createdAt TEXT NOT NULL,
    name TEXT,
    registerNo TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    department TEXT,
    year TEXT,
    category TEXT NOT NULL,
    entryType TEXT NOT NULL DEFAULT 'individual',
    members TEXT,
    notes TEXT,
    UNIQUE (registerNo, category)
  )`)

  // Safe migration for databases created before entryType was added.
  const existingCols = db.prepare('PRAGMA table_info(registrations)').all().map((c) => c.name)
  if (!existingCols.includes('entryType')) {
    db.exec("ALTER TABLE registrations ADD COLUMN entryType TEXT NOT NULL DEFAULT 'individual'")
  }

  const insert = db.prepare(
    `INSERT INTO registrations (${COLUMNS.slice(1).join(', ')}) VALUES (${COLUMNS.slice(1).map(() => '?').join(', ')})`,
  )
  const all = () => db.prepare('SELECT * FROM registrations ORDER BY id DESC').all()
    .map((r) => ({
      ...r,
      entryType: r.entryType || 'individual',
      members: (() => { try { return JSON.parse(r.members || '[]') } catch { return [] } })(),
    }))

  const submissions = limiter(submitLimit)
  const failedLogins = limiter(10)
  const app = express()
  app.disable('x-powered-by')
  if (process.env.TRUST_PROXY) app.set('trust proxy', 1)
  app.use((req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'same-origin',
    })
    next()
  })

  app.get('/api/health', (req, res) => {
    res.json({ ok: true, service: 'utsav-2k27', closed: isClosed() })
  })

  app.post('/api/registrations', express.text({ type: ['text/plain', 'application/json'], limit: '20kb' }), (req, res) => {
    if (submissions.blocked(req.ip)) {
      return res.status(429).json({ ok: false, error: 'Too many entries from this network. Try again in a few minutes.' })
    }
    submissions.add(req.ip)
    if (isClosed()) return res.status(403).json({ ok: false, error: 'Registrations are closed.' })

    let body
    try { body = JSON.parse(req.body) }
    catch { return res.status(400).json({ ok: false, error: 'Invalid request.' }) }

    const form = normalize(body)
    const errors = validate(form)
    if (Object.keys(errors).length) {
      return res.status(400).json({ ok: false, error: Object.values(errors)[0], errors })
    }

    try {
      const row = { ...form, createdAt: new Date().toISOString(), members: JSON.stringify(form.members) }
      const { lastInsertRowid } = insert.run(...COLUMNS.slice(1).map((c) => row[c]))
      res.status(201).json({ ok: true, id: `U27-${String(lastInsertRowid).padStart(4, '0')}` })
    } catch (err) {
      if (String(err.message).includes('UNIQUE')) {
        return res.status(409).json({ ok: false, error: 'This register number is already entered in this category.' })
      }
      throw err
    }
  })

  function admin(req, res, next) {
    res.set('Cache-Control', 'no-store')
    if (!adminPassword) return res.status(503).json({ ok: false, error: 'Set ADMIN_PASSWORD on the server to use this page.' })
    if (failedLogins.blocked(req.ip)) return res.status(429).json({ ok: false, error: 'Too many wrong passwords. Wait 10 minutes.' })
    const given = (req.get('authorization') || '').replace(/^Bearer\s+/i, '')
    if (!timingSafeEqual(digest(given), digest(encodeURIComponent(adminPassword)))) {
      failedLogins.add(req.ip)
      return res.status(401).json({ ok: false, error: 'Wrong password.' })
    }
    next()
  }

  app.get('/api/admin/registrations', admin, (req, res) => res.json({ ok: true, rows: all() }))

  app.get('/api/admin/registrations.csv', admin, (req, res) => {
    const header = ['Ref ID', 'Submitted At', 'Student Name', 'Register No', 'Email', 'Mobile', 'Department', 'Year', 'Category', 'Individual / Team', 'Team Members', 'Notes']
    const lines = [
      header,
      ...all().map((r) => [
        `U27-${String(r.id).padStart(4, '0')}`,
        r.createdAt,
        r.name,
        r.registerNo,
        r.email,
        r.phone,
        r.department,
        r.year,
        r.category,
        r.entryType === 'team' ? 'Team' : 'Individual',
        r.members.join('; '),
        r.notes,
      ]),
    ]
    res.attachment('utsav-registrations.csv').type('text/csv; charset=utf-8')
    res.send('\uFEFF' + lines.map((l) => l.map(csvCell).join(',')).join('\r\n'))
  })

  app.delete('/api/admin/registrations/:id', admin, (req, res) => {
    const { changes } = db.prepare('DELETE FROM registrations WHERE id = ?').run(Number(req.params.id) || 0)
    res.status(changes ? 200 : 404).json({ ok: Boolean(changes) })
  })

  app.use('/api', (req, res) => res.status(404).json({ ok: false, error: 'Not found.' }))
  if (staticDir) app.use(express.static(staticDir))
  app.use((err, req, res, next) => {
    if (!err.status) console.error(err)
    res.status(err.status || 500).json({ ok: false, error: 'The request could not be processed.' })
  })

  app.locals.close = () => db.close()
  return app
}
