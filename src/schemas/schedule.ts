import { z } from 'zod'

export const weekDays = [
  { key: 'mon', label: 'Lunes' },
  { key: 'tue', label: 'Martes' },
  { key: 'wed', label: 'Miércoles' },
  { key: 'thu', label: 'Jueves' },
  { key: 'fri', label: 'Viernes' },
  { key: 'sat', label: 'Sábado' },
  { key: 'sun', label: 'Domingo' },
] as const

export type WeekDayKey = (typeof weekDays)[number]['key']

const time = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Usa el formato HH:mm.')

const dayScheduleSchema = z
  .object({ open: z.boolean(), from: time, to: time })
  .refine((day) => !day.open || day.from < day.to, {
    message: 'El cierre debe ser posterior a la apertura.',
  })

export const weeklyScheduleSchema = z.object({
  mon: dayScheduleSchema,
  tue: dayScheduleSchema,
  wed: dayScheduleSchema,
  thu: dayScheduleSchema,
  fri: dayScheduleSchema,
  sat: dayScheduleSchema,
  sun: dayScheduleSchema,
})

export type WeeklySchedule = z.infer<typeof weeklyScheduleSchema>
export type DaySchedule = WeeklySchedule[WeekDayKey]

export const hasOpenDay = (schedule: WeeklySchedule) =>
  weekDays.some(({ key }) => schedule[key].open)

export function emptySchedule(): WeeklySchedule {
  const closed = { open: false, from: '08:00', to: '17:00' }
  return {
    mon: { ...closed },
    tue: { ...closed },
    wed: { ...closed },
    thu: { ...closed },
    fri: { ...closed },
    sat: { ...closed },
    sun: { ...closed },
  }
}

/** Lee el horario guardado; cualquier valor ausente o con otro formato queda como "cerrado". */
export function parseSchedule(value: unknown): WeeklySchedule {
  const parsed = weeklyScheduleSchema.safeParse(value)
  return parsed.success ? parsed.data : emptySchedule()
}
