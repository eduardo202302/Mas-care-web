import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ClipboardCheck,
  ClipboardList,
  History,
  ListChecks,
  MessagesSquare,
  Plus,
  UserRoundCheck,
} from 'lucide-react'
import { Select } from '@/components/ui/Select'
import {
  StageBadge,
  StageIcon,
  renderStageOption,
  stageTone,
} from '@/components/StageBadge'
import { Dialog } from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'
import { FormActions } from '@/components/ui/FormActions'
import { ModalSection } from '@/components/ui/ModalSection'
import { Tabs } from '@/components/ui/Tabs'
import { CycleTasksPanel } from '@/features/tasks/CycleTasksPanel'
import { useCycleTasks } from '@/features/tasks/useCycleTasks'
import { TextField } from '@/components/ui/TextField'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { useToast } from '@/components/ui/Toast'
import { ApiError, api } from '@/lib/http'
import { cn } from '@/lib/cn'
import { useCan } from '@/lib/permissions'
import { isOpenCycle, type BoardCard } from '@/lib/board'
import {
  formatDateTime12h,
  isTaskActive,
  type NoticeTarget,
} from '@/lib/operations'
import { formatDateOnly } from '@/lib/prescription'
import { partsToTime, timeToParts } from '@/lib/treatments'
import {
  FOLLOW_UP_CHANNELS,
  FOLLOW_UP_FIELDS,
  FOLLOW_UP_FIELD_LABELS,
  FOLLOW_UP_LABELS,
  followUpBody,
  followUpDefaults,
  todayLocal,
  missingFollowUpFields,
  pickupProblem,
  type FollowUpChannel,
  type FollowUpField,
  type FollowUpState,
  type FollowUpValues,
  type PickupHours,
} from './follow-up-fields'

type FollowUpEvent = {
  id: string
  from_state: FollowUpState | null
  to_state: FollowUpState
  occurred_at: string
  user: { id: string; name: string } | null
  channel: FollowUpChannel | null
  contact_name: string | null
  note: string | null
  delivered_by: string | null
  pharmacy: string | null
  purchased_on: string | null
  pickup_on: string | null
  pickup_at: string | null
  delivered_at: string | null
  quantity: number | null
}

type FollowUp = {
  cycle_id: string
  version: number
  current_state: FollowUpState
  allowed_next: FollowUpState[]
  closed: boolean
  events: FollowUpEvent[]
  pickup_hours: PickupHours | null
}

type NoticeTab = 'status' | 'tasks'

/** Canal del paciente si tiene uno; si no, vacío para que el usuario lo elija. */
function initialChannel(
  preferred: NoticeTarget['preferredChannel'],
): FollowUpChannel | '' {
  return (
    FOLLOW_UP_CHANNELS.find((channel) => channel.value === preferred)?.value ??
    ''
  )
}

const controlClass =
  'border-border text-ink focus:border-tealmax focus:ring-tealmax/15 h-10 shrink-0 appearance-none rounded-lg border bg-white text-sm transition outline-none focus:ring-2'

const selectClass =
  'border-border text-ink focus:border-tealmax focus:ring-tealmax/15 h-10 w-full rounded-lg border bg-white px-3 text-sm transition outline-none focus:ring-2'

const FIELD_ERRORS: Record<FollowUpField, string> = {
  pickup_at: 'Indica la fecha y hora de recogida.',
  delivered_at: 'Indica la fecha y hora de entrega.',
  channel: 'Elige el canal.',
  contact_name: 'Indica con quién se habló.',
  note: 'Escribe una nota.',
  delivered_by: 'Indica quién entrega.',
  delivered_on: 'Indica la fecha de entrega.',
  pharmacy: 'Indica la farmacia.',
  purchased_on: 'Indica la fecha de compra.',
  quantity: 'Indica la cantidad.',
}

function eventDetails(event: FollowUpEvent): string[] {
  const channel = FOLLOW_UP_CHANNELS.find((c) => c.value === event.channel)
  return [
    channel && `Canal: ${channel.label}`,
    event.contact_name && `Habló con: ${event.contact_name}`,
    event.delivered_by &&
      `${event.to_state === 'entregado' ? 'Recibe' : 'Entrega'}: ${event.delivered_by}`,
    event.pharmacy && `Farmacia: ${event.pharmacy}`,
    event.purchased_on && `Compra: ${formatDateOnly(event.purchased_on)}`,
    event.delivered_at &&
      `Entregado el: ${formatDateTime12h(event.delivered_at)}`,
    event.pickup_at
      ? `Recogida: ${formatDateTime12h(event.pickup_at)}`
      : event.pickup_on && `Recogida: ${formatDateOnly(event.pickup_on)}`,
    event.quantity !== null && `Cantidad: ${event.quantity}`,
    event.note && `Nota: ${event.note}`,
  ].filter((line): line is string => Boolean(line))
}

export function NoticeDialog({
  target,
  onClose,
  onLogged,
  initialState,
  initialTab = 'status',
}: {
  target: NoticeTarget
  onClose: () => void
  onLogged?: () => void
  /** Estado destino ya elegido (por ejemplo, al arrastrar la tarjeta a otra columna). */
  initialState?: FollowUpState
  initialTab?: 'status' | 'tasks'
}) {
  const queryClient = useQueryClient()
  const toast = useToast()
  const [toState, setToState] = useState<FollowUpState | ''>(initialState ?? '')
  const [values, setValues] = useState<FollowUpValues>({
    channel: initialChannel(target.preferredChannel),
  })
  const [showErrors, setShowErrors] = useState(false)

  const cycles = useQuery({
    queryKey: ['cycles', 'followup', target.treatmentId],
    queryFn: () =>
      api<{ data: BoardCard[] }>(
        `/api/v1/cycles?treatment_ids=${encodeURIComponent(target.treatmentId)}&rows=5`,
      ),
  })
  const treatment = useQuery({
    queryKey: ['treatments', target.treatmentId],
    queryFn: () =>
      api<{ numericId: string }>(
        `/api/v1/treatments/${encodeURIComponent(target.treatmentId)}`,
      ),
  })
  const openCycle = cycles.data?.data.find(isOpenCycle)
  // Un ciclo ya cerrado no tiene siguiente estado, pero su historial sigue visible.
  const lastCycle = openCycle ?? cycles.data?.data[0]
  const cycleId = lastCycle?.cycle_id

  const followUp = useQuery({
    queryKey: ['cycles', cycleId, 'follow-up'],
    enabled: Boolean(cycleId),
    queryFn: () =>
      api<FollowUp>(`/api/v1/cycles/${encodeURIComponent(cycleId!)}/follow-up`),
  })
  const cycleTasks = useCycleTasks(cycleId)
  const [tab, setTab] = useState<NoticeTab>(initialTab)
  const [creatingTask, setCreatingTask] = useState(false)
  const canWriteTasks = useCan('tasks:write')
  const data = followUp.data
  const allowed = data?.allowed_next ?? []
  const chosen = toState && allowed.includes(toState) ? toState : ''
  const notAllowed = Boolean(
    data && initialState && !allowed.includes(initialState),
  )
  const defaultsApplied = useRef(false)
  useEffect(() => {
    if (!data || !initialState || defaultsApplied.current) return
    defaultsApplied.current = true
    if (data.allowed_next.includes(initialState))
      setValues((current) => ({
        ...current,
        ...followUpDefaults(initialState, new Date(), data.pickup_hours),
      }))
  }, [data, initialState])
  const fields = chosen ? FOLLOW_UP_FIELDS[chosen] : []
  const missing = chosen ? missingFollowUpFields(chosen, values) : []
  const pickupError =
    chosen === 'entregado'
      ? pickupProblem(values.pickup_at ?? '', data?.pickup_hours)
      : null

  function setValue(field: FollowUpField, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  const save = useMutation({
    mutationFn: (confirmOutOfStock: boolean) =>
      api(`/api/v1/cycles/${encodeURIComponent(data!.cycle_id)}/follow-up`, {
        method: 'POST',
        body: JSON.stringify({
          to_state: chosen,
          expected_version: data!.version,
          ...followUpBody(chosen as FollowUpState, values),
          ...(confirmOutOfStock ? { confirm_out_of_stock: true } : {}),
        }),
      }),
    onSuccess: async () => {
      onLogged?.()
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
        queryClient.invalidateQueries({ queryKey: ['board'] }),
        queryClient.invalidateQueries({ queryKey: ['cycles'] }),
        queryClient.invalidateQueries({ queryKey: ['pipeline'] }),
        queryClient.invalidateQueries({ queryKey: ['tasks'] }),
        queryClient.invalidateQueries({ queryKey: ['treatments'] }),
        queryClient.invalidateQueries({
          queryKey: ['patients', target.patientId, 'activities'],
        }),
      ])
      toast.push(
        `Estado actualizado a «${FOLLOW_UP_LABELS[chosen as FollowUpState]}».`,
        'success',
      )
      onClose()
    },
  })

  function submit(event: FormEvent) {
    event.preventDefault()
    if (save.isPending || !chosen) return
    if (missing.length || pickupError) {
      setShowErrors(true)
      return
    }
    save.mutate(false)
  }

  const stockConflict =
    save.error instanceof ApiError && save.error.code === 'STOCK_OUT_OF_STOCK'
  const staleVersion =
    save.error instanceof ApiError && save.error.code === 'STALE_VERSION'

  function renderField({ field, required }: (typeof fields)[number]) {
    const error =
      field === 'pickup_at' && pickupError
        ? pickupError
        : showErrors && missing.includes(field)
          ? FIELD_ERRORS[field]
          : undefined
    const label =
      field === 'delivered_by' && chosen === 'entregado'
        ? 'Persona que Recibe'
        : FOLLOW_UP_FIELD_LABELS[field]
    if (field === 'channel') {
      return (
        <label key={field} className="grid content-start gap-1.5">
          <span className="text-ink text-sm font-medium after:ml-0.5 after:text-red-600 after:content-['*']">
            {label}
          </span>
          <Select
            value={values.channel ?? ''}
            onChange={(event) => setValue('channel', event.target.value)}
            starFirst={false}
            className={selectClass}
          >
            <option value="">Selecciona el canal</option>
            {FOLLOW_UP_CHANNELS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.value === target.preferredChannel ? '★ ' : ''}
                {option.label}
              </option>
            ))}
          </Select>
          {error && <span className="text-xs text-red-700">{error}</span>}
        </label>
      )
    }
    if (field === 'note') {
      return (
        <div key={field} className="sm:col-span-2">
          <TextAreaField
            label={label}
            required={required}
            value={values.note ?? ''}
            maxLength={2000}
            error={error}
            onChange={(event) => setValue('note', event.target.value)}
          />
        </div>
      )
    }
    if (field === 'delivered_at' || field === 'pickup_at') {
      const isPickup = field === 'pickup_at'
      const [date = '', clock = ''] = (values[field] ?? '').split('T')
      const parts = timeToParts(clock)
      const update = (nextDate: string, patch: Partial<typeof parts>) =>
        setValue(
          field,
          nextDate ? `${nextDate}T${partsToTime({ ...parts, ...patch })}` : '',
        )
      return (
        <div key={field} className="grid content-start gap-1.5 sm:col-span-2">
          <span className="text-ink text-sm font-medium">{label}</span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <input
              type="date"
              aria-label={isPickup ? 'Fecha de recogida' : 'Fecha de entrega'}
              {...(isPickup ? { min: todayLocal() } : {})}
              value={date}
              onChange={(event) => update(event.target.value, {})}
              className={`${controlClass} min-w-40 flex-1 px-3`}
            />
            <div className="flex items-center gap-1">
              <Select
                aria-label="Hora"
                showAll
                value={parts.hour12}
                onChange={(event) =>
                  update(date || todayLocal(), {
                    hour12: Number(event.target.value),
                  })
                }
                className={`${controlClass} w-[3.75rem] pr-6 pl-2`}
              >
                {Array.from({ length: 12 }, (_, index) => index + 1).map(
                  (hour) => (
                    <option key={hour} value={hour}>
                      {hour}
                    </option>
                  ),
                )}
              </Select>
              <span className="text-muted">:</span>
              <Select
                aria-label="Minutos"
                showAll
                value={parts.minute}
                onChange={(event) =>
                  update(date || todayLocal(), {
                    minute: Number(event.target.value),
                  })
                }
                className={`${controlClass} w-[3.75rem] pr-6 pl-2`}
              >
                {[0, 15, 30, 45].map((minute) => (
                  <option key={minute} value={minute}>
                    {String(minute).padStart(2, '0')}
                  </option>
                ))}
              </Select>
              <Select
                aria-label="AM o PM"
                showAll
                value={parts.period}
                onChange={(event) =>
                  update(date || todayLocal(), {
                    period: event.target.value as 'AM' | 'PM',
                  })
                }
                className={`${controlClass} w-[4.25rem] pr-6 pl-2`}
              >
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </Select>
            </div>
          </div>
          {error && <span className="text-xs text-red-700">{error}</span>}
        </div>
      )
    }
    const isDate = field === 'delivered_on' || field === 'purchased_on'
    const fillsPatientName =
      field === 'contact_name' ||
      (field === 'delivered_by' && chosen === 'entregado')
    return (
      <TextField
        key={field}
        label={label}
        required={required}
        type={isDate ? 'date' : field === 'quantity' ? 'number' : 'text'}
        {...(field === 'quantity' ? { min: 0, step: 'any' } : {})}
        {...(isDate ? {} : { maxLength: 160, autoComplete: 'off' })}
        value={values[field] ?? ''}
        error={error}
        onChange={(event) => setValue(field, event.target.value)}
        {...(fillsPatientName
          ? {
              hint: 'Doble clic en el campo para usar el nombre del paciente.',
              onDoubleClick: () => {
                if (!values[field]) setValue(field, target.patientName)
              },
            }
          : {})}
      />
    )
  }

  return (
    <Dialog
      title="Seguimiento al Paciente"
      titleStyle={{ color: '#000', fontSize: '0.9rem' }}
      titleAside={target.patientName}
      titleAsideSeparator=""
      titleAsideClassName="text-emerald-800"
      description={
        treatment.data
          ? `${target.medicationName} - Trat. ${treatment.data.numericId}`
          : target.medicationName
      }
      descriptionClassName="font-display text-lg font-semibold text-emerald-800"
      icon={<UserRoundCheck className="size-6" />}
      compactHeader
      bodyClassName="pt-3"
      onClose={onClose}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <Tabs<NoticeTab>
          value={tab}
          onChange={setTab}
          tabs={[
            {
              value: 'status',
              label: 'Estado',
              icon: <ListChecks className="size-4" />,
            },
            {
              value: 'tasks',
              label: 'Tareas',
              icon: <ClipboardList className="size-4" />,
              badge: cycleTasks.data?.data.filter((task) =>
                isTaskActive(task.status),
              ).length,
            },
          ]}
        />
        {tab === 'tasks' && canWriteTasks && cycleId && (
          <Button
            type="button"
            variant="primary"
            onClick={() => setCreatingTask(true)}
          >
            <Plus className="size-4" />
            Crear Tarea
          </Button>
        )}
      </div>
      {tab === 'tasks' ? (
        <CycleTasksPanel
          cycleId={cycleId}
          patientId={target.patientId}
          treatmentId={target.treatmentId}
          treatmentLabel={
            treatment.data
              ? `${target.medicationName} - Trat. ${treatment.data.numericId}`
              : target.medicationName
          }
          patientName={target.patientName}
          creating={creatingTask}
          onCloseCreate={() => setCreatingTask(false)}
        />
      ) : (
        <form noValidate onSubmit={submit} className="grid gap-4">
          <ModalSection
            icon={<ListChecks className="size-4" />}
            title="Estado del Tratamiento"
            defaultCollapsed={false}
          >
            {followUp.isLoading || cycles.isLoading ? (
              <p className="text-muted text-sm">Cargando…</p>
            ) : followUp.isError ? (
              <p role="alert" className="text-sm text-red-700">
                No pudimos cargar el seguimiento. {followUp.error.message}
              </p>
            ) : !data ? (
              <p className="text-muted text-sm">
                Este tratamiento no tiene reposiciones: el estado no se puede
                cambiar desde aquí.
              </p>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="grid content-start gap-1.5">
                    <span className="text-ink text-sm font-medium">
                      Estado Actual
                    </span>
                    <StageBadge
                      name={FOLLOW_UP_LABELS[data.current_state]}
                      className="h-10 w-fit rounded-lg px-3 text-sm"
                    />
                  </div>
                  <label className="grid content-start gap-1.5">
                    <span className="text-ink text-sm font-medium">
                      Nuevo Estado
                    </span>
                    <span className="relative block">
                      {chosen && (
                        <StageIcon
                          name={FOLLOW_UP_LABELS[chosen]}
                          className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2"
                        />
                      )}
                      <Select
                        value={chosen}
                        renderOption={renderStageOption}
                        style={
                          chosen
                            ? {
                                backgroundColor: stageTone(
                                  FOLLOW_UP_LABELS[chosen],
                                ).bg,
                                color: stageTone(FOLLOW_UP_LABELS[chosen]).fg,
                              }
                            : undefined
                        }
                        disabled={allowed.length === 0 || save.isPending}
                        onChange={(event) => {
                          const next = event.target.value as FollowUpState | ''
                          setToState(next)
                          if (next)
                            setValues((current) => ({
                              ...current,
                              ...followUpDefaults(
                                next,
                                new Date(),
                                data?.pickup_hours,
                              ),
                            }))
                          setShowErrors(false)
                        }}
                        className={cn(
                          selectClass,
                          chosen && 'pl-9 font-semibold',
                        )}
                      >
                        <option value="">
                          {allowed.length ? 'Selecciona un estado…' : '—'}
                        </option>
                        {allowed.map((state) => (
                          <option key={state} value={state}>
                            {FOLLOW_UP_LABELS[state]}
                          </option>
                        ))}
                      </Select>
                    </span>
                  </label>
                </div>
                {notAllowed && initialState && !data.closed && (
                  <p role="alert" className="text-xs text-red-700">
                    No se puede pasar de «{FOLLOW_UP_LABELS[data.current_state]}
                    » a «{FOLLOW_UP_LABELS[initialState]}». Elige uno de los
                    estados permitidos.
                  </p>
                )}
                {allowed.length === 0 && (
                  <p className="text-muted text-xs">
                    {data.closed
                      ? 'La reposición está cerrada: no hay más estados a los que pasar.'
                      : `«${FOLLOW_UP_LABELS[data.current_state]}» es un estado final: no hay más estados a los que pasar.`}
                  </p>
                )}
              </>
            )}
          </ModalSection>

          {chosen && fields.length > 0 && (
            <ModalSection
              icon={<MessagesSquare className="size-4" />}
              title="Detalles"
              defaultCollapsed={false}
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {fields.map(renderField)}
              </div>
            </ModalSection>
          )}

          {data && (
            <ModalSection
              icon={<History className="size-4" />}
              title="Historial de Estados"
              defaultCollapsed={false}
            >
              <ol className="grid gap-3">
                {data.events.map((event) => {
                  const details = eventDetails(event)
                  return (
                    <li
                      key={event.id}
                      className="border-border grid gap-0.5 border-l-2 pl-3 text-sm"
                    >
                      <p className="text-ink font-medium">
                        <StageBadge name={FOLLOW_UP_LABELS[event.to_state]} />
                        <span className="text-muted ml-2 text-xs font-normal">
                          {formatDateTime12h(event.occurred_at)}
                          {event.user?.name ? ` · ${event.user.name}` : ''}
                        </span>
                      </p>
                      {details.map((line) => (
                        <p key={line} className="text-muted text-xs">
                          {line}
                        </p>
                      ))}
                    </li>
                  )
                })}
              </ol>
            </ModalSection>
          )}

          {save.isError && (
            <div role="alert" className="grid gap-2 text-sm text-red-700">
              <p>
                No pudimos cambiar el estado.{' '}
                {staleVersion
                  ? 'La reposición cambió mientras tanto: cierra y vuelve a abrir el seguimiento.'
                  : save.error.message}
              </p>
              {stockConflict && (
                <Button
                  type="button"
                  className="w-fit"
                  disabled={save.isPending}
                  onClick={() => save.mutate(true)}
                >
                  Continuar sin existencias
                </Button>
              )}
            </div>
          )}

          <FormActions>
            <Button
              type="button"
              className="w-full sm:w-auto"
              onClick={onClose}
            >
              Cerrar
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="w-full sm:w-auto"
              disabled={save.isPending || !chosen}
            >
              <ClipboardCheck className="size-4" />
              {save.isPending ? 'Guardando…' : 'Guardar Estado'}
            </Button>
          </FormActions>
        </form>
      )}
    </Dialog>
  )
}
