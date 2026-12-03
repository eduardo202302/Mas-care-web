import type { StatusLabel } from '@/components/status-labels'
import type { components } from './api-types'
import { api } from './http'
import { requestLabelPrint } from '@/features/settings/label-print-request'
import type { MedicationOption } from '@/schemas/medication'
import type { TreatmentSaveValues } from '@/schemas/treatment'

export type Treatment = components['schemas']['Treatment']
export type Medication = components['schemas']['Medication']

/** Sube la receta adjunta de un tratamiento ya creado (multipart, no JSON). */
export async function uploadPrescriptionDocument(
  treatmentId: string,
  file: File | null | undefined,
) {
  if (!file) return
  const form = new FormData()
  form.set('prescription_document', file)
  await api(
    `/api/v1/treatments/${encodeURIComponent(treatmentId)}/prescription-document`,
    { method: 'POST', body: form },
  )
}

const derivedLabels: Record<
  NonNullable<Treatment['derived_status']>,
  StatusLabel
> = {
  al_dia: 'Al día',
  proxima_reposicion: 'Próxima reposición',
  vence_pronto: 'Vence pronto',
  retiro_pendiente: 'Retiro pendiente',
  vencido: 'Vencido',
}

const activityLabels: Record<string, string> = {
  note: 'Nota',
  call: 'Llamada',
  treatment_created: 'Tratamiento creado',
  treatment_updated: 'Tratamiento actualizado',
  treatment_paused: 'Tratamiento pausado',
  treatment_finished: 'Tratamiento finalizado',
  treatment_resumed: 'Tratamiento reanudado',
  coverage_adjusted: 'Fin de cobertura ajustado',
  prescription_renewed: 'Receta renovada',
  cycle_moved: 'Ciclo movido',
  automation: 'Automatización',
  email: 'Correo',
  meeting: 'Reunión',
  notice: 'Aviso registrado',
  delivery: 'Entrega registrada',
}

const dateFormatter = new Intl.DateTimeFormat('es-BO', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
})

const quantityFormatter = new Intl.NumberFormat('es-BO', {
  maximumFractionDigits: 3,
})

export function derivedStatusLabel(
  status: Treatment['derived_status'],
): StatusLabel | null {
  return status ? derivedLabels[status] : null
}

export function treatmentStatusLabel(status: Treatment['status']): string {
  if (status === 'paused') return 'Pausado'
  if (status === 'finished') return 'Finalizado'
  return 'Activo'
}

export function activityLabel(type: string): string {
  return activityLabels[type] ?? type
}

function parseDateOnly(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (!match) return null
  const [, year, month, day] = match
  if (!year || !month || !day) return null
  return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)))
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—'
  const date = parseDateOnly(value)
  return date ? dateFormatter.format(date) : '—'
}

export function formatDateValue(date: Date): string {
  return dateFormatter.format(date)
}

export function dateInputValue(value: string | null | undefined): string {
  if (!value) return ''
  return value.slice(0, 10)
}

export function todayInputValue(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export function formatQuantity(value: string | number): string {
  const parsed = Number(value)
  return Number.isFinite(parsed)
    ? quantityFormatter.format(parsed)
    : String(value)
}

/** Cantidad entregada en unidades del medicamento, con su unidad de dosis: "5 cápsula". */
export function deliveredQuantityLabel(
  deliveredQuantity: string | number | null | undefined,
  doseUnit?: string | null,
): string {
  if (deliveredQuantity == null) return ''
  return [formatQuantity(deliveredQuantity), doseUnit?.trim()]
    .filter(Boolean)
    .join(' ')
}

export function coveragePreview(input: {
  quantityPerCycle: number
  dosePerIntake: number
  intakesPerDay: number
  startDate: string
}): { days: number; coveredDays: number; endOn: Date } | null {
  const start = parseDateOnly(input.startDate)
  const units = input.dosePerIntake * input.intakesPerDay
  if (
    !start ||
    !Number.isFinite(units) ||
    units <= 0 ||
    !Number.isFinite(input.quantityPerCycle) ||
    input.quantityPerCycle <= 0
  )
    return null
  // La cobertura termina el día de la última toma (misma regla que el backend):
  // days = días desde la primera toma hasta la última que cubre la cantidad.
  const doses = Math.floor(input.quantityPerCycle / input.dosePerIntake + 1e-9)
  const days =
    doses < 1 ? 0 : Math.floor((doses - 1) / input.intakesPerDay + 1e-9)
  return {
    days,
    coveredDays: doses < 1 ? 0 : days + 1,
    endOn: new Date(start.getTime() + days * 24 * 60 * 60 * 1000),
  }
}

/** Unidades del medicamento necesarias para cubrir desde el inicio hasta el fin (ambos inclusive). */
export function suggestedDeliveredQuantity(input: {
  startDate: string
  endDate: string
  dosePerIntake: number
  dosesPerDay: number
}): { units: number; days: number } | null {
  const start = parseDateOnly(input.startDate)
  const end = parseDateOnly(input.endDate)
  const unitsPerDay = input.dosePerIntake * input.dosesPerDay
  if (!start || !end || end < start || !Number.isFinite(unitsPerDay))
    return null
  if (unitsPerDay <= 0) return null
  const days = Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1
  const units = Math.ceil(days * unitsPerDay - 1e-9)
  return { units: Math.max(1, units), days }
}

const MS_PER_DAY = 86_400_000

/** La cobertura ya llega a la fecha de fin del tratamiento: no necesita más reposiciones. */
export function coverageReachesEndDate(
  endDate: string | null | undefined,
  coverageEndOn: string | null | undefined,
): boolean {
  if (!endDate || !coverageEndOn) return false
  return coverageEndOn.slice(0, 10) >= endDate.slice(0, 10)
}

export function formatDays(days: number): string {
  return `${days} ${days === 1 ? 'día' : 'días'}`
}

/** Hasta 30 días se muestran en días; después, en meses y días: "1 mes y 5 días". */
export function formatCoverageDuration(
  days: number,
  from?: string | Date,
): string {
  if (days <= 30) return formatDays(days)
  const parts = formatDurationYMD(days, from).match(/\d+ \S+/g) ?? []
  const last = parts.pop()
  return parts.length ? `${parts.join(', ')} y ${last}` : (last ?? '')
}

/** Suma meses de calendario; si el día no existe en el mes destino (31 → febrero) cae en su último día. */
function addCalendarMonths(date: Date, months: number): Date {
  const year = date.getUTCFullYear()
  const month = date.getUTCMonth() + months
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  return new Date(Date.UTC(year, month, Math.min(date.getUTCDate(), lastDay)))
}

/**
 * Descompone un total de días en años, meses y días de calendario (p.ej.
 * "4 años 1 mes 10 días"), omitiendo las unidades en cero. Cada mes cuenta
 * con sus días reales (28/29, 30 o 31). `from` es la fecha de inicio del
 * periodo; sin ella el periodo termina hoy (tiempo transcurrido).
 */
export function formatDurationYMD(
  totalDays: number,
  from?: string | Date,
): string {
  if (!Number.isFinite(totalDays) || totalDays <= 0) return '0 días'
  const now = new Date()
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  const parsed = typeof from === 'string' ? parseDateOnly(from) : from
  const start = parsed ?? new Date(today - totalDays * MS_PER_DAY)
  const end = new Date(start.getTime() + totalDays * MS_PER_DAY)
  let totalMonths =
    (end.getUTCFullYear() - start.getUTCFullYear()) * 12 +
    end.getUTCMonth() -
    start.getUTCMonth()
  if (addCalendarMonths(start, totalMonths) > end) totalMonths -= 1
  const anchor = addCalendarMonths(start, totalMonths)
  const years = Math.floor(totalMonths / 12)
  const months = totalMonths % 12
  const days = Math.round((end.getTime() - anchor.getTime()) / MS_PER_DAY)
  const parts: string[] = []
  if (years > 0) parts.push(`${years} ${years === 1 ? 'año' : 'años'}`)
  if (months > 0) parts.push(`${months} ${months === 1 ? 'mes' : 'meses'}`)
  if (days > 0 || parts.length === 0)
    parts.push(`${days} ${days === 1 ? 'día' : 'días'}`)
  return parts.join(' ')
}

/** Fecha y hora en formato día/mes/año, ej. "06/11/2026 03:45 PM". */
export function formatPurchaseDateTime(
  value: string | null | undefined,
): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  const pad = (part: number) => String(part).padStart(2, '0')
  const hour = date.getHours() % 12 || 12
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(hour)}:${pad(date.getMinutes())} ${date.getHours() >= 12 ? 'PM' : 'AM'}`
}

/** Tiempo transcurrido desde una fecha, ej. "Hace 1 año 2 meses 3 días". */
export function elapsedSinceLabel(value: string | null | undefined): string {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const days = Math.floor((Date.now() - date.getTime()) / 86400000)
  return days <= 0 ? 'Hoy' : `Hace ${formatDurationYMD(days)}`
}

/** Presentaciones del medicamento, cada una con su unidad de dosis y unidades por envase; sin listas, la principal. */
export function medicationOptionRows(
  medication: Medication | undefined,
): MedicationOption[] {
  if (!medication) return []
  const sizeOf = (index: number) => {
    const value = Number(medication.unitsPerPackageOptions?.[index])
    return Number.isFinite(value) && value > 0 ? value : 0
  }
  if (!medication.presentations?.length)
    return medication.presentation
      ? [
          {
            presentation: medication.presentation,
            doseUnit: medication.doseUnit,
            unitsPerPackage: Number(medication.unitsPerPackage) || 0,
          },
        ]
      : []
  return medication.presentations.map((presentation, index) => ({
    presentation,
    doseUnit: medication.doseUnits?.[index] ?? medication.doseUnit,
    unitsPerPackage: sizeOf(index),
  }))
}

/** Unidad de dosis del tratamiento; si no eligió una, la principal del medicamento. */
export function treatmentDoseUnit(
  treatment: Treatment | undefined,
  medication: Medication | undefined,
) {
  return treatment?.doseUnit || medication?.doseUnit || ''
}

export function medicationName(medication: Medication | undefined): string {
  return (
    medication?.brandName ||
    medication?.genericName ||
    medication?.activeIngredient ||
    'Medicamento'
  )
}

/** Nombre del medicamento con su presentación, para impresiones: "Losartán · Tabletas 50 mg". */
export function medicationFullName(
  medication: Medication | undefined,
  treatment?: Treatment,
): string {
  const name = medicationName(medication)
  const presentation = (
    treatment?.presentation || medication?.presentation
  )?.trim()
  return presentation && !name.includes(presentation)
    ? `${name} · ${presentation}`
    : name
}

export function daysRemainingLabel(days: number | null): string {
  if (days === null) return '—'
  if (days < 0)
    return `Vencido hace ${Math.abs(days)} ${Math.abs(days) === 1 ? 'día' : 'días'}`
  if (days === 0) return 'Hoy'
  return `${days} ${days === 1 ? 'día' : 'días'}`
}

/**
 * Dosis y frecuencia como texto, p.ej. "1 tableta · Cada 8 horas". Con el
 * horario de dosis real (`schedule`) usa `frequencyLabel` para reflejar la
 * frecuencia tal cual se configuró (intervalo de horas/días, días de la
 * semana); sin horario, cae al cálculo genérico a partir de
 * `intakesPerDay`.
 */
export function treatmentPauta(
  treatment: Treatment,
  medication: Medication | undefined,
  schedule?:
    (DoseScheduleFrequency & { dosePerIntake?: string | number }) | null,
): string {
  const unit = treatmentDoseUnit(treatment, medication) || 'unidad'
  // El horario de dosis activo manda sobre `treatment.dosePerIntake`: ese
  // campo queda fijo desde que se creó el tratamiento, mientras que la
  // cantidad real por toma puede cambiar al abrir una nueva versión del
  // horario.
  const rawDose = schedule?.dosePerIntake ?? treatment.dosePerIntake
  const dose = `${formatQuantity(rawDose)} ${unit}`
  if (schedule)
    return `${dose} · ${frequencyLabel(schedule)} · Toma ${frequencyColumns(schedule).whenToTake}`
  const intakes = Number(treatment.intakesPerDay)
  return `${dose} · ${formatQuantity(
    treatment.intakesPerDay,
  )} ${intakes === 1 ? 'toma' : 'tomas'}/día`
}

export type DoseFrequencyType = 'daily' | 'interval' | 'weekly' | 'monthly'

export type DoseScheduleFrequency = {
  frequencyType: DoseFrequencyType
  times: string[]
  intervalHours: number | null
  anchorAt?: string | null
  weekdays: number[]
  monthdays?: number[]
}

export const MONTH_DAYS = Array.from({ length: 31 }, (_, index) => index + 1)

function sortedMonthdays(schedule: DoseScheduleFrequency): string {
  return [...(schedule.monthdays ?? [])].sort((a, b) => a - b).join(', ')
}

export const WEEKDAY_LABELS = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
] as const

/**
 * Cambio de dosis pedido desde una reposición: los mismos campos de texto que
 * `POST /treatments/:id/dose-schedules` (sin la fecha de vigencia). Queda
 * pendiente en la reposición y se aplica al tratamiento al marcarla entregada.
 */
export type PendingDoseChange = Record<string, string>

/** Frecuencia de una programación a partir de sus campos de texto, para poder mostrarla. */
export function frequencyFromFields(
  fields: PendingDoseChange,
): DoseScheduleFrequency {
  const list = (value?: string) =>
    value
      ? value
          .split(',')
          .map((part) => part.trim())
          .filter(Boolean)
      : []
  return {
    frequencyType: (fields.frequency_type ?? 'daily') as DoseFrequencyType,
    times: list(fields.times),
    intervalHours: fields.interval_hours ? Number(fields.interval_hours) : null,
    anchorAt: fields.anchor_at ?? null,
    weekdays: list(fields.weekdays).map(Number),
    monthdays: list(fields.monthdays).map(Number),
  }
}

export const WEEKDAY_SHORT_LABELS = [
  'Dom',
  'Lun',
  'Mar',
  'Mié',
  'Jue',
  'Vie',
  'Sáb',
] as const

/** Resumen legible de una frecuencia de dosis, sin las horas: la hora de toma se muestra aparte ("Toma …"). */
export function frequencyLabel(schedule: DoseScheduleFrequency): string {
  if (schedule.frequencyType === 'interval') {
    const hours = schedule.intervalHours ?? 0
    if (hours > 0 && hours % 24 === 0) {
      const days = hours / 24
      return `Cada ${days} ${days === 1 ? 'día' : 'días'}`
    }
    return `Cada ${hours} ${hours === 1 ? 'hora' : 'horas'}`
  }
  if (schedule.frequencyType === 'weekly') {
    const days = [...schedule.weekdays]
      .sort((a, b) => a - b)
      .map((day) => WEEKDAY_LABELS[day])
      .join(', ')
    return days || 'Sin días'
  }
  if (schedule.frequencyType === 'monthly') {
    if (isMonthEnd(schedule)) return 'Fin de mes'
    const days = sortedMonthdays(schedule)
    return days ? `Días ${days} de cada mes` : 'Sin días'
  }
  if (!schedule.times.length) return 'Según indicación'
  if (isEvenlySpacedDaily(schedule.times)) {
    const hours = 24 / schedule.times.length
    return `Cada ${hours} ${hours === 1 ? 'hora' : 'horas'}`
  }
  if (schedule.times.length === 1) return 'Una vez al día'
  return `${schedule.times.length} veces al día`
}

function to12Hour(time: string): string {
  const [hourStr, minuteStr] = time.split(':')
  const hour = Number(hourStr)
  const period = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 === 0 ? 12 : hour % 12
  return `${hour12}:${minuteStr} ${period}`
}

export type TimeOfDayParts = {
  hour12: number
  minute: number
  period: 'AM' | 'PM'
}

/** `"HH:mm"` (24h, como se guarda) -> partes en 12h, para un selector hora/minuto/AM-PM que no dependa del locale del navegador. */
export function timeToParts(time: string): TimeOfDayParts {
  const [hourStr, minuteStr] = (time || '08:00').split(':')
  const hour = Number(hourStr) || 0
  const period: 'AM' | 'PM' = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 === 0 ? 12 : hour % 12
  return { hour12, minute: Number(minuteStr) || 0, period }
}

/** Inverso de `timeToParts`: partes en 12h -> `"HH:mm"` (24h) para guardar. */
export function partsToTime(parts: TimeOfDayParts): string {
  const hour24 = (parts.hour12 % 12) + (parts.period === 'PM' ? 12 : 0)
  return `${String(hour24).padStart(2, '0')}:${String(parts.minute).padStart(2, '0')}`
}

/** `times` repartidas en intervalos iguales a lo largo de 24h - "cada N horas" guardado como daily, no una indicación de horas sueltas sin relación entre sí. */
function isEvenlySpacedDaily(times: string[]): boolean {
  if (times.length < 2) return false
  const minutesOf = (time: string) => {
    const [h, m] = time.split(':')
    return Number(h) * 60 + Number(m)
  }
  const sorted = [...times].map(minutesOf).sort((a, b) => a - b)
  const step = 1440 / sorted.length
  return sorted.every(
    (value, index) => value === (sorted[0]! + index * step) % 1440,
  )
}

/**
 * Frecuencia y hora de toma como dos columnas separadas, para la tabla
 * "Medicamentos del tratamiento" (Producto | Cantidad | Unidad | Frecuencia
 * | Toma). En intervalos de horas/días "Toma" muestra solo la hora de inicio
 * que el usuario indicó (`anchorAt`), aunque el horario se guarde repartido.
 */
export function frequencyColumns(schedule: DoseScheduleFrequency): {
  frequency: string
  whenToTake: string
} {
  if (schedule.frequencyType === 'interval') {
    const hours = schedule.intervalHours ?? 0
    if (hours > 0 && hours % 24 === 0) {
      const days = hours / 24
      const anchorTime = schedule.anchorAt
        ? to12Hour(new Date(schedule.anchorAt).toTimeString().slice(0, 5))
        : 'Según inicio'
      return {
        frequency: `Cada ${days} ${days === 1 ? 'día' : 'días'}`,
        whenToTake: anchorTime,
      }
    }
    return {
      frequency: `Cada ${hours} ${hours === 1 ? 'hora' : 'horas'}`,
      whenToTake: schedule.anchorAt
        ? to12Hour(new Date(schedule.anchorAt).toTimeString().slice(0, 5))
        : 'Según inicio',
    }
  }
  if (schedule.frequencyType === 'weekly') {
    const days = [...schedule.weekdays]
      .sort((a, b) => a - b)
      .map((day) => WEEKDAY_LABELS[day])
      .join(', ')
    return {
      frequency: days ? `Todos los ${days}` : 'Días específicos',
      whenToTake: schedule.times.length
        ? schedule.times.map(to12Hour).join(', ')
        : '—',
    }
  }
  if (schedule.frequencyType === 'monthly') {
    const days = sortedMonthdays(schedule)
    return {
      frequency: isMonthEnd(schedule)
        ? 'Fin de mes (último día de cada mes)'
        : days
          ? `Los días ${days} de cada mes`
          : 'Días específicos',
      whenToTake: schedule.times.length
        ? schedule.times.map(to12Hour).join(', ')
        : '—',
    }
  }
  if (!schedule.times.length)
    return { frequency: 'Diario', whenToTake: 'Según indicación' }
  if (isEvenlySpacedDaily(schedule.times)) {
    const hours = 24 / schedule.times.length
    return {
      frequency: `Cada ${hours} ${hours === 1 ? 'hora' : 'horas'}`,
      whenToTake: schedule.anchorAt
        ? to12Hour(new Date(schedule.anchorAt).toTimeString().slice(0, 5))
        : 'Según inicio',
    }
  }
  return {
    frequency: 'Diario',
    whenToTake: schedule.times.map(to12Hour).join(', '),
  }
}

/**
 * Horas del día en que caería cada toma si se reparten uniformemente cada
 * `intervalHours` horas a partir de `startTime` - lo que el usuario quiere
 * decir con "cada 8 horas según inicio" cuando 24 es múltiplo del intervalo.
 * Solo tiene sentido llamarla cuando `24 % intervalHours === 0`.
 */
export function computeDailyTimesFromInterval(
  startTime: string,
  intervalHours: number,
): string[] {
  const [hourStr, minuteStr] = startTime.split(':')
  const startMinutes = Number(hourStr) * 60 + Number(minuteStr)
  const stepMinutes = intervalHours * 60
  const count = Math.round(1440 / stepMinutes)
  const times: string[] = []
  for (let i = 0; i < count; i += 1) {
    const total = (startMinutes + i * stepMinutes) % 1440
    const hh = String(Math.floor(total / 60)).padStart(2, '0')
    const mm = String(total % 60).padStart(2, '0')
    times.push(`${hh}:${mm}`)
  }
  return times.sort()
}

export type FrequencyMode =
  'hours' | 'days' | 'weekday' | 'monthday' | 'monthend'

/**
 * "Fin de Mes" se guarda como el día 31 de un horario mensual: en los meses
 * con menos días la toma cae en el último día (28, 29 o 30), así que no
 * necesita un tipo de horario propio.
 */
export const MONTH_END_DAYS = [31]
export const DEFAULT_DOSE_TIME = '08:00'

const isMonthEnd = (schedule: { monthdays?: number[] }) =>
  schedule.monthdays?.length === 1 && schedule.monthdays[0] === 31

/** Hora de toma sugerida: desde las 6:00 AM si es cada 4 o 6 horas; si no, la de por defecto. */
export function suggestedStartTime(hoursPreset: string): string {
  return hoursPreset === '4' || hoursPreset === '6'
    ? '06:00'
    : DEFAULT_DOSE_TIME
}

/** Hora para una toma nueva: la de por defecto si está libre; si no, la siguiente hora libre. */
export function nextFreeDoseTime(taken: string[]): string {
  const used = new Set(taken)
  const [hour] = DEFAULT_DOSE_TIME.split(':').map(Number) as [number]
  for (let step = 0; step < 24; step += 1) {
    const candidate = `${String((hour + step) % 24).padStart(2, '0')}:00`
    if (!used.has(candidate)) return candidate
  }
  return DEFAULT_DOSE_TIME
}

const AVERAGE_DAYS_PER_MONTH = 30.4375
export const HOUR_PRESETS = ['4', '6', '8', '12', '24'] as const
export const DAY_PRESETS = ['2', '3', '7', '15', '30'] as const

export type DoseFrequencyFormValue = {
  frequencyMode: FrequencyMode
  hoursPreset: string
  customHours: string
  daysPreset: string
  customDays: string
  startTime: string
  weekdays: number[]
  /** Días del mes (1-31) del modo `monthday`. */
  monthdays: number[]
  /** Horas de toma de los modos `weekday` y `monthday` (solo uno está activo a la vez). */
  weekdayTimes: string[]
}

export function defaultDoseFrequencyValue(): DoseFrequencyFormValue {
  return {
    frequencyMode: 'hours',
    hoursPreset: '8',
    customHours: '',
    daysPreset: '30',
    customDays: '',
    startTime: DEFAULT_DOSE_TIME,
    weekdays: [],
    monthdays: [],
    weekdayTimes: [DEFAULT_DOSE_TIME],
  }
}

/** Alta de tratamiento: frecuencia y hora de toma sin elegir; la hora se sugiere al elegir la frecuencia. */
export function emptyDoseFrequencyValue(): DoseFrequencyFormValue {
  return {
    ...defaultDoseFrequencyValue(),
    hoursPreset: '',
    startTime: '',
    weekdayTimes: [''],
  }
}

export function isDoseFrequencyValid(value: DoseFrequencyFormValue): boolean {
  if (value.frequencyMode === 'weekday')
    return value.weekdays.length > 0 && value.weekdayTimes.some(Boolean)
  if (value.frequencyMode === 'monthday')
    return value.monthdays.length > 0 && value.weekdayTimes.some(Boolean)
  if (value.frequencyMode === 'monthend')
    return value.weekdayTimes.some(Boolean)
  if (value.startTime === '') return false
  if (value.frequencyMode === 'hours')
    return (
      value.hoursPreset !== '' &&
      (value.hoursPreset !== 'custom' || Number(value.customHours) > 0)
    )
  return value.daysPreset !== 'custom' || Number(value.customDays) > 0
}

/**
 * Convierte los 3 modos de la UI (intervalo de horas, intervalo de días,
 * días de la semana) en los campos que espera `POST
 * /treatments/:id/dose-schedules` (`frequency_type` + `times` /
 * `interval_hours`+`anchor_at` / `weekdays`+`times`, según el modo).
 * Reutilizada tanto por `DoseScheduleCard` (cambiar el horario de un
 * tratamiento ya creado) como por el formulario de alta (primer horario de
 * un tratamiento nuevo, sin autorización porque todavía no hay nada que
 * cambiar).
 */
export function buildDoseScheduleFields(
  value: DoseFrequencyFormValue,
  effectiveFrom: string,
): Record<string, string> {
  if (value.frequencyMode === 'weekday') {
    return {
      frequency_type: 'weekly',
      weekdays: value.weekdays.join(','),
      times: value.weekdayTimes.filter(Boolean).join(','),
    }
  }
  if (value.frequencyMode === 'monthday') {
    return {
      frequency_type: 'monthly',
      monthdays: value.monthdays.join(','),
      times: value.weekdayTimes.filter(Boolean).join(','),
    }
  }
  if (value.frequencyMode === 'monthend') {
    return {
      frequency_type: 'monthly',
      monthdays: MONTH_END_DAYS.join(','),
      times: value.weekdayTimes.filter(Boolean).join(','),
    }
  }
  const anchorAt = new Date(
    `${effectiveFrom}T${value.startTime}:00`,
  ).toISOString()
  if (value.frequencyMode === 'days') {
    const days = Number(
      value.daysPreset === 'custom' ? value.customDays : value.daysPreset,
    )
    return {
      frequency_type: 'interval',
      interval_hours: String(days * 24),
      anchor_at: anchorAt,
    }
  }
  const hours = Number(
    value.hoursPreset === 'custom' ? value.customHours : value.hoursPreset,
  )
  if (hours > 0 && 24 % hours === 0) {
    return {
      frequency_type: 'daily',
      times: computeDailyTimesFromInterval(value.startTime, hours).join(','),
      anchor_at: anchorAt,
    }
  }
  return {
    frequency_type: 'interval',
    interval_hours: String(hours),
    anchor_at: anchorAt,
  }
}

/**
 * Tasa de tomas/día de un horario de dosis ya guardado (el que muestra
 * "Programación de Dosis"), para que "Cobertura estimada" al editar un
 * tratamiento use la frecuencia real activa en vez del legado
 * `treatment.intakesPerDay`.
 */
export function dosesPerDayFromSchedule(
  schedule: DoseScheduleFrequency,
): number {
  if (schedule.frequencyType === 'interval') {
    const hours = schedule.intervalHours ?? 0
    return hours > 0 ? 24 / hours : 0
  }
  if (schedule.frequencyType === 'weekly') {
    const activeDays = schedule.weekdays.length
    const timesPerDay = schedule.times.length
    return activeDays > 0 && timesPerDay > 0
      ? (timesPerDay * activeDays) / 7
      : 0
  }
  if (schedule.frequencyType === 'monthly') {
    const activeDays = schedule.monthdays?.length ?? 0
    const timesPerDay = schedule.times.length
    return activeDays > 0 && timesPerDay > 0
      ? (timesPerDay * activeDays) / AVERAGE_DAYS_PER_MONTH
      : 0
  }
  return schedule.times.length
}

/**
 * Tasa de tomas/día que implica la programación elegida en `DoseFrequencyRow`,
 * para que "Cobertura estimada" (en el alta de tratamiento) refleje la
 * frecuencia real en vez del campo legado `intakesPerDay`, que en un
 * tratamiento nuevo nadie llega a editar y se queda fijo en 1.
 */
export function dosesPerDayFromFrequency(
  value: DoseFrequencyFormValue,
): number {
  if (value.frequencyMode === 'weekday') {
    const timesPerDay = Math.max(1, value.weekdayTimes.filter(Boolean).length)
    const activeDays = value.weekdays.length
    return activeDays > 0 && timesPerDay > 0
      ? (timesPerDay * activeDays) / 7
      : 0
  }
  if (value.frequencyMode === 'monthday') {
    const timesPerDay = Math.max(1, value.weekdayTimes.filter(Boolean).length)
    const activeDays = value.monthdays.length
    return activeDays > 0 && timesPerDay > 0
      ? (timesPerDay * activeDays) / AVERAGE_DAYS_PER_MONTH
      : 0
  }
  if (value.frequencyMode === 'monthend') {
    const timesPerDay = Math.max(1, value.weekdayTimes.filter(Boolean).length)
    return timesPerDay / AVERAGE_DAYS_PER_MONTH
  }
  if (value.frequencyMode === 'days') {
    const days = Number(
      value.daysPreset === 'custom' ? value.customDays : value.daysPreset,
    )
    return days > 0 ? 1 / days : 0
  }
  const hours = Number(
    value.hoursPreset === 'custom' ? value.customHours : value.hoursPreset,
  )
  return hours > 0 ? 24 / hours : 0
}

/** Precarga los 3 modos de la UI a partir de un DoseSchedule ya guardado (para "Cambiar dosis"). */
export function loadDoseFrequencyFromSchedule(
  schedule: DoseScheduleFrequency,
): DoseFrequencyFormValue {
  if (schedule.frequencyType === 'weekly') {
    return {
      ...defaultDoseFrequencyValue(),
      frequencyMode: 'weekday',
      weekdays: schedule.weekdays,
      weekdayTimes: schedule.times.length ? schedule.times : ['00:00'],
    }
  }
  if (schedule.frequencyType === 'monthly') {
    return {
      ...defaultDoseFrequencyValue(),
      frequencyMode: isMonthEnd(schedule) ? 'monthend' : 'monthday',
      monthdays: schedule.monthdays ?? [],
      weekdayTimes: schedule.times.length ? schedule.times : ['00:00'],
    }
  }
  if (schedule.frequencyType === 'interval') {
    const hours = schedule.intervalHours ?? 24
    const startTime = schedule.anchorAt
      ? new Date(schedule.anchorAt).toTimeString().slice(0, 5)
      : '08:00'
    if (hours % 24 === 0) {
      const days = String(hours / 24)
      return {
        ...defaultDoseFrequencyValue(),
        frequencyMode: 'days',
        startTime,
        daysPreset: (DAY_PRESETS as readonly string[]).includes(days)
          ? days
          : 'custom',
        customDays: days,
      }
    }
    return {
      ...defaultDoseFrequencyValue(),
      frequencyMode: 'hours',
      startTime,
      hoursPreset: 'custom',
      customHours: String(hours),
    }
  }
  const hours = schedule.times.length ? 24 / schedule.times.length : 24
  return {
    ...defaultDoseFrequencyValue(),
    frequencyMode: 'hours',
    startTime: schedule.anchorAt
      ? new Date(schedule.anchorAt).toTimeString().slice(0, 5)
      : ([...schedule.times].sort()[0] ?? '08:00'),
    hoursPreset: (HOUR_PRESETS as readonly string[]).includes(String(hours))
      ? String(hours)
      : 'custom',
    customHours: String(hours),
  }
}

const medicationChoiceFields = (values: TreatmentSaveValues) =>
  values.presentation ? { presentation: values.presentation } : {}

/**
 * Crea un tratamiento desde los valores de `TreatmentForm`: el tratamiento, la
 * receta adjunta y su primer horario de dosis (que nunca requiere autorización,
 * porque todavía no existe uno activo que se esté cambiando). Su primera
 * reposición queda en la etapa "Creado" del tablero, sin entrega registrada.
 */
export async function createTreatmentFromForm(
  patientId: string,
  values: TreatmentSaveValues,
  prescriptionGroupId?: string,
  /** Fecha de venta de su primera reposición. */
  expectedOn?: string,
  /** Con `false` se crea solo el tratamiento, sin su primera reposición. */
  withCycle = true,
): Promise<Treatment> {
  const body = {
    patient_id: patientId,
    ...(expectedOn ? { expected_on: expectedOn } : {}),
    ...(withCycle ? {} : { create_cycle: false }),
    medication_id: values.medicationId,
    ...medicationChoiceFields(values),
    branch_id: values.branchId,
    responsible_user_id: values.responsibleUserId || null,
    dose_per_intake: values.dosePerIntake,
    intakes_per_day: values.intakesPerDay,
    quantity_per_cycle: values.quantityPerCycle,
    delivered_quantity: values.deliveredQuantity ?? null,
    quantity_to_consume: values.quantityToConsume ?? null,
    notice_lead_days: values.noticeLeadDays,
    start_date: values.startDate,
    end_date: values.endDate || null,
    prescriber_name: values.prescriberName?.trim() || null,
    prescriber_id: values.prescriberId?.trim() || null,
    prescription_expires_on: values.prescriptionExpiresOn || null,
    notes: values.notes?.trim() || null,
    custom_values: values.customValues,
    ...(prescriptionGroupId
      ? { prescription_group_id: prescriptionGroupId }
      : {}),
  }
  const created = await api<Treatment>('/api/v1/treatments', {
    method: 'POST',
    body: JSON.stringify(body),
  })
  await uploadPrescriptionDocument(created.id, values.prescriptionFile)
  if (isDoseFrequencyValid(values)) {
    const form = new FormData()
    form.set('dose_per_intake', String(values.dosePerIntake))
    form.set('effective_from', values.startDate)
    for (const [key, value] of Object.entries(
      buildDoseScheduleFields(values, values.startDate),
    ))
      form.set(key, value)
    await api(
      `/api/v1/treatments/${encodeURIComponent(created.id)}/dose-schedules`,
      { method: 'POST', body: form },
    )
  }
  return created
}

/** Guarda los cambios de `TreatmentForm` sobre un tratamiento existente y sube la receta adjunta. */
export async function updateTreatmentFromForm(
  treatmentId: string,
  values: TreatmentSaveValues,
): Promise<Treatment> {
  const updated = await api<Treatment>(
    `/api/v1/treatments/${encodeURIComponent(treatmentId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify({
        medication_id: values.medicationId,
        ...medicationChoiceFields(values),
        branch_id: values.branchId,
        responsible_user_id: values.responsibleUserId || null,
        dose_per_intake: values.dosePerIntake,
        intakes_per_day: values.intakesPerDay,
        quantity_per_cycle: values.quantityPerCycle,
        delivered_quantity: values.deliveredQuantity ?? null,
        quantity_to_consume: values.quantityToConsume ?? null,
        notice_lead_days: values.noticeLeadDays,
        start_date: values.startDate,
        end_date: values.endDate || null,
        prescriber_name: values.prescriberName?.trim() || null,
        prescriber_id: values.prescriberId?.trim() || null,
        prescription_expires_on: values.prescriptionExpiresOn || null,
        notes: values.notes?.trim() || null,
        custom_values: values.customValues,
      }),
    },
  )
  await uploadPrescriptionDocument(treatmentId, values.prescriptionFile)
  if (values.printLabel) requestLabelPrint(treatmentId)
  return updated
}

/** Tiempo transcurrido entre dos fechas en años, meses, días, horas y minutos (omite las unidades en cero, salvo los minutos). */
export function elapsedLabel(from: Date, now: Date): string {
  let years = now.getFullYear() - from.getFullYear()
  let months = now.getMonth() - from.getMonth()
  let days = now.getDate() - from.getDate()
  let hours = now.getHours() - from.getHours()
  let minutes = now.getMinutes() - from.getMinutes()
  if (minutes < 0) {
    minutes += 60
    hours -= 1
  }
  if (hours < 0) {
    hours += 24
    days -= 1
  }
  if (days < 0) {
    days += new Date(now.getFullYear(), now.getMonth(), 0).getDate()
    months -= 1
  }
  if (months < 0) {
    months += 12
    years -= 1
  }
  if (years < 0) return '0 min'
  const parts = [
    [years, years === 1 ? 'año' : 'años'],
    [months, months === 1 ? 'mes' : 'meses'],
    [days, days === 1 ? 'día' : 'días'],
    [hours, hours === 1 ? 'hora' : 'horas'],
  ]
    .filter(([value]) => Number(value) > 0)
    .map(([value, unit]) => `${value} ${unit}`)
  parts.push(`${minutes} min`)
  return parts.join(', ')
}

export function createdBy(treatment: Treatment) {
  return (treatment as { created_by_user_id?: string | null })
    .created_by_user_id
}

export function createdText(createdAt: string) {
  const created = new Date(createdAt)
  if (Number.isNaN(created.getTime())) return ''
  const pad = (value: number) => String(value).padStart(2, '0')
  const hour = created.getHours() % 12 || 12
  return `${pad(created.getDate())}/${pad(created.getMonth() + 1)}/${created.getFullYear()}, ${hour}:${pad(created.getMinutes())} ${created.getHours() >= 12 ? 'PM' : 'AM'}`
}

export function noticeOn(treatment: Treatment, defaultDays?: number) {
  const days = treatment.noticeLeadDays ?? defaultDays
  const end = treatment.coverageEndOn?.slice(0, 10)
  if (days == null || !end) return null
  const [year = 0, month = 1, day = 1] = end.split('-').map(Number)
  const notice = new Date(year, month - 1, day - days)
  const date = formatDate(
    `${notice.getFullYear()}-${String(notice.getMonth() + 1).padStart(2, '0')}-${String(notice.getDate()).padStart(2, '0')}`,
  )
  return { date, suffix: `${days} ${days === 1 ? 'día' : 'días'} antes` }
}

export function remainingText(days: number) {
  if (days > 0) return `resta ${daysRemainingLabel(days)}`
  if (days === 0) return 'se acaba hoy'
  return daysRemainingLabel(days).toLowerCase()
}

/** Día en que toca avisar la reposición (fin de cobertura menos los días de aviso), como marca de tiempo UTC; null si no hay fin de cobertura. */
export function noticeDateMs(
  treatment: Treatment,
  defaultDays?: number,
): number | null {
  const end = treatment.coverageEndOn?.slice(0, 10)
  if (!end) return null
  const [year = 0, month = 1, day = 1] = end.split('-').map(Number)
  return Date.UTC(
    year,
    month - 1,
    day - (treatment.noticeLeadDays ?? defaultDays ?? 0),
  )
}

/** Tratamientos activos primero y, entre ellos, la reposición más cercana arriba (los ya vencidos van de primeros). */
export function sortByNextReplenishment(
  treatments: Treatment[],
  defaultDays?: number,
): Treatment[] {
  const key = (treatment: Treatment) => [
    treatment.status === 'active' ? 0 : 1,
    noticeDateMs(treatment, defaultDays) ?? Number.POSITIVE_INFINITY,
  ]
  return treatments
    .map((treatment, index) => ({ treatment, index, key: key(treatment) }))
    .sort(
      (a, b) =>
        a.key[0]! - b.key[0]! ||
        (a.key[1]! === b.key[1]! ? 0 : a.key[1]! < b.key[1]! ? -1 : 1) ||
        a.index - b.index,
    )
    .map((item) => item.treatment)
}
