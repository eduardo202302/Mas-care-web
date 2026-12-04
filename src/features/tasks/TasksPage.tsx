import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import {
  Building2,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  CircleCheck,
  ListChecks,
  Pencil,
  Plus,
  Tag,
  Trash2,
  User,
  UserCheck,
} from 'lucide-react'
import { BranchFilter } from '@/components/BranchFilter'
import { BranchTag } from '@/components/BranchTag'
import { EmptyState } from '@/components/EmptyState'
import { Pagination } from '@/components/Pagination'
import { TableToolbarActions } from '@/components/TableToolbarActions'
import {
  ActiveFilterChips,
  AdvancedFilterButton,
  AdvancedFilterDialog,
  FilterBarRow,
  FilterField,
  FilterSelect,
  filterControlClass,
  type ActiveFilterChip,
} from '@/components/ui/AdvancedFilter'
import { Button } from '@/components/ui/Button'
import { PageHeader } from '@/components/ui/PageHeader'
import { SearchField } from '@/components/ui/SearchField'
import { Select } from '@/components/ui/Select'
import { useActiveBranch } from '@/lib/active-branch'
import { cn } from '@/lib/cn'
import { elapsedSince } from '@/lib/elapsed'
import { api } from '@/lib/http'
import { PAGE_ROWS } from '@/lib/paging'
import { useCan } from '@/lib/permissions'
import { applyColumnSort, useColumnSort } from '@/lib/table-sort'
import {
  formatDateTime12h,
  isTaskOverdue,
  taskDueLabel,
  isTaskActive,
  taskStatusLabel,
  taskTabLabels,
  taskTabs,
  taskTypeLabel,
  type Task,
  type TaskList,
  type TaskTab,
} from '@/lib/operations'
import { TaskFormDialog } from './TaskFormDialog'
import { TaskDetailDialog } from './TaskDetailDialog'

const columns = [
  'Acciones',
  'ID',
  'Sucursal',
  'Estado',
  'Asignado a',
  'Paciente',
  'Tarea',
  'Tipo',
  'Creado por',
  'Vence',
  'F. Creación',
]

type TaskFilters = {
  branch: string
  assignee: string
  type: string
  creator: string
  due: '' | 'overdue' | 'ontime'
}

const emptyFilters: TaskFilters = {
  branch: '',
  assignee: '',
  type: '',
  creator: '',
  due: '',
}

const dueFilterLabels = { overdue: 'Vencidas', ontime: 'En plazo' } as const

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

export default function TasksPage() {
  const queryClient = useQueryClient()
  const { branchId: activeBranchId, ready: branchReady } = useActiveBranch()
  const canWrite = useCan('tasks:write')
  const [tab, setTab] = useState<TaskTab>('open')
  const [page, setPage] = useState(1)
  const [rows, setRows] = useState(PAGE_ROWS)
  const [formOpen, setFormOpen] = useState(false)
  const [viewing, setViewing] = useState<{
    task: Task
    edit: boolean
    reschedule?: boolean
  } | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [applied, setApplied] = useState<TaskFilters>(emptyFilters)
  const [filterDraft, setFilterDraft] = useState<TaskFilters | null>(null)
  const [sort, toggleSort] = useColumnSort({ index: 1, dir: 'asc' })

  useEffect(() => {
    setPage(1)
  }, [tab, activeBranchId])

  useEffect(() => {
    if (!feedback) return
    const timer = window.setTimeout(() => setFeedback(null), 4500)
    return () => window.clearTimeout(timer)
  }, [feedback])

  const tasks = useQuery({
    queryKey: ['tasks', tab, activeBranchId ?? 'all', page, rows],
    queryFn: () => {
      const params = new URLSearchParams({
        status: tab,
        page: String(page),
        rows: String(rows),
      })
      if (activeBranchId) params.set('branch_id', activeBranchId)
      return api<TaskList>(`/api/v1/tasks?${params.toString()}`)
    },
    enabled: branchReady,
  })

  // Conteo por pestaña: una consulta de 1 fila por estado, usando `total`.
  const counts = useQueries({
    queries: taskTabs.map((value) => ({
      queryKey: ['tasks', 'count', value, activeBranchId ?? 'all'],
      queryFn: () => {
        const params = new URLSearchParams({
          status: value,
          page: '1',
          rows: '1',
        })
        if (activeBranchId) params.set('branch_id', activeBranchId)
        return api<TaskList>(`/api/v1/tasks?${params.toString()}`)
      },
      enabled: branchReady,
    })),
  })

  const cancel = useMutation({
    mutationFn: (task: Task) =>
      api(`/api/v1/tasks/${encodeURIComponent(task.id)}`, {
        method: 'DELETE',
      }),
    onSuccess: async () => {
      setFeedback('Tarea borrada.')
      await queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })

  const loaded = tasks.data?.data ?? []
  const query = normalize(search.trim())
  const filtered = loaded.filter(
    (task) =>
      (!query ||
        [
          task.numericId,
          task.title,
          task.patient?.fullName,
          task.assignee?.name,
        ].some((value) => value && normalize(String(value)).includes(query))) &&
      (!applied.branch || task.branch?.name === applied.branch) &&
      (!applied.assignee || task.assignee?.name === applied.assignee) &&
      (!applied.type || taskTypeLabel(task) === applied.type) &&
      (!applied.creator ||
        (task.createdBy?.name ?? 'Sistema') === applied.creator) &&
      (!applied.due || (applied.due === 'overdue') === isTaskOverdue(task)),
  )
  const items = applyColumnSort(filtered, sort, (task, index) => {
    switch (index) {
      case 1:
        return task.numericId
      case 2:
        return task.branch?.name
      case 3:
        return taskStatusLabel(task.status)
      case 4:
        return task.assignee?.name
      case 5:
        return task.patient?.fullName
      case 6:
        return task.title
      case 7:
        return taskTypeLabel(task)
      case 8:
        return task.createdBy?.name ?? 'Sistema'
      case 9:
        return task.dueAt
          ? new Date(task.dueAt).getTime()
          : Number.MAX_SAFE_INTEGER
      default:
        return new Date(task.createdAt).getTime()
    }
  })
  const now = new Date()
  const actionError = cancel.error?.message

  const chips: ActiveFilterChip[] = []
  if (applied.branch)
    chips.push({ key: 'branch', label: 'Sucursal', value: applied.branch })
  if (applied.assignee)
    chips.push({
      key: 'assignee',
      label: 'Asignado a',
      value: applied.assignee,
    })
  if (applied.type)
    chips.push({ key: 'type', label: 'Tipo', value: applied.type })
  if (applied.creator)
    chips.push({ key: 'creator', label: 'Creado por', value: applied.creator })
  if (applied.due)
    chips.push({
      key: 'due',
      label: 'Vencimiento',
      value: dueFilterLabels[applied.due],
    })
  const filterCount = chips.length
  const filtering = filterCount > 0 || query !== ''
  const exportRows = items.map((task) => [
    String(task.numericId),
    task.branch?.name ?? '',
    taskStatusLabel(task.status),
    task.assignee?.name ?? 'Sin asignar',
    task.patient?.fullName ?? '',
    task.title,
    taskTypeLabel(task),
    task.createdBy?.name ?? 'Sistema',
    task.dueAt ? taskDueLabel(task) : 'Sin fecha',
    formatDateTime12h(task.createdAt),
  ])

  return (
    <div className="animate-in -mt-4 flex h-full min-h-0 flex-col">
      <PageHeader
        title="Tareas"
        subtitle="Llamadas, recetas y entregas que el equipo debe atender."
        actions={
          <>
            <div className="flex flex-wrap items-center gap-2">
              <BranchFilter />
              {canWrite && (
                <Button variant="primary" onClick={() => setFormOpen(true)}>
                  <Plus className="size-4" />
                  Crear Tarea
                </Button>
              )}
            </div>
          </>
        }
      />

      {feedback && (
        <p className="mb-4 flex shrink-0 items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
          <CircleCheck className="size-4" />
          {feedback}
        </p>
      )}
      {(tasks.isError || actionError) && (
        <p
          role="alert"
          className="mb-4 shrink-0 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {tasks.isError
            ? `No pudimos cargar las tareas. ${tasks.error.message}`
            : actionError}
        </p>
      )}

      <FilterBarRow aria-label="Filtros" className="mb-3 shrink-0">
        <SearchField
          wrapperClassName="w-full sm:w-[34rem]"
          aria-label="Buscar tareas"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="ID, tarea, paciente o asignado"
        />
        <AdvancedFilterButton
          open={filterDraft !== null}
          count={filterCount}
          onClick={() => setFilterDraft(applied)}
        />
        <TableToolbarActions
          title="Tareas"
          headers={columns.slice(1)}
          rows={exportRows}
          filename="tareas"
          branchScoped
        />
      </FilterBarRow>
      <ActiveFilterChips
        chips={chips}
        onRemove={(key) =>
          setApplied((current) => ({
            ...current,
            [key]: emptyFilters[key as keyof TaskFilters],
          }))
        }
      />
      {filterDraft && (
        <AdvancedFilterDialog
          open
          compact
          description="Combina estos criterios para acotar la lista de tareas."
          onClose={() => setFilterDraft(null)}
          onClear={() => {
            setFilterDraft(emptyFilters)
            setApplied(emptyFilters)
          }}
          clearDisabled={
            !filterCount &&
            JSON.stringify(filterDraft) === JSON.stringify(emptyFilters)
          }
          onApply={() => {
            setApplied(filterDraft)
            setFilterDraft(null)
          }}
        >
          <FilterField label="Sucursal" icon={<Building2 className="size-4" />}>
            <FilterSelect
              label="Sucursal"
              value={filterDraft.branch}
              options={loaded.map((task) => task.branch?.name)}
              allLabel="Todas"
              onChange={(branch) => setFilterDraft({ ...filterDraft, branch })}
            />
          </FilterField>
          <FilterField
            label="Asignado a"
            icon={<UserCheck className="size-4" />}
          >
            <FilterSelect
              label="Asignado a"
              value={filterDraft.assignee}
              options={loaded.map((task) => task.assignee?.name)}
              onChange={(assignee) =>
                setFilterDraft({ ...filterDraft, assignee })
              }
            />
          </FilterField>
          <FilterField label="Tipo" icon={<Tag className="size-4" />}>
            <FilterSelect
              label="Tipo"
              value={filterDraft.type}
              options={loaded.map((task) => taskTypeLabel(task))}
              onChange={(type) => setFilterDraft({ ...filterDraft, type })}
            />
          </FilterField>
          <FilterField label="Creado por" icon={<User className="size-4" />}>
            <FilterSelect
              label="Creado por"
              value={filterDraft.creator}
              options={loaded.map((task) => task.createdBy?.name ?? 'Sistema')}
              onChange={(creator) =>
                setFilterDraft({ ...filterDraft, creator })
              }
            />
          </FilterField>
          <FilterField
            label="Vencimiento"
            icon={<CalendarClock className="size-4" />}
          >
            <Select
              aria-label="Vencimiento"
              value={filterDraft.due}
              onChange={(event) =>
                setFilterDraft({
                  ...filterDraft,
                  due: event.target.value as TaskFilters['due'],
                })
              }
              className={`${filterControlClass} pl-11`}
            >
              <option value="">Todas</option>
              <option value="overdue">Vencidas</option>
              <option value="ontime">En plazo</option>
            </Select>
          </FilterField>
        </AdvancedFilterDialog>
      )}

      <div
        role="group"
        aria-label="Filtrar por estado"
        className="app-scroll mb-3 flex shrink-0 flex-nowrap items-center gap-1.5 overflow-x-auto"
      >
        {taskTabs.map((value, index) => {
          const total = counts[index]?.data?.total ?? 0
          return (
            <button
              key={value}
              type="button"
              aria-pressed={tab === value}
              onClick={() => setTab(value)}
              className={tabPill(tab === value)}
            >
              {taskTabLabels[value]}
              {total > 0 && (
                <span className="font-normal tabular-nums opacity-80">
                  {total}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <section
        aria-label="Tabla de tareas"
        className="border-border flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border bg-white"
      >
        {tasks.isLoading || !branchReady ? (
          <div className="min-h-0 flex-1" />
        ) : items.length === 0 ? (
          <div className="min-h-0 flex-1 p-5">
            <EmptyState
              title={
                filtering && loaded.length > 0
                  ? 'Ninguna tarea coincide con los filtros'
                  : `No hay tareas ${taskTabLabels[tab].toLowerCase()}`
              }
              description={
                filtering && loaded.length > 0
                  ? 'Cambia la búsqueda o limpia los filtros para ver más tareas.'
                  : 'Crea una tarea o cambia de estado para ver las demás tareas del equipo.'
              }
              action={
                canWrite && !(filtering && loaded.length > 0) ? (
                  <Button variant="primary" onClick={() => setFormOpen(true)}>
                    <Plus className="size-4" />
                    Crear Tarea
                  </Button>
                ) : undefined
              }
            />
          </div>
        ) : (
          <div className="app-scroll min-h-0 flex-1 overflow-auto">
            <table className="w-full min-w-[1280px] border-collapse text-left text-sm">
              <thead className="bg-surface text-muted sticky top-0 z-10 text-[11px] tracking-wide uppercase">
                <tr>
                  {columns.map((column, index) => (
                    <th
                      key={column}
                      aria-sort={
                        sort?.index === index
                          ? sort.dir === 'asc'
                            ? 'ascending'
                            : 'descending'
                          : undefined
                      }
                      className="bg-surface px-4 py-3 font-semibold"
                    >
                      {index === 0 ? (
                        column
                      ) : (
                        <button
                          type="button"
                          onClick={() => toggleSort(index)}
                          className="hover:text-petroleo inline-flex items-center gap-1 text-left uppercase"
                        >
                          {column}
                          {sort?.index === index ? (
                            sort.dir === 'asc' ? (
                              <ChevronUp className="size-3.5 shrink-0" />
                            ) : (
                              <ChevronDown className="size-3.5 shrink-0" />
                            )
                          ) : (
                            <ChevronsUpDown className="size-3.5 shrink-0" />
                          )}
                        </button>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-border divide-y">
                {items.map((task, index) => {
                  const overdue = isTaskOverdue(task)
                  const isCancelling =
                    cancel.isPending && cancel.variables?.id === task.id
                  const editable = canWrite && isTaskActive(task.status)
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
                        {editable && (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              className={iconButton}
                              onClick={() => setViewing({ task, edit: true })}
                              aria-label={`Editar tarea ${task.title}`}
                              title="Editar"
                            >
                              <Pencil className="size-4" />
                            </button>
                            {overdue && (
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
                                aria-label={`Reprogramar tarea ${task.title}`}
                                title="Reprogramar"
                              >
                                <CalendarClock className="size-4" />
                              </button>
                            )}
                            <button
                              type="button"
                              className={cn(
                                iconButton,
                                'text-red-700 hover:bg-red-50',
                              )}
                              onClick={() => cancel.mutate(task)}
                              disabled={isCancelling}
                              aria-label={`Borrar tarea ${task.title}`}
                              title="Borrar"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          </div>
                        )}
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
                      <td
                        className="px-4 py-3 align-top"
                        onDoubleClick={(event) => event.stopPropagation()}
                      >
                        <span className="whitespace-nowrap">
                          {taskStatusLabel(task.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3 align-top">
                        {task.assignee ? (
                          task.assignee.name
                        ) : (
                          <span className="text-muted">Sin asignar</span>
                        )}
                      </td>
                      <td className="px-4 py-3 align-top">
                        {task.cycleId && (
                          <p className="text-tealmax text-[11px] font-semibold uppercase">
                            {task.cycle?.numericId != null
                              ? `Reposición - ${task.cycle.numericId}`
                              : 'Reposición'}
                          </p>
                        )}
                        {task.treatment && (
                          <p className="text-ink text-sm font-semibold">
                            {[
                              task.treatment.medication?.brandName ||
                                task.treatment.medication?.genericName ||
                                task.treatment.medication?.activeIngredient,
                              task.treatment.numericId,
                            ]
                              .filter((part) => part != null && part !== '')
                              .join(' - ')}
                          </p>
                        )}
                        {task.patient ? (
                          <Link
                            to={`/pacientes/${encodeURIComponent(task.patient.id)}`}
                            className={
                              task.treatment
                                ? 'text-muted text-xs hover:underline'
                                : 'text-petroleo font-semibold hover:underline'
                            }
                            onDoubleClick={(event) => event.stopPropagation()}
                          >
                            {task.patient.numericId != null
                              ? `${task.patient.fullName} - ${task.patient.numericId}`
                              : task.patient.fullName}
                          </Link>
                        ) : null}
                      </td>
                      <td className="max-w-xs px-4 py-3 align-top">
                        <p className="text-ink font-medium">{task.title}</p>
                        {task.description && (
                          <p className="text-muted mt-0.5 line-clamp-2 text-xs leading-5">
                            {task.description}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 align-top">
                        <span className="border-border text-muted rounded-full border bg-slate-50 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap">
                          {taskTypeLabel(task)}
                        </span>
                      </td>
                      <td className="px-4 py-3 align-top">
                        {task.createdBy?.name ?? 'Sistema'}
                      </td>
                      <td className="px-4 py-3 align-top">
                        {task.dueAt ? (
                          <div
                            className={cn(
                              'font-semibold whitespace-nowrap',
                              overdue ? 'text-red-700' : 'text-emerald-700',
                            )}
                          >
                            {taskDueLabel(task)
                              .split(', ')
                              .map((part) => (
                                <p key={part}>{part}</p>
                              ))}
                          </div>
                        ) : (
                          <span className="text-muted">Sin fecha</span>
                        )}
                      </td>
                      <td className="px-4 py-3 align-top whitespace-nowrap">
                        <p>{formatDateTime12h(task.createdAt)}</p>
                        {isTaskActive(task.status) && (
                          <p className="text-sm font-semibold text-emerald-700 tabular-nums">
                            {elapsedSince(task.createdAt, now).label}
                          </p>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        <div className="shrink-0">
          <Pagination
            page={page}
            rows={rows}
            total={tasks.data?.total ?? 0}
            onChange={setPage}
            onRowsChange={(next) => {
              setRows(next)
              setPage(1)
            }}
            disabled={tasks.isFetching}
          />
        </div>
      </section>

      {!items.length && !tasks.isLoading && branchReady && (
        <p className="text-muted mt-4 flex shrink-0 items-center gap-2 text-xs">
          <ListChecks className="size-4" />
          Las tareas completadas se guardan en el historial del paciente.
        </p>
      )}

      {formOpen && (
        <TaskFormDialog
          onClose={() => setFormOpen(false)}
          onCreated={() => setTab('open')}
        />
      )}
      {viewing && (
        <TaskDetailDialog
          key={viewing.task.id}
          task={viewing.task}
          canWrite={canWrite}
          startEditing={viewing.edit}
          startRescheduling={viewing.reschedule}
          onClose={() => setViewing(null)}
          onUpdated={() => setFeedback('Tarea actualizada.')}
        />
      )}
    </div>
  )
}
