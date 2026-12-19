import { weekDays, type WeeklySchedule } from '@/schemas/schedule'

export type FollowUpState =
  | 'creado'
  | 'avisado'
  | 'confirmado'
  | 'cancelado'
  | 'preparado'
  | 'entregado_mensajero'
  | 'entregado'
  | 'entregado_domicilio'
  | 'entregado_cliente'
  | 'compra_externa'
  | 'reenviar'

export type FollowUpField =
  | 'delivery_type'
  | 'pickup_at'
  | 'channel'
  | 'contact_name'
  | 'note'
  | 'delivered_by'
  | 'delivered_on'
  | 'delivered_at'
  | 'pharmacy'
  | 'purchased_on'
  | 'quantity'

export const FOLLOW_UP_LABELS: Record<FollowUpState, string> = {
  creado: 'Pendiente',
  avisado: 'Avisado',
  confirmado: 'Confirmado',
  cancelado: 'Cancelado',
  preparado: 'Preparado',
  entregado_mensajero: 'Entregado a Mensajero',
  entregado: 'Retiro Paciente',
  entregado_domicilio: 'Entregado a Domicilio',
  entregado_cliente: 'Entregado Paciente',
  compra_externa: 'Compra Externa',
  reenviar: 'Volver a Enviar',
}

/** Estado de seguimiento al que corresponde una etapa del tablero: por su nombre y, si no coincide, por su columna. */
export function followUpStateOfStage(stage: {
  name: string
  system_status: string
}): FollowUpState | null {
  const name = stage.name.trim().toLowerCase()
  const byName = (
    Object.entries(FOLLOW_UP_LABELS) as [FollowUpState, string][]
  ).find(([, label]) => label.toLowerCase() === name)
  if (byName) return byName[0]
  const byColumn: Record<string, FollowUpState> = {
    to_notify: 'creado',
    notified: 'avisado',
    confirmed: 'confirmado',
    prepared: 'preparado',
    closed: 'entregado_cliente',
  }
  return byColumn[stage.system_status] ?? null
}

export const FOLLOW_UP_CHANNELS = [
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'email', label: 'Gmail' },
  { value: 'telegram', label: 'Telegram' },
  { value: 'call', label: 'Llamada' },
] as const

export type FollowUpChannel = (typeof FOLLOW_UP_CHANNELS)[number]['value']

/** Cómo recibe el paciente su medicamento; una vez elegido viaja a los estados siguientes. */
export const FOLLOW_UP_DELIVERY_TYPES = [
  { value: 'cliente', label: 'Retira el cliente' },
  { value: 'mensajero', label: 'Mensajero' },
] as const

export type FollowUpDeliveryType =
  (typeof FOLLOW_UP_DELIVERY_TYPES)[number]['value']

export const FOLLOW_UP_FIELD_LABELS: Record<FollowUpField, string> = {
  delivery_type: 'Tipo de Entrega',
  pickup_at: 'Fecha y Hora de Recogida',
  channel: 'Canal de Comunicación',
  contact_name: 'Persona con quien Habló',
  note: 'Nota',
  delivered_by: 'Persona que Entrega',
  delivered_on: 'Fecha de Entrega',
  delivered_at: 'Fecha y Hora de Entrega al Cliente',
  pharmacy: 'Farmacia',
  purchased_on: 'Fecha de Compra',
  quantity: 'Cantidad',
}

/** Campos que pide cada estado destino, en el orden en que se muestran. */
export const FOLLOW_UP_FIELDS: Record<
  FollowUpState,
  readonly { field: FollowUpField; required: boolean }[]
> = {
  creado: [],
  avisado: [
    { field: 'channel', required: true },
    { field: 'contact_name', required: true },
    { field: 'note', required: false },
  ],
  confirmado: [
    { field: 'channel', required: true },
    { field: 'contact_name', required: true },
    { field: 'note', required: false },
  ],
  cancelado: [
    { field: 'channel', required: true },
    { field: 'contact_name', required: true },
    { field: 'note', required: true },
  ],
  preparado: [
    { field: 'delivery_type', required: false },
    { field: 'note', required: false },
  ],
  entregado_mensajero: [
    { field: 'delivery_type', required: false },
    { field: 'delivered_at', required: false },
    { field: 'note', required: false },
  ],
  entregado: [
    { field: 'delivery_type', required: false },
    { field: 'pickup_at', required: false },
    { field: 'delivered_by', required: false },
    { field: 'note', required: false },
  ],
  entregado_domicilio: [
    { field: 'delivery_type', required: false },
    { field: 'delivered_by', required: true },
    { field: 'delivered_at', required: false },
    { field: 'note', required: false },
  ],
  entregado_cliente: [
    { field: 'delivery_type', required: false },
    { field: 'note', required: false },
  ],
  compra_externa: [
    { field: 'pharmacy', required: true },
    { field: 'purchased_on', required: true },
    { field: 'quantity', required: true },
    { field: 'contact_name', required: true },
    { field: 'note', required: false },
  ],
  reenviar: [{ field: 'note', required: true }],
}

export type FollowUpValues = Partial<Record<FollowUpField, string>>

/** Campos obligatorios del estado destino que siguen vacíos. */
export function missingFollowUpFields(
  to: FollowUpState,
  values: FollowUpValues,
): FollowUpField[] {
  return FOLLOW_UP_FIELDS[to]
    .filter(({ required, field }) => required && !values[field]?.trim())
    .map(({ field }) => field)
}

/** Cuerpo del POST: solo los campos que pide el estado, sin vacíos. */
export function followUpBody(
  to: FollowUpState,
  values: FollowUpValues,
  now: Date = new Date(),
): Record<string, string | number> {
  const body: Record<string, string | number> = {}
  // La entrega al cliente (único cierre) se registra con la fecha y hora de este momento.
  if (to === 'entregado_cliente') {
    body.delivered_at = now.toISOString()
    body.delivered_on = localDateTime(now).slice(0, 10)
  }
  for (const { field } of FOLLOW_UP_FIELDS[to]) {
    const value = values[field]?.trim()
    if (!value) continue
    if (field === 'delivered_at' || field === 'pickup_at') {
      const at = new Date(value)
      if (Number.isNaN(at.getTime())) continue
      body[field] = at.toISOString()
      body[field === 'delivered_at' ? 'delivered_on' : 'pickup_on'] =
        value.slice(0, 10)
      continue
    }
    body[field] = field === 'quantity' ? Number(value) : value
  }
  return body
}

/** Horario que limita la recogida: el de la sucursal o, si no tiene, el de la compañía. */
export type PickupHours = {
  schedule: WeeklySchedule
  source: 'branch' | 'company'
}

const clock12 = (time: string) => {
  const [hour = 0, minute = 0] = time.split(':').map(Number)
  return `${hour % 12 === 0 ? 12 : hour % 12}:${String(minute).padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`
}

/** Motivo por el que «AAAA-MM-DDTHH:mm» queda fuera del horario, o null si está dentro o no hay horario. */
export function pickupProblem(
  value: string,
  hours: PickupHours | null | undefined,
): string | null {
  const [date = '', time = ''] = value.split('T')
  const weekday = new Date(`${date}T00:00`).getDay()
  if (!hours || !date || !time || Number.isNaN(weekday)) return null
  const day = hours.schedule[weekDays[(weekday + 6) % 7]!.key]
  const place = hours.source === 'branch' ? 'La sucursal' : 'La compañía'
  if (!day.open) return `${place} no abre ese día.`
  if (time < day.from || time > day.to)
    return `La hora de recogida debe estar entre ${clock12(day.from)} y ${clock12(day.to)}.`
  return null
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Ajusta «AAAA-MM-DDTHH:mm» al cuarto de hora más cercano (00, 15, 30, 45). */
export function snapToQuarter(value: string): string {
  const at = new Date(value)
  if (!value || Number.isNaN(at.getTime())) return value
  return localDateTime(new Date(Math.round(at.getTime() / 900000) * 900000))
}

function localDateTime(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export const todayLocal = (now: Date = new Date()) =>
  localDateTime(now).slice(0, 10)

/** Recogida sugerida: dentro de 4 h, sin pasar de la hora de cierre de hoy; si hoy ya cerró, la apertura del siguiente día laborable. */
function suggestedPickup(now: Date, hours?: PickupHours | null): string {
  const soon = snapToQuarter(
    localDateTime(new Date(now.getTime() + 4 * 60 * 60 * 1000)),
  )
  if (!hours) return soon
  const today = todayLocal(now)
  const todaySchedule = hours.schedule[weekDays[(now.getDay() + 6) % 7]!.key]
  if (todaySchedule.open && localDateTime(now).slice(11) < todaySchedule.to) {
    const clock = soon.slice(0, 10) === today ? soon.slice(11) : '99:99'
    return `${today}T${
      clock < todaySchedule.from
        ? todaySchedule.from
        : clock > todaySchedule.to
          ? todaySchedule.to
          : clock
    }`
  }
  for (let ahead = 1; ahead <= 7; ahead++) {
    const date = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + ahead,
    )
    const day = hours.schedule[weekDays[(date.getDay() + 6) % 7]!.key]
    if (day.open) return `${localDateTime(date).slice(0, 10)}T${day.from}`
  }
  return ''
}

/** Entrega al cliente sugerida: el despacho (ahora, sin pasar del cierre de hoy) más 2 h. */
function suggestedCourierDelivery(
  now: Date,
  hours?: PickupHours | null,
): string {
  const TWO_HOURS = 2 * 60 * 60 * 1000
  let dispatch = localDateTime(now)
  if (hours) {
    const today = todayLocal(now)
    const schedule = hours.schedule[weekDays[(now.getDay() + 6) % 7]!.key]
    if (schedule.open) {
      if (dispatch.slice(11) > schedule.to)
        dispatch = `${today}T${schedule.to}`
    } else {
      for (let ahead = 1; ahead <= 7; ahead++) {
        const date = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() + ahead,
        )
        const day = hours.schedule[weekDays[(date.getDay() + 6) % 7]!.key]
        if (day.open) {
          dispatch = `${localDateTime(date).slice(0, 10)}T${day.from}`
          break
        }
      }
    }
  }
  return snapToQuarter(
    localDateTime(new Date(new Date(dispatch).getTime() + TWO_HOURS)),
  )
}

export function followUpDefaults(
  to: FollowUpState,
  now: Date = new Date(),
  pickupHours?: PickupHours | null,
): FollowUpValues {
  if (to === 'entregado')
    return { pickup_at: suggestedPickup(now, pickupHours) }
  if (to === 'entregado_mensajero')
    return { delivered_at: suggestedCourierDelivery(now, pickupHours) }
  if (to === 'entregado_domicilio')
    return { delivered_at: snapToQuarter(localDateTime(now)) }
  return {}
}

const STATE_BY_STATUS: Record<string, FollowUpState> = {
  to_notify: 'creado',
  notified: 'avisado',
  confirmed: 'confirmado',
  prepared: 'preparado',
}

/** Estado de seguimiento de una reposición abierta; «Cancelado» y «Entregado a Mensajero» son etapas, no estados del ciclo. */
export function openFollowUpState(
  status: string,
  stageName: string | null | undefined,
): FollowUpState {
  const stage = stageName?.trim().toLowerCase()
  if (stage === 'cancelado') return 'cancelado'
  if (stage === 'entregado a mensajero') return 'entregado_mensajero'
  if (stage === 'retiro cliente' || stage === 'retiro paciente')
    return 'entregado'
  return STATE_BY_STATUS[status] ?? 'creado'
}

/** «2 días, 3 horas, 15 minutos»; omite los días y las horas iniciales que valen cero. */
export function formatElapsed(ms: number): string {
  const totalMinutes = Math.floor(Math.abs(ms) / 60000)
  const days = Math.floor(totalMinutes / 1440)
  const hours = Math.floor((totalMinutes % 1440) / 60)
  const minutes = totalMinutes % 60
  const unit = (n: number, one: string, many: string) =>
    `${n} ${n === 1 ? one : many}`
  const parts: string[] = []
  if (days > 0) parts.push(unit(days, 'día', 'días'))
  if (days > 0 || hours > 0) parts.push(unit(hours, 'hora', 'horas'))
  parts.push(unit(minutes, 'minuto', 'minutos'))
  return parts.join(', ')
}
