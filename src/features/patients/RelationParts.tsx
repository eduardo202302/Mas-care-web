import type { ReactNode } from 'react'
import { Plus, Search, Star, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'

/** Encabezado de las pestañas Médicos/Tratamientos/Condiciones del paciente. */
export function RelationTabHeader({
  description,
  addLabel,
  canWrite,
  onAdd,
  primary = false,
}: {
  description: string
  addLabel: string
  canWrite: boolean
  onAdd: () => void
  primary?: boolean
}) {
  return (
    <div className="flex items-center justify-between">
      <p className="text-muted text-sm">{description}</p>
      {canWrite && (
        <Button
          type="button"
          variant={primary ? 'primary' : undefined}
          className={primary ? 'h-7 shrink-0 px-2 text-xs' : 'shrink-0'}
          onClick={onAdd}
        >
          <Plus className={primary ? 'size-3.5' : 'size-4'} />
          {addLabel}
        </Button>
      )}
    </div>
  )
}

/** Con `scroll`, la lista muestra unas 3 filas y el resto se desplaza. */
export function RelationList({
  children,
  scroll = false,
}: {
  children: ReactNode
  scroll?: boolean
}) {
  return (
    <ul className={scroll ? 'grid max-h-52 shrink-0 overflow-y-auto pr-1' : 'grid'}>
      {children}
    </ul>
  )
}

/** Fila de la lista, todas al mismo nivel y separadas por una línea fina; `actions` va a la derecha. */
export function RelationRow({
  children,
  actions,
}: {
  children: ReactNode
  actions?: ReactNode
}) {
  return (
    <li className="border-tealmax/30 flex items-start justify-between gap-2 border-b px-3 py-2.5 last:border-b-0">
      <div>{children}</div>
      {actions}
    </li>
  )
}

/** Estrella (marcar como principal) y X (quitar) de una fila. */
export function RelationActions({
  onSetPrimary,
  onRemove,
}: {
  /** Omitirlo cuando el elemento ya es el principal. */
  onSetPrimary?: () => void
  onRemove: () => void
}) {
  return (
    <div className="flex shrink-0 gap-1">
      {onSetPrimary && (
        <button
          type="button"
          title="Marcar como principal"
          onClick={onSetPrimary}
          className="group text-muted hover:text-tealmax"
        >
          <Star className="text-cuidado group-hover:fill-cuidado size-4" />
        </button>
      )}
      <button
        type="button"
        title="Quitar"
        onClick={onRemove}
        className="text-muted hover:text-red-600"
      >
        <X className="size-4" />
      </button>
    </div>
  )
}

/**
 * Botón del encabezado de Condiciones/Médicos: sin elementos dice "Agregar";
 * con uno o más, es un solo botón con los iconos "+" y lupa.
 */
export function RelationHeaderActions({
  hasItems,
  label,
  onAdd,
}: {
  hasItems: boolean
  label: string
  onAdd: () => void
}) {
  if (!hasItems)
    return (
      <Button
        type="button"
        variant="soft"
        className="h-7 px-2 text-xs"
        onClick={onAdd}
      >
        <Plus className="size-3.5" />
        Agregar
      </Button>
    )
  return (
    <Button
      type="button"
      variant="soft"
      className="h-7 gap-1 px-2"
      aria-label={label}
      title={label}
      onClick={onAdd}
    >
      <Plus className="size-3.5" />
      <Search className="size-3.5" />
    </Button>
  )
}

export function PrincipalBadge({ className = 'ml-2' }: { className?: string }) {
  return (
    <span
      className={`bg-tealmax/10 text-tealmax rounded-full px-2 py-0.5 text-[11px] font-semibold ${className}`}
    >
      Principal
    </span>
  )
}
