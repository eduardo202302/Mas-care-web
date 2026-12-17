import {
  dosesPerDayFromFrequency,
  type DoseFrequencyFormValue,
} from '@/lib/treatments'

const DAY_MS = 86_400_000

export type CoverageInput = {
  dosePerIntake: number
  frequency: DoseFrequencyFormValue
  noticeLeadDays: number | null
  from: Date
}

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate())

export const addDaysToDate = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

/** Días de calendario entre dos fechas (`to` - `from`); negativo si `to` ya pasó. */
export const calendarDaysBetween = (from: Date, to: Date) =>
  Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY_MS)

export const toDateOnlyString = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

/**
 * Fecha estimada de la última dosis con `amount` unidades. Cada toma consume
 * `dosePerIntake`. Con `walkSchedule` y frecuencia por horas se cuentan las tomas
 * reales desde `from` (la de hoy que ya pasó no cuenta); en cualquier otro caso se
 * usa el promedio de tomas por día.
 */
export function estimateLastDose({
  amount,
  dosePerIntake,
  frequency,
  from,
  walkSchedule,
}: {
  amount: number
  dosePerIntake: number
  frequency: DoseFrequencyFormValue
  from: Date
  walkSchedule: boolean
}): Date | null {
  if (!(amount > 0) || !(dosePerIntake > 0)) return null
  const perDay = dosesPerDayFromFrequency(frequency)
  if (!(perDay > 0)) return null
  const doses = Math.floor(amount / dosePerIntake + 1e-9)
  const today = startOfDay(from)
  if (doses < 1) return today
  if (walkSchedule && frequency.frequencyMode === 'hours') {
    const hours = Number(
      frequency.hoursPreset === 'custom'
        ? frequency.customHours
        : frequency.hoursPreset,
    )
    const [hour, minute] = frequency.startTime.split(':').map(Number)
    if (hours > 0 && Number.isFinite(hour)) {
      const step = hours * 3_600_000
      const anchor = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate(),
        hour,
        minute || 0,
      ).getTime()
      const first = Math.ceil((from.getTime() - anchor) / step)
      return startOfDay(new Date(anchor + (first + doses - 1) * step))
    }
  }
  return addDaysToDate(today, Math.floor((doses - 1) / perDay + 1e-9))
}
