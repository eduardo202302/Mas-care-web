import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import {
  CalendarX2,
  ChevronDown,
  MessageCircle,
  MoreHorizontal,
  Pencil,
} from 'lucide-react'
import { BranchTag } from '@/components/BranchTag'
import { StatusChip } from '@/components/StatusChip'
import {
  DragHandle,
  type DragHandleProps,
} from '@/components/kanban/KanbanBoard'
import {
  daysRemainingLabel,
  derivedStatusLabel,
  formatDate,
  formatQuantity,
} from '@/lib/treatments'
import {
  cycleStatusLabels,
  isOpenCycle,
  openCycleStatuses,
  stockLevelDot,
  stockLevelLabels,
  type BoardCard,
  type CycleStatus,
} from '@/lib/board'
import { cn } from '@/lib/cn'

const chipSize = 'px-1.5 py-px text-[10px] leading-4'

export function CycleCard({
  card,
  canMove,
  canWrite,
  dragHandleProps,
  onEdit,
  onNotice,
  onMoveTo,
}: {
  card: BoardCard
  canMove: boolean
  canWrite: boolean
  dragHandleProps?: DragHandleProps
  onEdit: () => void
  onNotice: () => void
  onMoveTo: (status: CycleStatus) => void
}) {
  const open = isOpenCycle(card)
  const canDoSomething = canMove || canWrite
  const derived = derivedStatusLabel(card.derived_status)
  const stock = card.stock_level
  const closed = card.status === 'delivered' || card.status === 'not_picked_up'

  return (
    <article
      {...(dragHandleProps?.listeners ?? {})}
      className={cn(
        'border-border shadow-card relative rounded-xl border bg-white p-3 transition',
        'hover:border-tealmax/40',
        dragHandleProps && 'cursor-grab active:cursor-grabbing',
      )}
      aria-label={`Tarjeta de ${card.patient.nombre}, ${card.medication.nombre}`}
    >
      <div className="flex items-start justify-between gap-1">
        <div className="min-w-0 flex-1">
          <Link
            to={`/pacientes/${card.patient.id}`}
            className="text-petroleo hover:text-tealmax line-clamp-2 text-sm font-semibold hover:underline"
          >
            {card.patient.nombre}
          </Link>
          <p className="text-ink mt-1 text-xs font-medium">
            {card.medication.nombre}
          </p>
          <p className="text-muted text-[11px]">
            {card.medication.presentacion}
            {card.numeric_id ? ` · ID ${card.numeric_id}` : ''}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <div className="flex items-center gap-0.5">
            {dragHandleProps && (
              <DragHandle
                label={`${card.patient.nombre}, ${card.medication.nombre}`}
                dragHandleProps={dragHandleProps}
              />
            )}
            {canDoSomething && (
              <CycleCardMenu
                card={card}
                open={open}
                canMove={canMove}
                canWrite={canWrite}
                onEdit={onEdit}
                onNotice={onNotice}
                onMoveTo={onMoveTo}
              />
            )}
          </div>
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {card.status === 'delivered' || card.status === 'not_picked_up' ? (
              <span
                className={cn(
                  `inline-flex items-center rounded-full border font-semibold ${chipSize}`,
                  card.status === 'delivered'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-amber-200 bg-amber-50 text-amber-950',
                )}
              >
                {cycleStatusLabels[card.status]}
              </span>
            ) : derived ? (
              <StatusChip status={derived} className={chipSize} />
            ) : null}
            {card.prescription_flag && (
              <StatusChip status="Receta por renovar" className={chipSize} />
            )}
          </div>
        </div>
      </div>

      <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
        <CardFact label="Fecha de venta">
          {formatDate(card.expected_on)}
        </CardFact>
        <CardFact label="Cantidad" green>
          {formatQuantity(card.expected_quantity)}
        </CardFact>
        {card.days_remaining !== null && !closed && (
          <CardFact label="Cobertura" green>
            {daysRemainingLabel(card.days_remaining)}
          </CardFact>
        )}
        <CardFact label="Responsable">
          {card.responsible?.nombre ?? '—'}
        </CardFact>
        {closed && card.closed_at && (
          <CardFact label="Cierre">{formatDate(card.closed_at)}</CardFact>
        )}
      </dl>

      <div className="border-border mt-2 flex flex-wrap items-center justify-between gap-2 border-t pt-2">
        <BranchTag
          name={card.branch.nombre}
          labelColor={card.branch.label_color}
          className="text-[11px]"
        />
        {stock && (
          <span
            className="text-muted inline-flex items-center gap-1.5 text-[11px]"
            title={
              card.stock_reviewed_at
                ? `Revisado ${formatDate(card.stock_reviewed_at)}`
                : undefined
            }
          >
            <span
              aria-hidden="true"
              className={cn('size-2 rounded-full', stockLevelDot[stock])}
            />
            {stockLevelLabels[stock]}
          </span>
        )}
      </div>
    </article>
  )
}

function CardFact({
  label,
  children,
  green = false,
}: {
  label: string
  children: ReactNode
  green?: boolean
}) {
  return (
    <div className="min-w-0">
      <dt className="text-muted">{label}</dt>
      <dd
        className={cn(
          'mt-0.5 truncate font-semibold',
          green ? 'text-[#0a8a35]' : 'text-ink',
        )}
      >
        {children}
      </dd>
    </div>
  )
}

const MENU_WIDTH = 240

function CycleCardMenu({
  card,
  open,
  canMove,
  canWrite,
  onEdit,
  onNotice,
  onMoveTo,
}: {
  card: BoardCard
  open: boolean
  canMove: boolean
  canWrite: boolean
  onEdit: () => void
  onNotice: () => void
  onMoveTo: (status: CycleStatus) => void
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [moveOpen, setMoveOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  // El menú se dibuja fuera de la columna (portal) para que su desplazamiento no lo recorte.
  const [position, setPosition] = useState<{
    top: number
    left: number
  } | null>(null)

  function toggleMenu() {
    if (menuOpen) {
      setMenuOpen(false)
      return
    }
    const rect = containerRef.current?.getBoundingClientRect()
    if (rect)
      setPosition({
        top: rect.bottom + 4,
        left: Math.max(8, rect.right - MENU_WIDTH),
      })
    setMenuOpen(true)
  }

  useEffect(() => {
    if (!menuOpen) return
    function close(event: MouseEvent) {
      const target = event.target as Node
      if (
        !containerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setMenuOpen(false)
        setMoveOpen(false)
      }
    }
    function dismiss() {
      setMenuOpen(false)
      setMoveOpen(false)
    }
    window.addEventListener('scroll', dismiss, true)
    window.addEventListener('resize', dismiss)
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setMoveOpen(false)
      }
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', escape)
      window.removeEventListener('scroll', dismiss, true)
      window.removeEventListener('resize', dismiss)
    }
  }, [menuOpen])

  function run(action: () => void) {
    setMenuOpen(false)
    setMoveOpen(false)
    action()
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={`Acciones de ${card.patient.nombre}`}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        onClick={toggleMenu}
        className="text-muted hover:bg-surface hover:text-petroleo grid size-7 place-items-center rounded-md transition"
      >
        <MoreHorizontal className="size-4" />
      </button>
      {menuOpen &&
        position &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={`Acciones de ${card.patient.nombre}`}
            style={{
              top: position.top,
              left: position.left,
              width: MENU_WIDTH,
            }}
            className="border-border fixed z-50 rounded-xl border bg-white p-1.5 shadow-xl"
          >
            {canWrite && (
              <MenuButton
                icon={Pencil}
                label="Editar"
                onClick={() => run(onEdit)}
              />
            )}
            {open && canWrite && (
              <MenuButton
                icon={MessageCircle}
                label="Seguimiento"
                className="text-coral hover:bg-coral/10"
                onClick={() => run(onNotice)}
              />
            )}
            {open && canMove && (
              <div className="border-border mt-1 border-t pt-1">
                <button
                  type="button"
                  role="menuitem"
                  aria-expanded={moveOpen}
                  className="text-ink hover:bg-surface flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm"
                  onClick={() => setMoveOpen((value) => !value)}
                >
                  <CalendarX2 className="size-4" />
                  Mover A…
                  <ChevronDown
                    className={`ml-auto size-3.5 transition ${moveOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {moveOpen && (
                  <div className="grid gap-0.5 pb-1 pl-6">
                    {openCycleStatuses
                      .filter((status) => status !== card.status)
                      .map((status) => (
                        <button
                          key={status}
                          type="button"
                          role="menuitem"
                          className="text-ink hover:bg-surface rounded-md px-2 py-1.5 text-left text-xs"
                          onClick={() => run(() => onMoveTo(status))}
                        >
                          {cycleStatusLabels[status]}
                        </button>
                      ))}
                  </div>
                )}
              </div>
            )}
          </div>,
          document.body,
        )}
    </div>
  )
}

function MenuButton({
  icon: Icon,
  label,
  onClick,
  className,
}: {
  icon: typeof MessageCircle
  label: string
  onClick: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={cn(
        'text-ink hover:bg-surface flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm',
        className,
      )}
    >
      <Icon className="size-4" />
      {label}
    </button>
  )
}
