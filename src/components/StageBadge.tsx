import {
  Bell,
  Circle,
  CircleCheck,
  CircleX,
  Clock,
  Package,
  PackageCheck,
  RotateCcw,
  ShoppingBag,
  Store,
  Truck,
  type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type StageTone = { bg: string; fg: string; Icon: LucideIcon }

const tones: Record<string, StageTone> = {
  pendiente: { bg: '#FFF3CD', fg: '#8A5A00', Icon: Clock },
  avisado: { bg: '#DCEEFF', fg: '#1B5FA8', Icon: Bell },
  confirmado: { bg: '#DDF5E8', fg: '#1B7A4B', Icon: CircleCheck },
  cancelado: { bg: '#FCE4E4', fg: '#B3261E', Icon: CircleX },
  preparado: { bg: '#EEE5FA', fg: '#6A3FB0', Icon: Package },
  'entregado a mensajero': { bg: '#DDEFF8', fg: '#1A6B8F', Icon: Truck },
  'retiro paciente': { bg: '#E9E9EF', fg: '#55566A', Icon: ShoppingBag },
  'entregado paciente': { bg: '#D5F2E7', fg: '#167A55', Icon: PackageCheck },
  'compra externa': { bg: '#D9F0F3', fg: '#1A6B78', Icon: Store },
  'volver a enviar': { bg: '#FFE8D1', fg: '#A8520A', Icon: RotateCcw },
}

// Nombres con los que la interfaz llama a la misma etapa.
const aliases: Record<string, string> = {
  creado: 'pendiente',
  'retiro cliente': 'retiro paciente',
  'entregado cliente': 'entregado paciente',
  'entregado a domicilio': 'entregado paciente',
}

/** Color y icono de una etapa del tablero; una etapa con otro nombre usa su propio color. */
export function stageTone(
  name: string | null | undefined,
  fallbackColor?: string,
): StageTone {
  const key = (name ?? '').trim().toLowerCase()
  return (
    tones[aliases[key] ?? key] ?? {
      bg: fallbackColor ? `${fallbackColor}22` : '#E9E9EF',
      fg: fallbackColor ?? '#55566A',
      Icon: Circle,
    }
  )
}

/** Para el `renderOption` de un `Select` de estados: la opción se ve como su etiqueta de estado. */
export const renderStageOption = (option: { label: string }) => (
  <StageBadge name={option.label} />
)

/** Solo el icono de la etapa, en su color. */
export function StageIcon({
  name,
  color,
  className,
}: {
  name: string | null | undefined
  color?: string
  className?: string
}) {
  const tone = stageTone(name, color)
  return (
    <tone.Icon
      aria-hidden="true"
      className={cn('shrink-0', className)}
      style={{ color: tone.fg }}
    />
  )
}

/** Etiqueta de una etapa con su color y su icono. */
export function StageBadge({
  name,
  label,
  color,
  className,
  dark = false,
  strong = false,
  children,
}: {
  name: string | null | undefined
  /** Texto a mostrar si es distinto del nombre (p. ej. «Entregado Paciente»). */
  label?: string
  color?: string
  className?: string
  /** Paso que no se cumplió (p. ej. el mensajero no pudo entregar): se pinta en negro. */
  dark?: boolean
  /** Fondo más marcado, con borde del mismo color, para destacar el estado. */
  strong?: boolean
  children?: ReactNode
}) {
  const tone = stageTone(name, color)
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap',
        className,
      )}
      style={
        dark
          ? { backgroundColor: '#1F2937', color: '#FFFFFF' }
          : strong
            ? {
                backgroundColor: `color-mix(in srgb, ${tone.fg} 22%, white)`,
                border: `2px solid color-mix(in srgb, ${tone.fg} 45%, white)`,
                color: tone.fg,
              }
            : { backgroundColor: tone.bg, color: tone.fg }
      }
    >
      <tone.Icon aria-hidden="true" className="size-3.5 shrink-0" />
      {label ?? name}
      {children}
    </span>
  )
}
