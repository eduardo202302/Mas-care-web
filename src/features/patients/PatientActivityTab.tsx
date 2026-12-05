import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  Check,
  ChevronDown,
  ClipboardList,
  FileText,
  ListChecks,
  Mail,
  Phone,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { ActivityTimeline } from '@/components/ActivityHistory'
import { EmptyState } from '@/components/EmptyState'
import { Pagination } from '@/components/Pagination'
import { api } from '@/lib/http'
import { PAGE_ROWS, pageQuery } from '@/lib/paging'
import type { paths } from '@/lib/api-types'
import {
  taskDueLabel,
  taskStatusLabel,
  taskTypeLabel,
  type TaskList,
} from '@/lib/operations'
import { cn } from '@/lib/cn'

export type ActivityKind = 'note' | 'email' | 'call' | 'task' | 'meeting'

type KindInfo = {
  kind: ActivityKind
  singular: string
  plural: string
  icon: LucideIcon
  color: string
  background: string
  border: string
}

export const activityKinds: KindInfo[] = [
  {
    kind: 'note',
    singular: 'Nota',
    plural: 'Notas',
    icon: FileText,
    color: '#b7791f',
    background: 'radial-gradient(circle at 35% 25%, #fff3c4, #fbd978)',
    border: '#f4d68a',
  },
  {
    kind: 'email',
    singular: 'Correo',
    plural: 'Correos',
    icon: Mail,
    color: '#1f7fc4',
    background: 'radial-gradient(circle at 35% 25%, #e3f3ff, #a9d7f6)',
    border: '#a5d2f0',
  },
  {
    kind: 'call',
    singular: 'Llamada',
    plural: 'Llamadas',
    icon: Phone,
    color: '#0a9b62',
    background: 'radial-gradient(circle at 35% 25%, #dcf8e9, #9be3bf)',
    border: '#8fdcb6',
  },
  {
    kind: 'task',
    singular: 'Tarea',
    plural: 'Tareas',
    icon: ClipboardList,
    color: '#7b4fc9',
    background: 'radial-gradient(circle at 35% 25%, #f1e6ff, #d3b9f5)',
    border: '#cdb0f0',
  },
  {
    kind: 'meeting',
    singular: 'Reunión',
    plural: 'Reuniones',
    icon: Users,
    color: '#0f8a8c',
    background: 'radial-gradient(circle at 35% 25%, #dcf8f4, #9fe3dc)',
    border: '#92dbd3',
  },
]

export const activityKindInfo = (kind: ActivityKind) =>
  activityKinds.find((item) => item.kind === kind)!

function KindIcon({ info, className }: { info: KindInfo; className?: string }) {
  const Icon = info.icon
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid shrink-0 place-items-center rounded-full border',
        className,
      )}
      style={{
        color: info.color,
        background: info.background,
        borderColor: info.border,
        boxShadow:
          '0 4px 8px -4px rgb(7 120 90 / 40%), inset 0 2px 3px rgb(255 255 255 / 85%)',
      }}
    >
      <Icon className="size-[55%]" strokeWidth={1.8} />
    </span>
  )
}

/** Desplegable para elegir qué registros del paciente ver: notas, correos, llamadas, tareas o reuniones. */
export function ActivityKindMenu({
  kinds,
  value,
  onSelect,
}: {
  kinds: ActivityKind[]
  value: ActivityKind | null
  onSelect: (kind: ActivityKind) => void
}) {
  const [open, setOpen] = useState(false)
  const [box, setBox] = useState<{
    left: number
    top: number
    width: number
  } | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const selected = value ? activityKindInfo(value) : null

  useLayoutEffect(() => {
    if (!open) return
    const rect = triggerRef.current?.getBoundingClientRect()
    if (rect)
      setBox({ left: rect.left, top: rect.bottom + 6, width: rect.width })
  }, [open])

  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (
        !triggerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      )
        close()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close()
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', close)
    window.addEventListener('scroll', close, true)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', close)
      window.removeEventListener('scroll', close, true)
    }
  }, [open])

  return (
    <div className="px-1 pb-3">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className={cn(
          'border-border text-ink focus-visible:ring-tealmax flex w-full items-center gap-3 rounded-xl border bg-white px-3 py-2 text-left shadow-sm transition hover:bg-[#f3fbf6] focus-visible:ring-2 focus-visible:outline-none',
          open && 'border-tealmax ring-tealmax/15 ring-2',
        )}
      >
        {selected ? (
          <KindIcon info={selected} className="size-8" />
        ) : (
          <span
            aria-hidden="true"
            className="bg-modulos text-cuidado grid size-8 shrink-0 place-items-center rounded-full"
          >
            <ListChecks className="size-4" />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">
            {selected ? selected.plural : 'Actividad del paciente'}
          </span>
          <span className="text-muted block truncate text-xs">
            {selected
              ? `Ver todas las ${selected.plural.toLowerCase()}`
              : 'Notas, correos, llamadas, tareas y reuniones'}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            'text-muted size-4 shrink-0 transition-transform',
            open && 'rotate-180',
          )}
        />
      </button>
      {open &&
        box &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label="Actividad del paciente"
            style={{
              position: 'fixed',
              left: box.left,
              top: box.top,
              width: Math.max(box.width, 240),
            }}
            className="border-border z-[60] grid gap-0.5 rounded-xl border bg-white p-1.5 shadow-lg"
          >
            {kinds.map((kind) => {
              const info = activityKindInfo(kind)
              const active = kind === value
              return (
                <button
                  key={kind}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false)
                    onSelect(kind)
                  }}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition',
                    active ? 'bg-modulos' : 'hover:bg-modulos',
                  )}
                >
                  <KindIcon info={info} className="size-9" />
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        'block text-sm',
                        active ? 'text-petroleo font-semibold' : 'text-ink',
                      )}
                    >
                      {info.plural}
                    </span>
                    <span className="text-muted block text-xs">
                      Ver todas las {info.plural.toLowerCase()}
                    </span>
                  </span>
                  {active && <Check className="text-tealmax size-4 shrink-0" />}
                </button>
              )
            })}
          </div>,
          document.body,
        )}
    </div>
  )
}

type ActivityList =
  paths['/api/v1/patients/{id}/activities']['get']['responses'][200]['content']['application/json']

/** Tarjeta con el contenido y, debajo, el footer de paginación (igual que la pestaña Traspasos). */
function PagedCard({
  children,
  footer,
}: {
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <div className="border-border overflow-hidden rounded-xl border bg-white">
      {children}
      {footer}
    </div>
  )
}

function usePaging() {
  const [page, setPage] = useState(1)
  const [rows, setRows] = useState(PAGE_ROWS)
  return {
    page,
    rows,
    setPage,
    setRows: (next: number) => {
      setRows(next)
      setPage(1)
    },
  }
}

function PatientTasksList({
  patientId,
  canRead,
}: {
  patientId: string
  canRead: boolean
}) {
  const { page, rows, setPage, setRows } = usePaging()
  const tasks = useQuery({
    queryKey: ['tasks', 'patient', patientId, 'all', page, rows],
    queryFn: () =>
      api<TaskList>(
        `/api/v1/tasks?${pageQuery({ patient_id: patientId, page, rows })}`,
      ),
    enabled: Boolean(patientId) && canRead,
    placeholderData: keepPreviousData,
  })
  if (!canRead)
    return (
      <EmptyState
        title="Sin acceso a las tareas"
        description="Tu rol no permite ver las tareas del paciente."
      />
    )
  if (tasks.isError)
    return (
      <p
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
      >
        No pudimos cargar las tareas. {tasks.error.message}
      </p>
    )
  const items = tasks.data?.data ?? []
  return (
    <PagedCard
      footer={
        <Pagination
          page={page}
          rows={rows}
          total={tasks.data?.total ?? 0}
          onChange={setPage}
          onRowsChange={setRows}
          disabled={tasks.isFetching}
        />
      }
    >
      {tasks.isLoading ? null : items.length ? (
        <ul className="grid gap-3 p-4">
          {items.map((task) => (
            <li
              key={task.id}
              className="border-border flex flex-wrap items-start justify-between gap-2 border-b pb-3 last:border-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="text-ink text-sm font-semibold">{task.title}</p>
                <p className="text-muted mt-0.5 text-xs">
                  {taskTypeLabel(task)} · {taskDueLabel(task)}
                </p>
              </div>
              <span className="bg-tealmax/10 text-tealmax shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold">
                {taskStatusLabel(task.status)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title="Sin tareas"
          description="Cuando registres tareas del paciente, aparecerán aquí."
        />
      )}
    </PagedCard>
  )
}

function PatientActivityList({
  patientId,
  kind,
}: {
  patientId: string
  kind: Exclude<ActivityKind, 'task'>
}) {
  const { page, rows, setPage, setRows } = usePaging()
  const activities = useQuery({
    queryKey: ['patients', patientId, 'activities', { type: kind, page, rows }],
    queryFn: () =>
      api<ActivityList>(
        `/api/v1/patients/${encodeURIComponent(patientId)}/activities?${pageQuery({ type: kind, page, rows })}`,
      ),
    enabled: Boolean(patientId),
    placeholderData: keepPreviousData,
  })
  if (activities.isError)
    return (
      <p
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
      >
        No pudimos cargar los registros. {activities.error.message}
      </p>
    )
  const items = activities.data?.data ?? []
  const plural = activityKindInfo(kind).plural.toLowerCase()
  return (
    <PagedCard
      footer={
        <Pagination
          page={page}
          rows={rows}
          total={activities.data?.total ?? 0}
          onChange={setPage}
          onRowsChange={setRows}
          disabled={activities.isFetching}
        />
      }
    >
      {activities.isLoading ? null : items.length ? (
        <div className="p-4">
          <ActivityTimeline rows={items} />
        </div>
      ) : (
        <EmptyState
          title={`Sin ${plural}`}
          description={`Cuando registres ${plural} del paciente, aparecerán aquí.`}
        />
      )}
    </PagedCard>
  )
}

/** Contenido de la pestaña de un tipo de actividad: todos sus registros del paciente. */
export function PatientActivityTab({
  patientId,
  kind,
  canReadTasks,
}: {
  patientId: string
  kind: ActivityKind
  canReadTasks: boolean
}) {
  if (kind === 'task')
    return <PatientTasksList patientId={patientId} canRead={canReadTasks} />
  return <PatientActivityList key={kind} patientId={patientId} kind={kind} />
}
