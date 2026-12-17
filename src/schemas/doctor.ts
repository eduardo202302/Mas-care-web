import { z } from 'zod'
import { requiredPhoneField } from './phone'

export const LICENSE_NUMBER_LENGTH = 9
export const LICENSE_NUMBER_MIN_DIGITS = 2
export const LICENSE_NUMBER_MAX_INPUT = 20

/** Deja solo números y guiones, con como máximo LICENSE_NUMBER_LENGTH números. */
export function normalizeLicenseNumber(value: string): string {
  let digits = 0
  let result = ''
  for (const char of value.replace(/[^0-9-]/g, '')) {
    if (char !== '-') {
      if (digits >= LICENSE_NUMBER_LENGTH) continue
      digits += 1
    }
    result += char
  }
  return result
}

export const doctorSchema = z.object({
  firstName: z.string().trim().min(1, 'Ingresa el nombre.').max(120),
  lastName: z.string().trim().min(1, 'Ingresa el apellido.').max(120),
  licenseNumber: z
    .string()
    .trim()
    .min(1, 'Campo requerido.')
    .refine((value) => {
      const digits = value.replace(/-/g, '').length
      return (
        /^[0-9-]+$/.test(value) &&
        digits >= LICENSE_NUMBER_MIN_DIGITS &&
        digits <= LICENSE_NUMBER_LENGTH
      )
    }, `El exequátur debe tener entre ${LICENSE_NUMBER_MIN_DIGITS} y ${LICENSE_NUMBER_LENGTH} números (puede incluir guiones).`),
  phone: requiredPhoneField,
  email: z
    .string()
    .trim()
    .email('Correo inválido.')
    .max(254)
    .optional()
    .or(z.literal('')),
  notes: z.string().trim().max(2000).optional(),
})

export type DoctorBaseFormValues = z.infer<typeof doctorSchema>
export type DoctorFormValues = DoctorBaseFormValues & {
  specialtyIds: string[]
  medicalCenterIds: string[]
  primaryMedicalCenterId: string | null
}
