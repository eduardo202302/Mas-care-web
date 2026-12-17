import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQueries, useQuery } from '@tanstack/react-query'
import { BellRing, CalendarClock, Eye, Pencil } from 'lucide-react'
import { BranchTag } from '@/components/BranchTag'
import { EmptyState } from '@/components/EmptyState'
import { Pagination } from '@/components/Pagination'
import { SearchField } from '@/components/ui/SearchField'
import { TaskDetailDialog } from '@/features/tasks/TaskDetailDialog'
import { useActiveBranch } from '@/lib/active-branch'
import { cn } from '@/lib/cn'
import { api } from '@/lib/http'
import { useOriginState } from '@/lib/navigation-origin'
import {
  alertStatusLabel,
  alertTabLabels,
  alertTabQuery,
  alertTabs,
  formatDateTime12h,
  isAlertOverdue,
  isTaskActive,
  taskDueDaysLabel,
  taskDueLabel,
  type AlertTab,
  type Task,
  type TaskList,
} from '@/lib/operations'
import { PAGE_ROWS } from '@/lib/paging'
import { useCan } from '@/lib/permissions'

const columns = [
  'Acciones',
  'ID',
  'Sucursal',
  'Estado',
  'Asignado a',
  'Paciente',
  'Tratamiento',
  'Alerta',
  'Creado por',
  'Vence',
  'F. Creación',
]

const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

const tabPill = (selected: boolean) =>
  cn(
    'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold whitespace-nowrap transition',
    selected
      ? 'border-tealmax bg-tealmax text-white'
      : 'border-border text-ink hover:bg-surface bg-white',
  )

const iconButton =
  'border-border text-ink hover:bg-surface inline-flex size-8 items-center justify-center rounded-lg border bg-white transition disabled:opacity-50'

function treatmentLabel(task: Task) {
  const medication = task.treatment?.medication
  return (
    [
      medication?.brandName ||
        medication?.genericName ||
        medication?.activeIngredient,
      task.treatment?.numericId,
    ]
      .filter((part) => part != null && part !== '')
      .join(' - ') || '—'
  )
}

/** Todas las alertas de seguimiento visibles para el usuario: las propias, o todas si su rol lo permite. */
export function AlertsTable() {
  const { branchId: activeBranchId, ready: branchReady } = useActiveBranch()
  const originState = useOriginState()
  const canWrite = useCan('tasks:write')
  const [tab, setTab] = useState<AlertTab>('open')
  const [page, setPage] = useState(1)
  const [rows, setRows] = useState(PAGE_ROWS)
  const [search, setSearch] = useState('')
  const [viewing, setViewing] = useState<{
    task: Task
    edit: boolean
    reschedule?: boolean
  } | null>(null)

  useEffect(() => {
    setPage(1)
  }, [tab, activeBranchId])

  const listUrl = (alertTab: AlertTab, pageNumber: number, pageRows: number) => {
    const params = new URLSearchParams({
      is_alert: 'true',
      ...alertTabQuery(alertTab),
      page: String(pageNumber),
      rows: String(pageRows),
    })
    if (activeBranchId) params.set('branch_id', activeBranchId)
    return `/api/v1/tasks?${params.toString()}`
  }

  const alerts = useQuery({
    queryKey: ['tasks', 'alerts', tab, activeBranchId ?? 'all', page, rows],
    queryFn: () => api<TaskList>(listUrl(tab, page, rows)),
    enabled: branchReady,
    placeholderData: (previous) => previous,
  })

  const counts = useQueries({
    queries: alertTabs.map((value) => ({
      queryKey: ['tasks', 'alerts', 'count', value, activeBranchId ?? 'all'],
      queryFn: () => api<TaskList>(listUrl(value, 1, 1)),
      enabled: branchReady,
    })),
  })

  const loaded = alerts.data?.data ?? []
  const query = normalize(search.trim())
  const items = query
    ? loaded.filter((task) =>
        [
          task.numericId,
          task.title,
          task.patient?.fullName,
          task.assignee?.name,
          task.createdBy?.name,
        ].some((value) => value && normalize(String(value)).includes(query)),
      )
    : loaded

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mb-3 flex shrink-0 flex-wrap items-center gap-3">
        <SearchField
          wrapperClassName="w-full sm:w-[28rem]"
          aria-label="Buscar alertas"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="ID, alerta, paciente o asignado"
        />
        <div
          role="group"
          aria-label="Filtrar por estado"
          className="app-scroll flex flex-nowrap items-center gap-1.5 overflow-x-auto"
        >
          {alertTabs.map((value, index) => {
            const total = counts[index]?.data?.total ?? 0
            return (
              <button
                key={value}
                type="button"
                aria-pressed={tab === value}
                onClick={() => setTab(value)}
                className={tabPill(tab === value)}
              >
                {alertTabLabels[value]}
                {total > 0 && (
                  <span className="font-normal tabular-nums opacity-80">
                    {total}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <section
        aria-label="Tabla de alertas"
        className="border-border flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border bg-white"
      >
        {alerts.isError ? (
          <p role="alert" className="p-5 text-sm text-red-700">
            No pudimos cargar las alertas. {alerts.error.message}
          </p>
        ) : alerts.isLoading || !branchReady ? (
          <div className="min-h-0 flex-1" />
        ) : items.length === 0 ? (
          <div className="min-h-0 flex-1 p-5">
            <EmptyState
              title={
                query && loaded.length > 0
                  ? 'Ninguna alerta coincide con la búsqueda'
                  : `No hay alertas en estado «${alertTabLabels[tab]}»`
              }
              description="Las alertas se programan desde el seguimiento de cada reposición."
            />
          </div>
        ) : (
          <div className="app-scroll min-h-0 flex-1 overflow-auto">
            <table className="w-full min-w-[1280px] border-collapse text-left text-sm">
              <thead className="bg-surface text-muted sticky top-0 z-10 text-[11px] tracking-wide uppercase">
                <tr>
                  {columns.map((column) => (
                    <th key={column} className="bg-surface px-4 py-3 font-semibold">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-border divide-y">
                {items.map((task, index) => {
                  const overdue = isAlertOverdue(task)
                  return (
                    <tr
                      key={task.id}
                      title="Doble clic para ver"
                      onDoubleClick={() => setViewing({ task, edit: false })}
                      className={cn(
                        'cursor-pointer select-none',
                        index % 2 === 1 ? 'bg-slate-100' : 'bg-white',
                        'hover:bg-surface/50',
                      )}
                    >
                      <td
                        className="px-4 py-3 align-top"
                        onDoubleClick={(event) => event.stopPropagation()}
                      >
                        <div className="flex gap-2">
                          {canWrite && isTaskActive(task.status) && (
                            <button
                              type="button"
                              className={iconButton}
                              onClick={() => setViewing({ task, edit: true })}
                              aria-label={`Editar alerta ${task.title}`}
                              title="Editar"
                            >
                              <Pencil className="size-4" />
                            </button>
                          )}
                          {canWrite && isTaskActive(task.status) && (
                            <button
                              type="button"
                              className={iconButton}
                              onClick={() =>
                                setViewing({
                                  task,
                                  edit: false,
                                  reschedule: true,
                                })
                              }
                              aria-label={`Reprogramar alerta ${task.title}`}
                              title="Reprogramar"
                            >
                              <CalendarClock className="size-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            className={iconButton}
                            onClick={() => setViewing({ task, edit: false })}
                            aria-label={`Ver alerta ${task.title}`}
                            title="Ver"
                          >
                            <Eye className="size-4" />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3 align-top tabular-nums">
                        {task.numericId}
                      </td>
                      <td className="px-4 py-3 align-top">
                        {task.branch && (
                          <BranchTag
                            name={task.branch.name}
                            labelColor={task.branch.labelColor}
                          />
                        )}
                      </td>
                      <td className="px-4 py-3 align-top">
                        {alertStatusLabel(task)}
                      </td>
                      <td className="px-4 py-3 align-top">
                        {task.assignee?.name ?? 'Sin asignar'}
                      </td>
                      <td className="px-4 py-3 align-top">
                        {task.patient ? (
                          <Link
                            to={`/pacientes/${task.patient.id}`}
                            state={originState}
                            className="hover:text-tealmax hover:underline"
                          >
                            {task.patient.fullName}
                          </Link>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-4 py-3 align-top">
                        {treatmentLabel(task)}
                      </td>
                      <td className="px-4 py-3 align-top font-medium">
                        <span className="inline-flex items-center gap-1.5">
                          <BellRing className="text-muted size-3.5 shrink-0" />
                          {task.title}
                        </span>
                      </td>
                      <td className="px-4 py-3 align-top">
                        {task.createdBy?.name ?? 'Sistema'}
                      </td>
                      <td
                        className={cn(
                          'px-4 py-3 align-top',
                          overdue && 'font-semibold text-red-700',
                        )}
                      >
                        {task.dueAt ? taskDueLabel(task) : 'Sin fecha'}
                        {taskDueDaysLabel(task) && (
                          <span className="block text-xs font-normal">
                            {taskDueDaysLabel(task)}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 align-top">
                        {formatDateTime12h(task.createdAt)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        {alerts.data && alerts.data.total > 0 && (
          <Pagination
            page={page}
            rows={rows}
            total={alerts.data.total}
            onChange={setPage}
            onRowsChange={(next) => {
              setRows(next)
              setPage(1)
            }}
          />
        )}
      </section>

      {viewing && (
        <TaskDetailDialog
          key={viewing.task.id}
          task={viewing.task}
          canWrite={canWrite}
          startEditing={viewing.edit}
          startRescheduling={viewing.reschedule === true}
          onClose={() => setViewing(null)}
        />
      )}
    </div>
  )
}
