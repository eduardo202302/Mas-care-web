import { describe, expect, it } from 'vitest'
import {
  ageFromBirthDate,
  formatAgeLabel,
  isAdultBirthDate,
  patientCreateSchema,
  patientCreateSchemaFor,
  patientEditSchemaFor,
  todayISO,
} from './patient'

const base = {
  fullName: 'Paciente Demo',
  primaryBranchId: 'branch-1',
  phone: '8095551234',
  phoneHasWhatsapp: true,
  email: '',
  preferredChannel: 'whatsapp' as const,
}

function yearsAgo(years: number, dayOffset = 0) {
  const [y = 0, m = 1, d = 1] = todayISO().split('-').map(Number)
  const date = new Date(y - years, m - 1, d + dayOffset)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

describe('edad y mayoría de edad', () => {
  it('cuenta los años cumplidos hoy', () => {
    expect(ageFromBirthDate(yearsAgo(18))).toBe(18)
    expect(ageFromBirthDate(yearsAgo(18, 1))).toBe(17)
    expect(ageFromBirthDate('')).toBeNull()
  })

  it('18 años cumplidos hoy ya es mayor de edad', () => {
    expect(isAdultBirthDate(yearsAgo(18))).toBe(true)
    expect(isAdultBirthDate(yearsAgo(18, 1))).toBe(false)
  })
})

describe('patientCreateSchema', () => {
  it('exige la fecha de nacimiento', () => {
    const result = patientCreateSchema.safeParse({ ...base, birthDate: '' })
    expect(result.success).toBe(false)
    expect(result.error?.issues.map((i) => i.path[0])).toContain('birthDate')
  })

  it('exige cédula o pasaporte a partir de los 18 años', () => {
    const result = patientCreateSchema.safeParse({
      ...base,
      birthDate: yearsAgo(30),
      documentId: '',
    })
    expect(result.success).toBe(false)
    expect(result.error?.issues.map((i) => i.path[0])).toContain('documentId')
  })

  it('no exige documento a un menor de 18 años', () => {
    const result = patientCreateSchema.safeParse({
      ...base,
      birthDate: yearsAgo(10),
      documentId: '',
    })
    expect(result.success).toBe(true)
  })

  it('con «Aplica cédula» desactivado no exige documento ni a un mayor de edad', () => {
    const adult = { ...base, birthDate: yearsAgo(30), documentId: '' }
    expect(patientCreateSchemaFor(false).safeParse(adult).success).toBe(true)
    expect(patientEditSchemaFor(false).safeParse(adult).success).toBe(true)
  })

  it('con «Aplica cédula» activado sigue exigiéndolo a un mayor de edad al editar', () => {
    const result = patientEditSchemaFor(true).safeParse({
      ...base,
      birthDate: yearsAgo(30),
      documentId: '',
    })
    expect(result.success).toBe(false)
    expect(result.error?.issues.map((i) => i.path[0])).toContain('documentId')
  })
})

function monthsAgo(months: number) {
  const [y = 0, m = 1, d = 1] = todayISO().split('-').map(Number)
  const date = new Date(y, m - 1 - months, Math.min(d, 28))
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

describe('formatAgeLabel', () => {
  it('menores de 10 años: años y meses', () => {
    expect(formatAgeLabel(monthsAgo(5 * 12 + 3))).toBe('5 años 3 meses')
    expect(formatAgeLabel(monthsAgo(12 + 1))).toBe('1 año 1 mes')
    expect(formatAgeLabel(monthsAgo(24))).toBe('2 años')
    expect(formatAgeLabel(monthsAgo(4))).toBe('4 meses')
  })

  it('desde los 10 años: solo años', () => {
    expect(formatAgeLabel(monthsAgo(10 * 12 + 7))).toBe('10 años')
    expect(formatAgeLabel(yearsAgo(42))).toBe('42 años')
  })

  it('sin fecha válida o futura no muestra nada', () => {
    expect(formatAgeLabel('')).toBe('')
    expect(formatAgeLabel('2999-01-01')).toBe('')
  })
})
