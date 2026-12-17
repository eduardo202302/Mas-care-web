import { z } from 'zod'

import { DOCUMENT_INPUT_MAX_LENGTH, isValidDocument } from '@/lib/document'
import { phoneField } from '@/schemas/phone'

const optionalDecimal = (min: number, max: number) =>
  z
    .string()
    .trim()
    .max(20, 'Máximo 20 caracteres.')
    .refine((value) => value === '' || /^-?\d{1,3}(\.\d+)?$/.test(value), {
      message: 'Ingresa un número decimal válido.',
    })
    .refine(
      (value) => value === '' || (Number(value) >= min && Number(value) <= max),
      { message: `Debe estar entre ${min} y ${max}.` },
    )
    .optional()

export const todayISO = () => {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

/** Edad cumplida hoy a partir de una fecha YYYY-MM-DD; null si la fecha no es válida. */
export function ageFromBirthDate(birthDate: string | undefined): number | null {
  if (!birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return null
  const [by = 0, bm = 0, bd = 0] = birthDate.split('-').map(Number)
  const [ty = 0, tm = 0, td = 0] = todayISO().split('-').map(Number)
  return ty - by - (tm < bm || (tm === bm && td < bd) ? 1 : 0)
}

/** «5 años 3 meses» hasta los 9 años; desde los 10 solo «12 años». Vacío si la fecha no es válida. */
export function formatAgeLabel(birthDate: string | undefined): string {
  if (!birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return ''
  const [by = 0, bm = 0, bd = 0] = birthDate.split('-').map(Number)
  const [ty = 0, tm = 0, td = 0] = todayISO().split('-').map(Number)
  let months = (ty - by) * 12 + (tm - bm) - (td < bd ? 1 : 0)
  if (months < 0) return ''
  const years = Math.floor(months / 12)
  months -= years * 12
  const yearsText = years === 1 ? '1 año' : `${years} años`
  if (years >= 10) return yearsText
  const monthsText = months === 1 ? '1 mes' : `${months} meses`
  if (years === 0) return monthsText
  return months === 0 ? yearsText : `${yearsText} ${monthsText}`
}

export const isAdultBirthDate = (birthDate: string | undefined) => {
  const age = ageFromBirthDate(birthDate)
  return age !== null && age >= 18
}

const documentRule = (value: string) => value === '' || isValidDocument(value)

const birthDateRule = (value: string) =>
  value === '' || (value >= '1900-01-01' && value <= todayISO())

const documentField = z
  .string()
  .trim()
  .max(DOCUMENT_INPUT_MAX_LENGTH, 'Documento demasiado largo.')
  .refine(documentRule, {
    message:
      'Documento inválido: cédula de 11 dígitos (000-0000000-0) o pasaporte de 2 letras y 7 dígitos (AB1234567).',
  })

const birthDateField = z.string().refine(birthDateRule, {
  message: 'La fecha de nacimiento no puede ser futura ni anterior a 1900.',
})

/** Una dirección adicional del paciente (la principal vive en los campos planos del formulario). */
export const patientAddressSchema = z.object({
  title: z.string().max(120),
  address: z.string().max(500),
  state: z.string().max(120),
  city: z.string().max(120),
  sector: z.string().max(120),
  zone: z.string().max(120),
  latitude: z.string().max(20),
  longitude: z.string().max(20),
})

export type PatientAddressValues = z.infer<typeof patientAddressSchema>

export const emptyPatientAddress = (): PatientAddressValues => ({
  title: '',
  address: '',
  state: '',
  city: '',
  sector: '',
  zone: '',
  latitude: '',
  longitude: '',
})

export const patientSchema = z.object({
  fullName: z.string().trim().min(2, 'Campo requerido.').max(160),
  primaryBranchId: z.string().min(1, 'Selecciona una sucursal.'),
  documentId: documentField.optional(),
  birthDate: birthDateField.optional(),
  phone: phoneField.optional(),
  phoneHasWhatsapp: z.boolean(),
  email: z.union([
    z.literal(''),
    z.string().email('Ingresa un correo válido.'),
  ]),
  title: z.string().max(120).optional(),
  address: z.string().max(500).optional(),
  state: z.string().max(120).optional(),
  city: z.string().max(120).optional(),
  sector: z.string().max(120).optional(),
  latitude: optionalDecimal(-90, 90),
  longitude: optionalDecimal(-180, 180),
  zone: z.string().max(120).optional(),
  additionalAddresses: z.array(patientAddressSchema).max(10).optional(),
  preferredChannel: z.enum([
    '',
    'whatsapp',
    'call',
    'sms',
    'telegram',
    'email',
  ]),
  paymentMethod: z.enum(['', 'cash', 'card', 'transfer']).optional(),
  deliveryType: z.enum(['', 'cliente', 'mensajero']).optional(),
  careNotes: z.string().max(2000).optional(),
  responsibleUserId: z.string().optional(),
  courierUserId: z.string().optional(),
  customValues: z.record(z.string(), z.unknown()).optional(),
})

export type PatientFormValues = z.infer<typeof patientSchema>

const REQUIRED = 'Campo requerido.'

/** Con «Aplica cédula» activo en la compañía, la cédula o pasaporte es obligatoria desde los 18 años; inactivo, nunca. */
const requireDocumentForAdults =
  (appliesCedula: boolean) =>
  (
    value: { birthDate?: string; documentId?: string },
    ctx: z.RefinementCtx,
  ) => {
    if (
      appliesCedula &&
      isAdultBirthDate(value.birthDate) &&
      !value.documentId?.trim()
    )
      ctx.addIssue({
        code: 'custom',
        path: ['documentId'],
        message: REQUIRED,
      })
  }

/** El canal de comunicación elegido exige su dato de contacto: Gmail pide correo; WhatsApp, llamada, SMS y Telegram piden teléfono. */
const requireChannelContact = (
  value: { preferredChannel: string; email: string; phone?: string },
  ctx: z.RefinementCtx,
) => {
  if (value.preferredChannel === 'email' && !value.email.trim())
    ctx.addIssue({ code: 'custom', path: ['email'], message: REQUIRED })
  if (
    ['whatsapp', 'call', 'sms', 'telegram'].includes(value.preferredChannel) &&
    !value.phone?.trim()
  )
    ctx.addIssue({ code: 'custom', path: ['phone'], message: REQUIRED })
}

/** Alta de paciente: fecha de nacimiento y WhatsApp son obligatorios; la cédula o pasaporte según «Aplica cédula». */
export const patientCreateSchemaFor = (appliesCedula: boolean) =>
  patientSchema
    .extend({
      birthDate: birthDateField.refine((v) => v.length > 0, REQUIRED),
      phone: phoneField.refine((v) => v.length > 0, REQUIRED),
    })
    .superRefine(requireDocumentForAdults(appliesCedula))
    .superRefine(requireChannelContact)

/** Edición: la cédula o pasaporte también depende de «Aplica cédula». */
export const patientEditSchemaFor = (appliesCedula: boolean) =>
  patientSchema
    .superRefine(requireDocumentForAdults(appliesCedula))
    .superRefine(requireChannelContact)

export const patientCreateSchema = patientCreateSchemaFor(true)
export const patientEditSchema = patientEditSchemaFor(true)
