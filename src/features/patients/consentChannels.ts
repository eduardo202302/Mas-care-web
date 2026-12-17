import type { components } from '@/lib/api-types'

export const PAYMENT_METHODS = [
  { value: 'cash', label: 'Efectivo' },
  { value: 'card', label: 'Tarjeta' },
  { value: 'transfer', label: 'Transferencia' },
] as const

export type ConsentChannel = components['schemas']['ConsentInput']['channel']

/** Todos los canales de comunicación del sistema. */
export const CHANNELS: { value: ConsentChannel; label: string }[] = [
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'call', label: 'Llamada' },
  { value: 'sms', label: 'SMS' },
  { value: 'telegram', label: 'Telegram' },
  { value: 'email', label: 'Gmail' },
]
