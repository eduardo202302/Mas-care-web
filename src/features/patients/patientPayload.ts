import type { components, paths } from '@/lib/api-types'
import type { PatientFormValues } from '@/schemas/patient'

export type PatientCreateResult =
  paths['/api/v1/patients']['post']['responses'][201]['content']['application/json']

/** Separa los campos de dirección del formulario del resto y arma `addressDetails`. */
export function splitPatientAddress(values: PatientFormValues) {
  const { address, state, city, sector, zone, latitude, longitude, ...rest } =
    values
  return {
    rest: { ...rest, preferredChannel: rest.preferredChannel || null },
    addressDetails: {
      ...(address ? { address } : {}),
      ...(state ? { region: state } : {}),
      ...(city ? { city } : {}),
      ...(sector ? { sector } : {}),
      ...(zone ? { zone } : {}),
      ...(latitude ? { latitude: Number(latitude) } : {}),
      ...(longitude ? { longitude: Number(longitude) } : {}),
    },
  }
}

export function buildPatientCreateBody(
  values: PatientFormValues,
): components['schemas']['PatientCreate'] {
  const { rest, addressDetails } = splitPatientAddress(values)
  return {
    ...rest,
    addressDetails,
    documentId: values.documentId || null,
    birthDate: values.birthDate || null,
    phone: values.phone || null,
    email: values.email || null,
    careNotes: values.careNotes || null,
    responsibleUserId: values.responsibleUserId || null,
  }
}
