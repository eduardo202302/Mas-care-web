import { useState, type ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ClipboardList, History, MessageSquare, Send } from 'lucide-react'
import { Dialog } from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'
import { Tabs } from '@/components/ui/Tabs'
import { ModalSection } from '@/components/ui/ModalSection'
import { FormFooter } from '@/components/ui/FormMode'
import { Select } from '@/components/ui/Select'
import { TextField } from '@/components/ui/TextField'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { DateTime12Field } from '@/components/ui/DateTime12Field'
import { api } from '@/lib/http'
import type { paths } from '@/lib/api-types'
import {
  formatDateTime,
  isTaskActive,
  taskDueLabel,
  taskEventLabel,
  taskPriorities,
  taskPriorityLabels,
  taskReminderOptions,
  taskStatuses,
  taskStatusLabel,
  taskTypeLabel,
  type Task,
  type TaskCustomType,
  type TaskEvent,
  type TaskPriority,
  type TaskStatus,
} from '@/lib/operations'
import { taskControl, todayStartInput, toLocalInput } from './task-form-utils'
import { TASK_TYPES_KEY } from './TaskTypesDialog'

type PatientList =
  paths['/api/v1/patients']['get']['responses'][200]['content']['application/json']
type UserList =
  paths['/api/v1/users']['get']['responses'][200]['content']['application/json']

type Draft = {
  status: TaskStatus
  customTypeId: string
  title: string
  description: string
  dueAt: string
  priority: TaskPriority | ''
  reminder: string
  assignedTo: string
  patientId: string
}

type FollowTab = 'comments' | 'history'

function draftOf(task: Task): Draft {
  return {
    status: task.status,
    customTypeId: task.customTypeId ?? '',
    title: task.title,
    description: task.description ?? '',
    dueAt: toLocalInput(task.dueAt),
    priority: task.priority ?? '',
    reminder:
      task.reminderMinutesBefore != null
        ? String(task.reminderMinutesBefore)
        : '',
    assignedTo: task.assignedTo ?? '',
    patientId: task.patientId ?? '',
  }
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-muted text-[11px] font-semibold uppercase">
        {label}
      </dt>
      <dd className="text-ink mt-0.5 truncate text-sm">{value}</dd>
    </div>
  )
}

function EditField({
  label,
  required,
  optional,
  className,
  children,
}: {
  label: string
  required?: boolean
  optional?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <label className={`grid content-start gap-1.5 ${className ?? ''}`}>
      <span
        className={`text-ink text-sm font-medium ${required ? "after:ml-0.5 after:text-red-600 after:content-['*']" : ''}`}
      >
        {label}
        {optional && (
          <span className="text-muted font-normal"> (Opcional)</span>
        )}
      </span>
      {children}
    </label>
  )
}

export function TaskDetailDialog({
  task: initialTask,
  canWrite,
  startEditing = false,
  onClose,
  onUpdated,
}: {
  task: Task
  canWrite: boolean
  startEditing?: boolean
  onClose: () => void
  onUpdated?: () => void
}) {
  const queryClient = useQueryClient()
  const [task, setTask] = useState(initialTask)
  const [draft, setDraft] = useState<Draft | null>(
    startEditing ? draftOf(initialTask) : null,
  )
  const editing = draft !== null
  const [tab, setTab] = useState<FollowTab>('comments')
  const [comment, setComment] = useState('')

  const events = useQuery({
    queryKey: ['tasks', 'events', task.id],
    queryFn: () =>
      api<{ data: TaskEvent[] }>(
        `/api/v1/tasks/${encodeURIComponent(task.id)}/events`,
      ),
  })
  const patients = useQuery({
    queryKey: ['patients', 'task-picker'],
    queryFn: () =>
      api<PatientList>('/api/v1/patients?archived=false&limit=100'),
    enabled: editing,
  })
  const users = useQuery({
    queryKey: ['users', { limit: 100 }],
    queryFn: () => api<UserList>('/api/v1/users?limit=100'),
    enabled: editing,
  })
  const customTypes = useQuery({
    queryKey: TASK_TYPES_KEY,
    queryFn: () =>
      api<{ data: TaskCustomType[] }>('/api/v1/tasks/custom-types'),
    enabled: editing,
  })

  const base = draftOf(task)
  const unchanged =
    draft !== null &&
    (Object.keys(draft) as (keyof Draft)[]).every(
      (key) => draft[key] === base[key],
    )
  const initialDue = base.dueAt
  const minDue =
    initialDue && initialDue < todayStartInput()
      ? initialDue
      : todayStartInput()

  const save = useMutation({
    mutationFn: (values: Draft) =>
      api<Task>(`/api/v1/tasks/${encodeURIComponent(task.id)}`, {
        method: 'PATCH',
        body: JSON.stringify({
          ...(values.status !== task.status ? { status: values.status } : {}),
          ...(values.customTypeId !== base.customTypeId
            ? { type: 'other', custom_type_id: values.customTypeId || null }
            : {}),
          title: values.title.trim(),
          description: values.description.trim() || null,
          // Solo se envía si cambió: el backend rechaza fechas anteriores a hoy.
          ...(values.dueAt !== base.dueAt
            ? { due_at: new Date(values.dueAt).toISOString() }
            : {}),
          priority: values.priority,
          reminder_minutes_before: values.reminder
            ? Number(values.reminder)
            : null,
          assigned_to: values.assignedTo || null,
          ...(values.patientId !== base.patientId
            ? { patient_id: values.patientId || null, treatment_id: null }
            : {}),
        }),
      }),
    onSuccess: async (updated) => {
      setTask((current) => ({ ...current, ...updated }))
      setDraft(null)
      onUpdated?.()
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tasks'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
        queryClient.invalidateQueries({
          queryKey: ['patients', updated.patientId, 'activities'],
        }),
      ])
    },
  })

  const addComment = useMutation({
    mutationFn: (body: string) =>
      api<TaskEvent>(`/api/v1/tasks/${encodeURIComponent(task.id)}/comments`, {
        method: 'POST',
        body: JSON.stringify({ body }),
      }),
    onSuccess: async () => {
      setComment('')
      await queryClient.invalidateQueries({
        queryKey: ['tasks', 'events', task.id],
      })
    },
  })
  const trimmedComment = comment.trim()

  function submitComment() {
    if (!trimmedComment || addComment.isPending) return
    addComment.mutate(trimmedComment)
  }

  function update(patch: Partial<Draft>) {
    setDraft((current) => (current ? { ...current, ...patch } : current))
  }

  function submit() {
    if (
      !draft ||
      !draft.title.trim() ||
      !draft.priority ||
      !draft.dueAt.includes('T') ||
      save.isPending
    )
      return
    save.mutate(draft)
  }

  function startEdit() {
    save.reset()
    setTab('comments')
    setDraft(draftOf(task))
  }

  function cancelEdit() {
    save.reset()
    setDraft(null)
  }

  const allEvents = events.data?.data ?? []
  const history = allEvents.filter((event) => event.type !== 'comment')
  const comments = allEvents.filter((event) => event.type === 'comment')
  const editable = isTaskActive(task.status)
  const patientOptionMissing =
    task.patient &&
    !patients.data?.data.some((item) => item.id === task.patient?.id)

  return (
    <Dialog
      title={editing ? 'Editar Tarea' : task.title}
      titleAside={editing ? task.title : undefined}
      description={editing ? undefined : 'Detalle de la tarea'}
      icon={<ClipboardList className="size-5" />}
      compactHeader
      size="lg"
      bodyClassName="pt-3"
      onClose={onClose}
    >
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <ModalSection
          icon={<ClipboardList className="size-4" />}
          title="Detalles de la Tarea"
          collapsible={false}
        >
          {draft ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-3">
                <TextField
                  label="Título"
                  value={draft.title}
                  onChange={(event) => update({ title: event.target.value })}
                  maxLength={200}
                  required
                  placeholder="Llamar para confirmar retiro"
                />
              </div>
              <EditField label="Estado">
                <Select
                  value={draft.status}
                  onChange={(event) =>
                    update({ status: event.target.value as TaskStatus })
                  }
                  className={taskControl}
                >
                  {taskStatuses.map((value) => (
                    <option
                      key={value}
                      value={value}
                      disabled={value === 'done' && !draft.patientId}
                    >
                      {taskStatusLabel(value)}
                    </option>
                  ))}
                </Select>
              </EditField>
              <EditField label="Tipo">
                <Select
                  value={draft.customTypeId}
                  onChange={(event) =>
                    update({ customTypeId: event.target.value })
                  }
                  className={taskControl}
                >
                  {!task.customTypeId && (
                    <option value="">{taskTypeLabel(task)}</option>
                  )}
                  {(customTypes.data?.data ?? []).map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </Select>
              </EditField>
              <EditField label="Prioridad" required>
                <Select
                  value={draft.priority}
                  onChange={(event) =>
                    update({ priority: event.target.value as TaskPriority })
                  }
                  className={taskControl}
                  required
                >
                  <option value="" disabled>
                    Selecciona una prioridad
                  </option>
                  {taskPriorities.map((value) => (
                    <option key={value} value={value}>
                      {taskPriorityLabels[value]}
                    </option>
                  ))}
                </Select>
              </EditField>
              <div className="grid content-start gap-1.5 sm:col-span-3">
                <span className="text-ink text-sm font-medium after:ml-0.5 after:text-red-600 after:content-['*']">
                  Vence
                </span>
                <DateTime12Field
                  label="Vence"
                  value={draft.dueAt}
                  min={minDue}
                  required
                  onChange={(value) => update({ dueAt: value })}
                />
              </div>
              <EditField label="Recordatorio">
                <Select
                  value={draft.reminder}
                  onChange={(event) => update({ reminder: event.target.value })}
                  className={taskControl}
                >
                  {taskReminderOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </EditField>
              <EditField label="Paciente" optional>
                <Select
                  value={draft.patientId}
                  onChange={(event) =>
                    update({ patientId: event.target.value })
                  }
                  className={taskControl}
                >
                  <option value="">Sin paciente</option>
                  {patientOptionMissing && task.patient && (
                    <option value={task.patient.id}>
                      {task.patient.fullName}
                    </option>
                  )}
                  {(patients.data?.data ?? []).map((patient) => (
                    <option key={patient.id} value={patient.id}>
                      {patient.fullName}
                    </option>
                  ))}
                </Select>
              </EditField>
              <EditField label="Asignada a" optional>
                <Select
                  value={draft.assignedTo}
                  onChange={(event) =>
                    update({ assignedTo: event.target.value })
                  }
                  className={taskControl}
                >
                  <option value="">Sin asignar</option>
                  {task.assignee &&
                    !users.data?.data.some(
                      (user) => user.id === task.assignedTo,
                    ) && (
                      <option value={task.assignedTo ?? ''}>
                        {task.assignee.name}
                      </option>
                    )}
                  {(users.data?.data ?? []).map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name} - {user.numericId}
                    </option>
                  ))}
                </Select>
              </EditField>
              <EditField label="Descripción" optional className="sm:col-span-3">
                <TextAreaField
                  className="min-h-8 py-1.5 text-xs"
                  value={draft.description}
                  onChange={(event) =>
                    update({ description: event.target.value })
                  }
                  maxLength={5000}
                  placeholder="Detalles para quien atienda la tarea"
                />
              </EditField>
            </div>
          ) : (
            <>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
                <Field label="Estado" value={taskStatusLabel(task.status)} />
                <Field label="Tipo" value={taskTypeLabel(task)} />
                <Field
                  label="Prioridad"
                  value={taskPriorityLabels[task.priority]}
                />
                <Field label="Vence" value={taskDueLabel(task)} />
                {task.treatment && (
                  <Field
                    label="Tratamiento"
                    value={
                      [
                        task.treatment.medication?.brandName ||
                          task.treatment.medication?.genericName ||
                          task.treatment.medication?.activeIngredient,
                        task.treatment.numericId,
                      ]
                        .filter((part) => part != null && part !== '')
                        .join(' - ') || 'Sin nombre'
                    }
                  />
                )}
                {task.cycleId && (
                  <Field
                    label="Reposición"
                    value={
                      task.cycle?.numericId != null
                        ? `Reposición - ${task.cycle.numericId}`
                        : 'Reposición'
                    }
                  />
                )}
                <Field
                  label="Paciente"
                  value={
                    task.patient
                      ? task.patient.numericId != null
                        ? `${task.patient.fullName} - ${task.patient.numericId}`
                        : task.patient.fullName
                      : 'Sin paciente'
                  }
                />
                <Field
                  label="Asignada a"
                  value={task.assignee?.name ?? 'Sin asignar'}
                />
              </dl>
              {task.description && (
                <p className="text-muted border-border border-t pt-3 text-xs leading-5 whitespace-pre-wrap">
                  {task.description}
                </p>
              )}
            </>
          )}
        </ModalSection>

        <ModalSection
          icon={
            editing ? (
              <MessageSquare className="size-4" />
            ) : (
              <History className="size-4" />
            )
          }
          title={editing ? 'Seguimiento' : 'Historial'}
          collapsible={false}
        >
          {editing && (
            <Tabs<FollowTab>
              value={tab}
              onChange={setTab}
              tabs={[
                {
                  value: 'comments',
                  label: 'Comentarios',
                  icon: <MessageSquare className="size-4" />,
                  badge: comments.length,
                },
                {
                  value: 'history',
                  label: 'Historial',
                  icon: <History className="size-4" />,
                },
              ]}
            />
          )}
          {events.isLoading ? null : events.isError ? (
            <p role="alert" className="text-sm text-red-700">
              No pudimos cargar el historial. {events.error.message}
            </p>
          ) : editing && tab === 'comments' ? (
            <div className="grid gap-4">
              <div className="grid gap-2">
                <TextAreaField
                  aria-label="Nuevo comentario"
                  className="min-h-16 py-2 text-sm"
                  value={comment}
                  maxLength={2000}
                  placeholder="Escribe un comentario para el equipo"
                  onChange={(event) => setComment(event.target.value)}
                  onKeyDown={(event) => {
                    if (
                      event.key === 'Enter' &&
                      (event.ctrlKey || event.metaKey)
                    ) {
                      event.preventDefault()
                      submitComment()
                    }
                  }}
                />
                <div className="flex items-center justify-end gap-3">
                  {addComment.isError && (
                    <p role="alert" className="mr-auto text-xs text-red-700">
                      No pudimos guardar el comentario.{' '}
                      {addComment.error.message}
                    </p>
                  )}
                  <Button
                    type="button"
                    variant="primary"
                    className="h-9 px-3 text-xs"
                    disabled={!trimmedComment || addComment.isPending}
                    onClick={submitComment}
                  >
                    <Send className="size-4" />
                    {addComment.isPending ? 'Enviando…' : 'Comentar'}
                  </Button>
                </div>
              </div>
              {comments.length === 0 ? (
                <p className="text-muted text-sm">Aún no hay comentarios.</p>
              ) : (
                <ul className="grid gap-3">
                  {comments.map((event) => (
                    <li
                      key={event.id}
                      className="border-border rounded-lg border bg-white p-3"
                    >
                      <p className="text-muted text-xs">
                        <span className="text-ink font-semibold">
                          {event.author?.name ?? 'Sistema'}
                        </span>{' '}
                        · {formatDateTime(event.createdAt)}
                      </p>
                      <p className="text-ink mt-1 text-sm whitespace-pre-wrap">
                        {event.body}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <ol className="border-border grid gap-4 border-l pl-4">
              {history.map((event) => (
                <li key={event.id} className="relative">
                  <span className="bg-tealmax absolute top-1.5 -left-[21px] size-2 rounded-full" />
                  <p className="text-ink text-sm">{taskEventLabel(event)}</p>
                  <p className="text-muted text-xs">
                    {event.author?.name ?? 'Sistema'} ·{' '}
                    {formatDateTime(event.createdAt)}
                  </p>
                </li>
              ))}
              <li className="relative">
                <span className="absolute top-1.5 -left-[21px] size-2 rounded-full bg-slate-300" />
                <p className="text-ink text-sm">
                  {task.autoGenerated
                    ? 'Tarea creada automáticamente'
                    : 'Tarea creada'}
                </p>
                <p className="text-muted text-xs">
                  {formatDateTime(task.createdAt)}
                </p>
              </li>
            </ol>
          )}
        </ModalSection>

        {save.isError && (
          <p role="alert" className="text-sm text-red-700">
            No pudimos guardar la tarea. {save.error.message}
          </p>
        )}

        <FormFooter
          readOnly={!editing}
          submitLabel="Guardar Cambios"
          submitting={save.isPending}
          unchanged={unchanged}
          onClose={editing ? cancelEdit : onClose}
          onEdit={canWrite && editable ? startEdit : undefined}
        />
      </form>
    </Dialog>
  )
}
