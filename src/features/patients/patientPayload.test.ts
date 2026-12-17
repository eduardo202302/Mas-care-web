import { describe, expect, it } from 'vitest'
import type { PatientFormValues } from '@/schemas/patient'
import { splitPatientAddress } from './patientPayload'

const base: PatientFormValues = {
  fullName: 'Paciente Demo',
  primaryBranchId: 'branch-1',
  phoneHasWhatsapp: true,
  email: '',
  preferredChannel: '',
  address: 'Calle 1',
  state: 'Distrito Nacional',
  city: 'Santo Domingo',
  sector: '',
  zone: '',
  latitude: '18.5',
  longitude: '',
}

describe('splitPatientAddress', () => {
  it('los campos planos son la dirección principal y las demás van en additionalAddresses', () => {
    const { rest, addressDetails } = splitPatientAddress({
      ...base,
      title: 'Casa',
      additionalAddresses: [
        {
          title: 'Oficina',
          address: 'Calle 2',
          state: '',
          city: 'Santiago',
          sector: '',
          zone: '',
          latitude: '',
          longitude: '',
        },
      ],
    })
    expect(addressDetails).toEqual({
      title: 'Casa',
      address: 'Calle 1',
      region: 'Distrito Nacional',
      city: 'Santo Domingo',
      latitude: 18.5,
    })
    expect(rest.additionalAddresses).toEqual([
      { title: 'Oficina', address: 'Calle 2', city: 'Santiago' },
    ])
  })

  it('descarta las direcciones adicionales vacías', () => {
    const { rest } = splitPatientAddress({
      ...base,
      additionalAddresses: [
        {
          title: '',
          address: '  ',
          state: '',
          city: '',
          sector: '',
          zone: '',
          latitude: '',
          longitude: '',
        },
      ],
    })
    expect(rest.additionalAddresses).toEqual([])
  })
})
