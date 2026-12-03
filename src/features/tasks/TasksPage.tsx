import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { CircleCheck, ListChecks, Pencil, Plus, Trash2 } from 'lucide-react'
import { BranchFilter } from '@/components/BranchFilter'
import { BranchTag } from '@/components/BranchTag'
import { EmptyState } from '@/components/EmptyState'
import { Pagination } from '@/components/Pagination'
import { Button } from '@/components/ui/Button'
import { PageHeader } from '@/components/ui/PageHeader'
import { useActiveBranch } from '@/lib/active-branch'
import { cn } from '@/lib/cn'
import { api } from '@/lib/http'
import { PAGE_ROWS } from '@/lib/paging'
import { useCan } from '@/lib/permissions'
import {
  formatDateTime12h,
  isTaskOverdue,
  taskDueLabel,
  isTaskActive,
  taskStatusLabel,
  taskTabLabels,
  taskTabs,
  taskTypeLabels,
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
  } | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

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

  const items = tasks.data?.data ?? []
  const actionError = cancel.error?.message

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
              title={`No hay tareas ${taskTabLabels[tab].toLowerCase()}`}
              description="Crea una tarea o cambia de estado para ver las demás tareas del equipo."
              action={
                canWrite ? (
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
                  {columns.map((column) => (
                    <th
                      key={column}
                      className="bg-surface px-4 py-3 font-semibold"
                    >
                      {column}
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
                        {task.patient ? (
                          <Link
                            to={`/pacientes/${encodeURIComponent(task.patient.id)}`}
                            className="text-petroleo font-semibold hover:underline"
                            onDoubleClick={(event) => event.stopPropagation()}
                          >
                            {task.patient.fullName}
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
                          {taskTypeLabels[task.type]}
                        </span>
                      </td>
                      <td className="px-4 py-3 align-top">
                        {task.createdBy?.name ?? 'Sistema'}
                      </td>
                      <td className="px-4 py-3 align-top">
                        <span
                          className={cn(
                            'whitespace-nowrap',
                            overdue && 'font-semibold text-amber-800',
                          )}
                        >
                          {task.dueAt ? taskDueLabel(task) : 'Sin fecha'}
                        </span>
                      </td>
                      <td className="px-4 py-3 align-top whitespace-nowrap">
                        {formatDateTime12h(task.createdAt)}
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
          onClose={() => setViewing(null)}
          onUpdated={() => setFeedback('Tarea actualizada.')}
        />
      )}
    </div>
  )
}
