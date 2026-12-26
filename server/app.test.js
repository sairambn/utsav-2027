import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { createApp, csvCell } from './app.js'

const entry = {
  name: 'Priya K',
  registerNo: '310821104001',
  email: 'priya@example.com',
  phone: '9876543210',
  department: 'CSE',
  year: 'II',
  category: 'mr-ms-utsav',
  entryType: 'individual',
  members: [],
  notes: '',
  consent: true,
}

const coupleEntry = {
  ...entry,
  registerNo: '310821104002',
  category: 'best-traditional-couple',
  entryType: 'team',
  members: ['Arjun R'],
  notes: 'Kanchipuram silk & veshti',
}

let server, app, base
const auth = { Authorization: 'Bearer secret' }
const post = (body) => fetch(`${base}/api/registrations`, {
  method: 'POST',
  headers: { 'Content-Type': 'text/plain' },
  body,
})

beforeAll(async () => {
  app = createApp({ adminPassword: 'secret' })
  server = app.listen(0)
  await new Promise((r) => server.once('listening', r))
  base = `http://127.0.0.1:${server.address().port}`
})
afterAll(() => { server.close(); app.locals.close() })

describe('registration API', () => {
  it('exposes health endpoint', async () => {
    const res = await fetch(`${base}/api/health`)
    expect(res.status).toBe(200)
    expect(await res.json()).toMatchObject({ ok: true, service: 'utsav-2k27' })
  })

  it('saves valid solo and pair entries and blocks duplicates per category', async () => {
    const first = await post(JSON.stringify(entry))
    expect(first.status).toBe(201)
    expect((await first.json()).id).toBe('U27-0001')
    expect((await post(JSON.stringify(entry))).status).toBe(409)

    const pair = await post(JSON.stringify(coupleEntry))
    expect(pair.status).toBe(201)
    expect((await pair.json()).id).toBe('U27-0002')
  })

  it('rejects bad input', async () => {
    expect((await post('not json')).status).toBe(400)
    expect((await post('null')).status).toBe(400)
    expect((await post(JSON.stringify({ ...entry, phone: '1' }))).status).toBe(400)
    expect((await post(JSON.stringify({ ...entry, name: { a: 1 } }))).status).toBe(400)
    expect((await post(JSON.stringify({ ...coupleEntry, registerNo: '310821104099', members: [] }))).status).toBe(400)
    expect((await post('x'.repeat(30000))).status).toBe(413)
  })

  it('protects the organiser routes', async () => {
    expect((await fetch(`${base}/api/admin/registrations`)).status).toBe(401)
    expect((await fetch(`${base}/api/admin/registrations.csv`)).status).toBe(401)
  })

  it('lists, exports and deletes', async () => {
    const { rows } = await (await fetch(`${base}/api/admin/registrations`, { headers: auth })).json()
    expect(rows).toHaveLength(2)
    expect(rows.find((r) => r.category === 'best-traditional-couple').entryType).toBe('team')

    const csv = await (await fetch(`${base}/api/admin/registrations.csv`, { headers: auth })).text()
    expect(csv).toContain('"priya@example.com"')
    expect(csv).toContain('"Individual / Team"')
    expect(csv).toContain('"Arjun R"')

    const del = await fetch(`${base}/api/admin/registrations/${rows[0].id}`, { method: 'DELETE', headers: auth })
    expect(del.status).toBe(200)
  })

  it('neutralises spreadsheet formulas', () => {
    expect(csvCell('=1+1')).toBe('"\'=1+1"')
    expect(csvCell('+cmd')).toBe('"\'+cmd"')
  })
})
