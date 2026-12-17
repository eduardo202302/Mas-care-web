import { z } from 'zod'
import { phoneField } from './phone'
import { hasOpenDay, weeklyScheduleSchema } from './schedule'

export const companyStatuses = ['active', 'inactive'] as const

export const companyIndustries = [
  'Farmacia',
  'Salud',
  'Retail',
  'Tecnología',
  'Alimentos y bebidas',
  'Educación',
  'Finanzas',
  'Manufactura',
  'Servicios',
  'Otro',
] as const

export const companyTypes = [
  'Cliente',
  'Prospecto',
  'Partner',
  'Proveedor',
  'Otro',
] as const

const optionalTextField = (max: number) =>
  z.string().trim().max(max, `Máximo ${max} caracteres.`)

const optionalNumericField = (max: number, pattern: RegExp, message: string) =>
  z
    .string()
    .trim()
    .max(max)
    .refine((value) => value === '' || pattern.test(value), message)

export const companyFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Campo requerido.')
    .max(120, 'Máximo 120 caracteres.'),
  email: z
    .string()
    .trim()
    .email('Ingresa un correo válido.')
    .max(254, 'Máximo 254 caracteres.'),
  logo: z
    .string()
    .trim()
    .max(400_000, 'La imagen del logo es demasiado grande.')
    .refine((value) => {
      if (!value) return true
      if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(value)) {
        return true
      }
      try {
        const url = new URL(value)
        return url.protocol === 'http:' || url.protocol === 'https:'
      } catch {
        return false
      }
    }, 'Sube una imagen PNG, JPG o WebP válida.'),
  status: z.enum(companyStatuses),
  pin: z
    .string()
    .trim()
    .length(6, 'El PIN debe tener 6 dígitos.')
    .regex(/^\d{6}$/, 'El PIN debe tener 6 dígitos numéricos.'),
  domain: z
    .string()
    .trim()
    .min(3, 'Ingresa un dominio válido.')
    .max(300, 'Máximo 300 caracteres.')
    .refine((value) => {
      try {
        const normalized = /^https?:\/\//i.test(value)
          ? value
          : `https://${value}`
        const url = new URL(normalized)
        return Boolean(url.hostname)
      } catch {
        return false
      }
    }, 'Ingresa un dominio válido, por ejemplo https://farmacia.com.'),
  phone: phoneField,
  ownerName: optionalTextField(120),
  industry: optionalTextField(120),
  type: optionalTextField(60),
  city: optionalTextField(120),
  state: optionalTextField(120),
  address: optionalTextField(500),
  sector: optionalTextField(120),
  latitude: optionalTextField(20),
  longitude: optionalTextField(20),
  employeeCount: optionalNumericField(10, /^\d+$/, 'Ingresa un número entero.'),
  description: optionalTextField(2_000),
  linkedinUrl: optionalTextField(300),
  googleMapsApiKey: optionalTextField(500),
  appliesCedula: z.boolean(),
  requiresCourier: z.boolean(),
  transferDetails: z
    .array(
      z.object({
        bank: optionalTextField(120),
        accountType: optionalTextField(60),
        accountNumber: optionalTextField(60),
        holderName: optionalTextField(160),
        holderId: optionalTextField(60),
      }),
    )
    .max(20, 'Máximo 20 cuentas.'),
  businessHours: weeklyScheduleSchema.refine(hasOpenDay, {
    message: 'Indica el horario: abre al menos un día.',
  }),
})

export type CompanyFormValues = z.infer<typeof companyFormSchema>

export const emptyTransferDetails: CompanyFormValues['transferDetails'] = []

export const emptyTransferAccount: CompanyFormValues['transferDetails'][number] =
  {
    bank: '',
    accountType: '',
    accountNumber: '',
    holderName: '',
    holderId: '',
  }

export function generateCompanyPin() {
  const values = crypto.getRandomValues(new Uint32Array(1))
  return String((values[0] ?? 0) % 1_000_000).padStart(6, '0')
}

export function normalizeCompanyDomain(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return ''
  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`
  try {
    return new URL(withScheme).origin
  } catch {
    return ''
  }
}

export function companyLinks(domain: string, token: string) {
  const base = normalizeCompanyDomain(domain)
  if (!base || !token) {
    return { registrationLink: '', loginLink: '' }
  }
  const company = encodeURIComponent(token)
  return {
    registrationLink: `${base}/registro?empresa=${company}`,
    loginLink: `${base}/acceso?empresa=${company}`,
  }
}
