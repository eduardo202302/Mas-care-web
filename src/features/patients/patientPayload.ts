import type { components, paths } from '@/lib/api-types'
import type { PatientAddressValues, PatientFormValues } from '@/schemas/patient'

export type PatientCreateResult =
  paths['/api/v1/patients']['post']['responses'][201]['content']['application/json']

type AddressFields = Partial<PatientAddressValues>

/** Arma el objeto de dirección que viaja a la API a partir de los campos del formulario. */
export function toAddressDetails({
  title,
  address,
  state,
  city,
  sector,
  zone,
  latitude,
  longitude,
}: AddressFields) {
  return {
    ...(title?.trim() ? { title: title.trim() } : {}),
    ...(address ? { address } : {}),
    ...(state ? { region: state } : {}),
    ...(city ? { city } : {}),
    ...(sector ? { sector } : {}),
    ...(zone ? { zone } : {}),
    ...(latitude ? { latitude: Number(latitude) } : {}),
    ...(longitude ? { longitude: Number(longitude) } : {}),
  }
}

/** ¿La dirección tiene algún dato? Las vacías no se guardan como adicionales. */
export const hasAddressData = (value: AddressFields) =>
  Object.values(value).some((item) => Boolean(item?.trim()))

/**
 * Separa los campos de dirección del formulario del resto: los campos planos son la
 * dirección principal (`addressDetails`) y `rest` ya trae `additionalAddresses` con
 * la forma de la API.
 */
export function splitPatientAddress(values: PatientFormValues) {
  const {
    title,
    address,
    state,
    city,
    sector,
    zone,
    latitude,
    longitude,
    additionalAddresses,
    ...rest
  } = values
  return {
    rest: {
      ...rest,
      preferredChannel: rest.preferredChannel || null,
      paymentMethod: rest.paymentMethod || null,
      deliveryType: rest.deliveryType || null,
      courierUserId: rest.courierUserId || null,
      additionalAddresses: (additionalAddresses ?? [])
        .filter(hasAddressData)
        .map(toAddressDetails),
    },
    addressDetails: toAddressDetails({
      title,
      address,
      state,
      city,
      sector,
      zone,
      latitude,
      longitude,
    }),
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
