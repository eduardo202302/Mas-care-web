import { z } from 'zod'

export const medicationOptionSchema = z.object({
  presentation: z.string().trim().min(1, 'Ingresa una presentación.').max(160),
  doseUnit: z.string().trim().min(1, 'Selecciona una unidad.').max(50),
  unitsPerPackage: z
    .number({ error: 'Ingresa las unidades por envase.' })
    .positive('Debe ser mayor a cero.'),
})

export type MedicationOption = z.infer<typeof medicationOptionSchema>

export const medicationSchema = z.object({
  brandName: z.string().trim().min(1, 'Ingresa el nombre comercial.').max(160),
  genericName: z.string().trim().max(160).optional(),
  activeIngredient: z.string().trim().max(160).optional(),
  options: z
    .array(medicationOptionSchema)
    .min(1, 'Agrega al menos una presentación.')
    .max(30),
})

export type MedicationFormValues = z.infer<typeof medicationSchema>
