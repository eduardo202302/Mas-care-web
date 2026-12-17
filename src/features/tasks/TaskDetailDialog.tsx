import { useState, type ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  BellRing,
  CalendarClock,
  ClipboardList,
  History,
  MessageSquare,
  Plus,
  Send,
} from 'lucide-react'
import { Dialog } from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'
import { Tabs } from '@/components/ui/Tabs'
import { ModalSection } from '@/components/ui/ModalSection'
import { OverflowTooltip } from '@/components/ui/MoreBubble'
import { FormFooter } from '@/components/ui/FormMode'
import { Select } from '@/components/ui/Select'
import { TextField } from '@/components/ui/TextField'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { DateTime12Field } from '@/components/ui/DateTime12Field'
import { api } from '@/lib/http'
import type { paths } from '@/lib/api-types'
import {
  alertStatusLabel,
  alertStatusName,
  alertStatusTransitions,
  formatDateTime12h,
  isAlertOverdue,
  isTaskActive,
  isTaskOverdue,
  taskDueDaysLabel,
  taskDueLabel,
  taskEventLabel,
  taskPriorities,
  taskPriorityLabels,
  taskReminderOptions,
  taskStatusTransitions,
  taskStatusLabel,
  taskTypeLabel,
  type Task,
  type TaskCustomType,
  type TaskEvent,
  type TaskPriority,
  type TaskStatus,
} from '@/lib/operations'
import { taskControl, todayStartInput, toLocalInput } from './task-form-utils'
import { TASK_TYPES_KEY, TaskTypesDialog } from './TaskTypesDialog'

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

function Field({
  label,
  value,
  note,
}: {
  label: string
  value: string
  note?: string
}) {
  return (
    <div className="min-w-0">
      <dt className="text-muted text-[11px] font-semibold tracking-wide uppercase">
        {label}
      </dt>
      <dd className="text-ink mt-0.5 text-sm font-medium">
        <span className="inline-block max-w-full rounded-md border border-emerald-300 bg-emerald-100 px-2 py-0.5 align-top text-emerald-700">
          <OverflowTooltip>{value}</OverflowTooltip>
        </span>
        {note && (
          <span className="mt-1 block text-xs font-semibold text-red-600">
            {note}
          </span>
        )}
      </dd>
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
  startRescheduling = false,
  onClose,
  onUpdated,
}: {
  task: Task
  canWrite: boolean
  startEditing?: boolean
  startRescheduling?: boolean
  onClose: () => void
  onUpdated?: () => void
}) {
  const queryClient = useQueryClient()
  const [task, setTask] = useState(initialTask)
  const [draft, setDraft] = useState<Draft | null>(
    startEditing ? draftOf(initialTask) : null,
  )
  const editing = draft !== null
  const [tab, setTab] = useState<FollowTab>(
    startEditing ? 'comments' : 'history',
  )
  const [comment, setComment] = useState('')
  const [typesOpen, setTypesOpen] = useState(false)
  const [rescheduleDue, setRescheduleDue] = useState<string | null>(
    startRescheduling ? '' : null,
  )
  const rescheduling = rescheduleDue !== null
  const rescheduleInPast =
    task.isAlert === true &&
    rescheduleDue !== null &&
    rescheduleDue.includes('T') &&
    new Date(rescheduleDue).getTime() <= Date.now()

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
  // En una alerta la fecha solo se puede cambiar al elegir «Reprogramada», y entonces es obligatorio cambiarla.
  const dueLocked =
    task.isAlert === true && draft !== null && draft.status !== 'rescheduled'
  const needsNewDue =
    task.isAlert === true &&
    draft !== null &&
    draft.status === 'rescheduled' &&
    base.status !== 'rescheduled' &&
    (draft.dueAt === base.dueAt ||
      !draft.dueAt.includes('T') ||
      new Date(draft.dueAt).getTime() <= Date.now())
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

  const reschedule = useMutation({
    mutationFn: (dueAt: string) =>
      api<Task>(`/api/v1/tasks/${encodeURIComponent(task.id)}`, {
        method: 'PATCH',
        body: JSON.stringify({
          due_at: new Date(dueAt).toISOString(),
          status: 'rescheduled',
        }),
      }),
    onSuccess: async (updated) => {
      setTask((current) => ({ ...current, ...updated }))
      setRescheduleDue(null)
      onUpdated?.()
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tasks'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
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
    if (rescheduleDue !== null) {
      if (
        !rescheduleDue.includes('T') ||
        rescheduleDue === base.dueAt ||
        rescheduleInPast ||
        reschedule.isPending
      )
        return
      reschedule.mutate(rescheduleDue)
      return
    }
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

  function startReschedule() {
    reschedule.reset()
    setRescheduleDue('')
  }

  function cancelReschedule() {
    reschedule.reset()
    setRescheduleDue(null)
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
  const commentStatus = new Map<string, TaskStatus>()
  let runningStatus: TaskStatus = 'open'
  for (const event of [...allEvents].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  )) {
    if (event.type === 'status_changed') {
      runningStatus = event.metadata.to as TaskStatus
    } else if (event.type === 'comment') {
      commentStatus.set(event.id, runningStatus)
    }
  }
  const editable = isTaskActive(task.status)
  const isAlert = task.isAlert === true
  const noun = isAlert ? 'alerta' : 'tarea'
  const Noun = isAlert ? 'Alerta' : 'Tarea'
  const statusName = (status: TaskStatus) =>
    isAlert ? alertStatusName(status) : taskStatusLabel(status)
  const overdue = isAlert ? isAlertOverdue(task) : isTaskOverdue(task)
  const patientOptionMissing =
    task.patient &&
    !patients.data?.data.some((item) => item.id === task.patient?.id)

  const medication = task.treatment?.medication
  const medicationName =
    medication?.brandName ??
    medication?.genericName ??
    medication?.activeIngredient ??
    null
  const treatmentHeader = task.treatment
    ? [medicationName, task.treatment.numericId].filter(Boolean).join(' - ')
    : ''
  const patientHeader = task.patient
    ? [task.patient.fullName, task.patient.numericId]
        .filter((part) => part != null && part !== '')
        .join(' - ')
    : ''
  const linkedHeader =
    treatmentHeader || patientHeader
      ? ({
          title: editing ? `Editar ${Noun}` : `Detalle de la ${Noun}`,
          titleStyle: { color: '#000', fontSize: '0.9rem' },
          titleAside: treatmentHeader || task.title,
          description: patientHeader || undefined,
          descriptionClassName:
            'font-display text-lg font-semibold text-emerald-800',
        } as const)
      : null

  return (
    <>
      <Dialog
        title={editing ? `Editar ${Noun}` : task.title}
        titleAside={editing ? task.title : undefined}
        description={editing ? undefined : `Detalle de la ${noun}`}
        {...linkedHeader}
        icon={
          isAlert ? (
            <BellRing className="size-5" />
          ) : (
            <ClipboardList className="size-5" />
          )
        }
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
            icon={
              isAlert ? (
                <BellRing className="size-4" />
              ) : (
                <ClipboardList className="size-4" />
              )
            }
            title={`Detalles de la ${Noun}`}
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
                    onChange={(event) => {
                      const status = event.target.value as TaskStatus
                      update({
                        status,
                        ...(isAlert && status !== 'rescheduled'
                          ? { dueAt: base.dueAt }
                          : {}),
                      })
                    }}
                    className={taskControl}
                  >
                    {[
                      task.status,
                      ...(isAlert
                        ? alertStatusTransitions
                        : taskStatusTransitions)[task.status],
                    ].map((value) => (
                      <option
                        key={value}
                        value={value}
                        disabled={value === 'done' && !draft.patientId}
                      >
                        {statusName(value)}
                      </option>
                    ))}
                  </Select>
                </EditField>
                <div
                  className={isAlert ? 'hidden' : 'grid content-start gap-1.5'}
                >
                  <div className="flex h-5 items-center gap-1.5">
                    <span className="text-ink text-sm font-medium">Tipo</span>
                    <Button
                      type="button"
                      variant="circle"
                      aria-label="Administrar tipos de tarea"
                      title="Administrar tipos de tarea"
                      onClick={() => setTypesOpen(true)}
                    >
                      <Plus className="size-4" />
                    </Button>
                  </div>
                  <Select
                    aria-label="Tipo"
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
                </div>
                {!isAlert && (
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
                )}
                <div className="grid content-start gap-1.5 sm:col-span-2">
                  <span className="text-ink text-sm font-medium after:ml-0.5 after:text-red-600 after:content-['*']">
                    Fecha y Hora de Vencimiento
                  </span>
                  <DateTime12Field
                    label="Fecha y Hora de Vencimiento"
                    value={draft.dueAt}
                    min={minDue}
                    required
                    disabled={dueLocked}
                    onChange={(value) => update({ dueAt: value })}
                  />
                  {needsNewDue && (
                    <span role="status" className="text-xs text-amber-700">
                      Para reprogramar elige una nueva fecha y hora futuras.
                    </span>
                  )}
                </div>
                {!isAlert && (
                  <EditField label="Recordatorio">
                    <Select
                      value={draft.reminder}
                      onChange={(event) =>
                        update({ reminder: event.target.value })
                      }
                      className={taskControl}
                    >
                      {taskReminderOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </Select>
                  </EditField>
                )}
                {!isAlert && (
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
                )}
                {!isAlert && (
                  <>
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
                    <EditField
                      label="Descripción"
                      optional
                      className="sm:col-span-3"
                    >
                      <TextAreaField
                        className="min-h-8 py-1.5 text-sm"
                        value={draft.description}
                        onChange={(event) =>
                          update({ description: event.target.value })
                        }
                        maxLength={5000}
                        placeholder={`Detalles para quien atienda la ${noun}`}
                      />
                    </EditField>
                  </>
                )}
              </div>
            ) : (
              <>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
                  <Field
                    label="Estado"
                    value={
                      isAlert
                        ? alertStatusLabel(task)
                        : taskStatusLabel(task.status)
                    }
                  />
                  {!isAlert && (
                    <Field label="Tipo" value={taskTypeLabel(task)} />
                  )}
                  {!isAlert && (
                    <Field
                      label="Prioridad"
                      value={taskPriorityLabels[task.priority]}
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
                  {!isAlert && (
                    <Field
                      label="Asignada a"
                      value={task.assignee?.name ?? 'Sin asignar'}
                    />
                  )}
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
                  {isAlert && (
                    <Field
                      label="Creado por"
                      value={task.createdBy?.name ?? 'Sistema'}
                    />
                  )}
                  {rescheduling ? (
                    <div className="col-span-2 grid content-start gap-1.5">
                      <span className="text-ink text-sm font-medium after:ml-0.5 after:text-red-600 after:content-['*']">
                        Fecha y Hora de Vencimiento
                      </span>
                      <DateTime12Field
                        label="Fecha y Hora de Vencimiento"
                        value={rescheduleDue}
                        min={toLocalInput(new Date().toISOString())}
                        required
                        onChange={setRescheduleDue}
                      />
                      {rescheduleInPast && (
                        <span role="alert" className="text-xs text-red-700">
                          Elige una fecha y hora futuras: si ya pasó, la alerta
                          seguiría vencida.
                        </span>
                      )}
                    </div>
                  ) : (
                    <Field
                      label="Vence"
                      value={taskDueLabel(task)}
                      note={isAlert ? taskDueDaysLabel(task) : ''}
                    />
                  )}
                </dl>
                {!isAlert && task.description && (
                  <p className="text-muted border-border border-t pt-3 text-sm leading-6 whitespace-pre-wrap">
                    {task.description}
                  </p>
                )}
              </>
            )}
          </ModalSection>

          <ModalSection
            icon={<MessageSquare className="size-4" />}
            title="Seguimiento"
            collapsible={false}
          >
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
            {events.isLoading ? null : events.isError ? (
              <p role="alert" className="text-sm text-red-700">
                No pudimos cargar el historial. {events.error.message}
              </p>
            ) : tab === 'comments' ? (
              <div className="grid gap-4">
                {canWrite && editable && (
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
                        <p
                          role="alert"
                          className="mr-auto text-xs text-red-700"
                        >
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
                )}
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
                          · {formatDateTime12h(event.createdAt)}
                          {commentStatus.has(event.id) && (
                            <>
                              {' '}
                              · Estado:{' '}
                              <span className="text-ink font-semibold">
                                {statusName(commentStatus.get(event.id)!)}
                              </span>
                            </>
                          )}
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
                    <p className="text-ink text-sm">
                      {taskEventLabel(event, statusName)}
                    </p>
                    <p className="text-muted text-xs">
                      {event.author?.name ?? 'Sistema'} ·{' '}
                      {formatDateTime12h(event.createdAt)}
                    </p>
                  </li>
                ))}
                <li className="relative">
                  <span className="absolute top-1.5 -left-[21px] size-2 rounded-full bg-slate-300" />
                  <p className="text-ink text-sm">
                    {task.autoGenerated
                      ? `${Noun} creada automáticamente`
                      : `${Noun} creada`}
                  </p>
                  <p className="text-muted text-xs">
                    {formatDateTime12h(task.createdAt)}
                  </p>
                </li>
              </ol>
            )}
          </ModalSection>

          {save.isError && (
            <p role="alert" className="text-sm text-red-700">
              No pudimos guardar la {noun}. {save.error.message}
            </p>
          )}
          {reschedule.isError && (
            <p role="alert" className="text-sm text-red-700">
              No pudimos reprogramar la {noun}. {reschedule.error.message}
            </p>
          )}

          <FormFooter
            readOnly={!editing && !rescheduling}
            submitLabel={rescheduling ? 'Reprogramar' : 'Guardar Cambios'}
            savingLabel={rescheduling ? 'Reprogramando…' : undefined}
            submitting={save.isPending || reschedule.isPending}
            unchanged={
              rescheduling
                ? rescheduleDue === base.dueAt ||
                  !rescheduleDue.includes('T') ||
                  rescheduleInPast
                : unchanged || needsNewDue
            }
            onClose={
              rescheduling ? cancelReschedule : editing ? cancelEdit : onClose
            }
            onEdit={canWrite && editable ? startEdit : undefined}
            extra={
              canWrite &&
              (isAlert ? editable : overdue) &&
              !editing &&
              !rescheduling ? (
                <Button
                  type="button"
                  className="w-full sm:w-auto"
                  onClick={startReschedule}
                >
                  <CalendarClock className="size-4" />
                  Reprogramar
                </Button>
              ) : undefined
            }
          />
        </form>
      </Dialog>
      {typesOpen && (
        <TaskTypesDialog
          types={customTypes.data?.data ?? []}
          onCreated={(id) => update({ customTypeId: id })}
          onDeleted={(id) => {
            if (draft?.customTypeId === id) update({ customTypeId: '' })
          }}
          onClose={() => setTypesOpen(false)}
        />
      )}
    </>
  )
}
