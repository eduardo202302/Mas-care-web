import { describe, expect, it } from 'vitest'
import {
  consentForTreatment,
  consentStatusOf,
  type Consent,
} from './consentStatus'

const consent = (patch: Partial<Consent>): Consent => ({
  id: 'c',
  organizationId: 'o',
  patientId: 'p',
  granted: true,
  channel: 'whatsapp',
  evidence: null,
  treatmentId: null,
  validUntil: null,
  paymentMethod: null,
  evidenceFileName: null,
  evidenceFileType: null,
  evidenceFileSize: null,
  hasEvidenceFile: false,
  recordedBy: 'u',
  recordedAt: '2026-12-05T10:00:00.000Z',
  recordedByName: 'Ana',
  treatmentName: null,
  ...patch,
})

describe('consentStatusOf', () => {
  it('sin registro no hay consentimiento', () => {
    expect(consentStatusOf(undefined)).toBe('none')
  })

  it('si no se marcó el check queda como rechazado', () => {
    expect(consentStatusOf(consent({ granted: false }))).toBe('rejected')
  })

  it('otorgado mientras no pase el fin del consentimiento', () => {
    expect(consentStatusOf(consent({}))).toBe('granted')
    expect(consentStatusOf(consent({ validUntil: '2099-01-01' }))).toBe(
      'granted',
    )
  })

  it('vencido cuando ya pasó el fin del consentimiento', () => {
    expect(consentStatusOf(consent({ validUntil: '2020-01-01' }))).toBe(
      'expired',
    )
  })
})

describe('consentForTreatment', () => {
  const general = consent({ id: 'general' })
  const own = consent({ id: 'own', treatmentId: 't-1' })
  const other = consent({ id: 'other', treatmentId: 't-2' })

  it('usa el consentimiento propio del tratamiento', () => {
    expect(consentForTreatment([other, own, general], 't-1')?.id).toBe('own')
  })

  it('si el tratamiento no tiene uno propio, usa el general del paciente', () => {
    expect(consentForTreatment([other, general], 't-1')?.id).toBe('general')
  })

  it('no toma el de otro tratamiento', () => {
    expect(consentForTreatment([other], 't-1')).toBeUndefined()
  })
})
