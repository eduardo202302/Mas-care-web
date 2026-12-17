import { useState } from 'react'
import { CalendarClock, Eye, ListChecks, Pencil } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useCan } from '@/lib/permissions'
import {
  alertStatusLabel,
  isTaskActive,
  taskDueDaysLabel,
  taskDueLabel,
  taskStatusLabel,
  taskTypeLabel,
  type Task,
} from '@/lib/operations'
import { useCycleTasks } from './useCycleTasks'
import { TaskFormDialog } from './TaskFormDialog'
import { TaskDetailDialog } from './TaskDetailDialog'

const iconButton =
  'border-border text-ink hover:bg-surface inline-flex size-8 items-center justify-center rounded-lg border bg-white transition disabled:opacity-50'

export function CycleTasksPanel({
  cycleId,
  patientId,
  treatmentId,
  treatmentLabel,
  patientName,
  creating,
  onCloseCreate,
  alerts = false,
}: {
  cycleId: string | undefined
  patientId: string
  treatmentId: string
  treatmentLabel?: string
  patientName?: string
  creating: boolean
  onCloseCreate: () => void
  alerts?: boolean
}) {
  const noun = alerts ? 'alerta' : 'tarea'
  const canWrite = useCan('tasks:write')
  const tasks = useCycleTasks(cycleId, alerts)
  const [viewing, setViewing] = useState<{
    task: Task
    edit: boolean
    reschedule?: boolean
  } | null>(null)

  const items = tasks.data?.data ?? []

  return (
    <div className="grid gap-3">
      {!cycleId ? (
        <p className="text-muted text-sm">
          Este tratamiento no tiene reposiciones: no se pueden crear {noun}s
          desde aquí.
        </p>
      ) : tasks.isLoading ? (
        <p className="text-muted text-sm">Cargando…</p>
      ) : tasks.isError ? (
        <p role="alert" className="text-sm text-red-700">
          No pudimos cargar las {noun}s. {tasks.error.message}
        </p>
      ) : items.length === 0 ? (
        <p className="text-muted flex items-center gap-2 text-sm">
          <ListChecks className="size-4" />
          Esta reposición no tiene {noun}s.
        </p>
      ) : (
        <ul className="grid gap-2">
          {items.map((task) => {
            const active = isTaskActive(task.status)
            return (
              <li
                key={task.id}
                className="border-border flex items-start justify-between gap-3 rounded-lg border bg-white p-3"
              >
                <div className="grid min-w-0 gap-0.5">
                  <p
                    className={cn(
                      'text-ink text-sm font-medium',
                      !active && 'text-muted',
                    )}
                  >
                    {task.title}
                  </p>
                  <p className="text-muted text-xs">
                    {alerts
                      ? alertStatusLabel(task)
                      : taskStatusLabel(task.status)}
                    {alerts ? '' : ` · ${taskTypeLabel(task)}`}
                    {task.dueAt ? ` · Vence: ${taskDueLabel(task)}` : ''}
                    {alerts && taskDueDaysLabel(task) ? (
                      <span className="font-medium text-red-600">
                        {` (${taskDueDaysLabel(task)})`}
                      </span>
                    ) : null}
                    {task.assignee ? ` · ${task.assignee.name}` : ''}
                    {alerts
                      ? ` · Creado por: ${task.createdBy?.name ?? 'Sistema'}`
                      : ''}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  {canWrite && active && alerts && (
                    <button
                      type="button"
                      className={iconButton}
                      onClick={() =>
                        setViewing({ task, edit: false, reschedule: true })
                      }
                      aria-label={`Reprogramar alerta ${task.title}`}
                      title="Reprogramar"
                    >
                      <CalendarClock className="size-4" />
                    </button>
                  )}
                  {canWrite && active && (
                    <button
                      type="button"
                      className={iconButton}
                      onClick={() => setViewing({ task, edit: true })}
                      aria-label={`Editar ${noun} ${task.title}`}
                      title="Editar"
                    >
                      <Pencil className="size-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    className={iconButton}
                    onClick={() => setViewing({ task, edit: false })}
                    aria-label={`Ver ${noun} ${task.title}`}
                    title="Ver"
                  >
                    <Eye className="size-4" />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {/* Los diálogos se montan en un portal pero sus eventos suben por el árbol de React: sin esto, guardar uno enviaría el formulario que contiene este panel. */}
      <div onSubmit={(event) => event.stopPropagation()}>
        {creating && canWrite && (
          <TaskFormDialog
            patientId={patientId}
            treatmentId={treatmentId}
            cycleId={cycleId}
            treatmentLabel={treatmentLabel}
            patientName={patientName}
            isAlert={alerts}
            onClose={onCloseCreate}
          />
        )}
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
    </div>
  )
}
