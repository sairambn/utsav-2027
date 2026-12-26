import { describe, it, expect } from 'vitest'
import { validate, normalize, calculateFee, cleanPhone, emptyForm, isClosed, submitRegistration } from './registration.js'
import { CATEGORIES } from '../data/event.js'

const validSolo = {
  ...emptyForm(),
  name: 'Priya K',
  registerNo: '310821104001',
  email: 'priya@example.com',
  phone: '9876543210',
  department: 'CSE',
  year: 'II',
  category: 'mr-ms-utsav',
  entryType: 'individual',
  consent: true,
}

const sixMembers = ['Member 1', 'Member 2', 'Member 3', 'Member 4', 'Member 5', 'Member 6']
const reply = (status, body) => async () => ({ ok: status < 300, status, json: async () => body })

describe('cleanPhone', () => {
  it('strips +91 prefix, leading 0, spaces and hyphens', () => {
    expect(cleanPhone('+91 98765-43210')).toBe('9876543210')
    expect(cleanPhone('09876543210')).toBe('9876543210')
    expect(cleanPhone('98765 43210')).toBe('9876543210')
  })
})

describe('calculateFee', () => {
  const solo = CATEGORIES.find((c) => c.id === 'mr-ms-utsav')
  const couple = CATEGORIES.find((c) => c.id === 'best-traditional-couple')
  const flex = CATEGORIES.find((c) => c.id === 'traditional-ramp-walk')

  it('calculates solo, couple, and group (7–9) fees accurately', () => {
    expect(calculateFee(solo, 'individual', 1).amount).toBe(350)
    expect(calculateFee(couple, 'team', 2).amount).toBe(700)
    expect(calculateFee(flex, 'individual', 1).amount).toBe(350)
    expect(calculateFee(flex, 'team', 7).amount).toBe(1400)
    expect(calculateFee(flex, 'team', 8).amount).toBe(1600)
    expect(calculateFee(flex, 'team', 9).amount).toBe(1800)
  })
})

describe('validate', () => {
  it('accepts a complete solo entry', () => {
    expect(validate(validSolo)).toEqual({})
  })

  it('flags every required field on an empty form', () => {
    expect(Object.keys(validate(emptyForm()))).toHaveLength(8)
  })

  it('rejects a bad phone number', () => {
    expect(validate({ ...validSolo, phone: '12345' })).toHaveProperty('phone')
  })

  it('rejects extra members in individual-only Mr. & Ms. UTSAV', () => {
    expect(validate({ ...validSolo, members: ['Extra Person'] })).toHaveProperty('members')
  })

  it('enforces exact pair for Best Traditional Couple', () => {
    expect(validate({ ...validSolo, category: 'best-traditional-couple', entryType: 'team', members: [] })).toHaveProperty('members')
    expect(validate({ ...validSolo, category: 'best-traditional-couple', entryType: 'team', members: ['Arjun R'] })).toEqual({})
    expect(validate({ ...validSolo, category: 'best-traditional-couple', entryType: 'team', members: ['Arjun R', 'Meera S'] })).toHaveProperty('members')
  })

  it('enforces solo (1) or group (7–9) for flexible categories', () => {
    expect(validate({ ...validSolo, category: 'traditional-ramp-walk', entryType: 'individual', members: [] })).toEqual({})
    expect(validate({ ...validSolo, category: 'ethnic-fashion-show', entryType: 'team', members: ['Aa', 'Bb'] })).toHaveProperty('members')
    expect(validate({ ...validSolo, category: 'ethnic-fashion-show', entryType: 'team', members: sixMembers })).toEqual({})
    expect(validate({ ...validSolo, category: 'regional-showcase', entryType: 'team', members: [...sixMembers, 'Member 7', 'Member 8'] })).toEqual({})
    expect(validate({ ...validSolo, category: 'cultural-costume', entryType: 'team', members: [...sixMembers, 'Member 7', 'Member 8', 'Member 9'] })).toHaveProperty('members')
  })
})

describe('normalize', () => {
  it('cleans register number, email, phone, and resolves entryType from category', () => {
    const out = normalize({
      ...validSolo,
      registerNo: ' 310821104001 ',
      email: ' Priya@Example.COM ',
      phone: '+91 98765-43210',
      category: 'best-traditional-couple',
      entryType: 'individual',
      members: [' Arjun R '],
    })
    expect(out.registerNo).toBe('310821104001')
    expect(out.email).toBe('priya@example.com')
    expect(out.phone).toBe('9876543210')
    expect(out.entryType).toBe('team')
    expect(out.members).toEqual(['Arjun R'])
  })
})

describe('isClosed', () => {
  it('closes after the deadline', () => {
    const e = { registrationOpen: true, registrationDeadline: '2027-01-01T00:00:00Z' }
    expect(isClosed(e, Date.parse('2026-12-31T00:00:00Z'))).toBe(false)
    expect(isClosed(e, Date.parse('2027-01-02T00:00:00Z'))).toBe(true)
  })
})

describe('submitRegistration', () => {
  it('refuses to pretend success without a server', async () => {
    await expect(submitRegistration(validSolo, '')).rejects.toThrow('Online registration is not connected')
  })

  it('succeeds only on explicit confirmation', async () => {
    await expect(submitRegistration(validSolo, '/r', reply(200, { ok: true, id: 'U27-0001' }))).resolves.toEqual({ ok: true, id: 'U27-0001' })
    await expect(submitRegistration(validSolo, '/r', reply(200, {}))).rejects.toThrow('did not confirm')
    await expect(submitRegistration(validSolo, '/r', reply(500, {}))).rejects.toThrow('500')
  })
})
