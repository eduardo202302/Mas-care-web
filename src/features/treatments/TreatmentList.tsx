import { type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  MessageCircle,
  PauseCircle,
  Pencil,
  Pill,
  PlayCircle,
  RefreshCw,
} from 'lucide-react'
import { StageBadge } from '@/components/StageBadge'
import { TreatmentConsentBadge } from '@/features/patients/consentStatus'
import { StatusChip } from '@/components/StatusChip'
import {
  coverageReachesEndDate,
  createdBy,
  createdText,
  daysRemainingLabel,
  noticeOn,
  remainingText,
  sortByNextReplenishment,
  formatQuantity,
  derivedStatusLabel,
  formatDate,
  medicationName,
  treatmentPauta,
  treatmentStatusLabel,
  type DoseScheduleFrequency,
  type Medication,
  type Treatment,
} from '@/lib/treatments'
import { api } from '@/lib/http'
import { useCan } from '@/lib/permissions'
import type { components } from '@/lib/api-types'
import { useOriginState } from '@/lib/navigation-origin'
import type { TreatmentActionType } from './TreatmentActionDialog'

const neutralChip =
  'inline-flex items-center rounded-full border border-slate-300 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800'

/** Con entrega registrada y sin reposición abierta: el paciente ya tiene el medicamento. */
function isDelivered(treatment: Treatment, hasOpenCycle: boolean) {
  return Boolean(treatment.lastDeliveryOn) && !hasOpenCycle
}

/** «Retiro pendiente» se oculta cuando el chip del estado de seguimiento ocupa su lugar. */
function hiddenByFollowUp(
  derived: ReturnType<typeof derivedStatusLabel>,
  followUp: string | undefined,
  notDelivered = false,
) {
  return (
    (Boolean(followUp) && derived === 'Retiro pendiente') ||
    (notDelivered && derived === 'Al día')
  )
}

function Line({ label, children }: { label: string; children: ReactNode }) {
  return (
    <li>
      {label}: <span className="pd-line-value">{children}</span>
    </li>
  )
}

function pluralUnit(unit: string, quantity: number) {
  const name = unit.trim()
  return quantity === 1 || !/[aeo]$/i.test(name) ? name : `${name}s`
}

function ActionButton({
  icon,
  danger = false,
  onClick,
  children,
}: {
  icon: ReactNode
  danger?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      className={danger ? 'pd-action pd-action--danger' : 'pd-action'}
      onClick={onClick}
    >
      {icon}
      {children}
    </button>
  )
}

function daysUntil(date: string) {
  const [year = 0, month = 1, day = 1] = date
    .slice(0, 10)
    .split('-')
    .map(Number)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round(
    (new Date(year, month - 1, day).getTime() - today.getTime()) / 86_400_000,
  )
}

function availableLabel(
  treatment: Treatment,
  medication: Medication | undefined,
) {
  const available = Number(
    (treatment as { inventory_balance_real?: number | null })
      .inventory_balance_real ?? treatment.inventory_balance,
  )
  const purchased = (treatment as { inventory_purchased?: number | null })
    .inventory_purchased
  const unit = treatment.doseUnit || medication?.doseUnit || ''
  const label =
    `${formatQuantity(available)} ${pluralUnit(unit, available)}`.trim()
  return (
    <>
      <span className={available <= 0 ? 'pd-bad' : 'pd-good'}>{label}</span>
      {purchased != null &&
        purchased > 0 &&
        ` (de ${formatQuantity(purchased)} compradas)`}
    </>
  )
}

export function TreatmentList({
  treatments,
  medications,
  canWrite,
  canManage,
  schedules,
  openCycleTreatmentIds,
  followUpLabels,
  selectedId,
  onSelect,
  onEdit,
  onAction,
  onNotice,
  onReplenish,
  twoColumns = false,
}: {
  /** Muestra las tarjetas en dos columnas, una al lado de la otra. */
  twoColumns?: boolean
  treatments: Treatment[]
  medications: Map<string, Medication>
  canWrite: boolean
  canManage: boolean
  /** Horario de dosis activo por tratamiento, para mostrar la frecuencia real (cada X horas/días) en vez del genérico "tomas/día". */
  schedules?: Map<string, DoseScheduleFrequency | null>
  /** Tratamientos con un ciclo de reposición abierto (sin cerrar). */
  openCycleTreatmentIds?: ReadonlySet<string>
  /** Estado de seguimiento de la reposición abierta por tratamiento. */
  followUpLabels?: ReadonlyMap<string, string>
  /** Tratamiento elegido al hacer clic en su tarjeta. */
  selectedId?: string | null
  onSelect?: (treatmentId: string) => void
  onEdit: (treatment: Treatment) => void
  onAction: (
    action: TreatmentActionType | 'resume',
    treatment: Treatment,
  ) => void
  onNotice?: (treatment: Treatment) => void
  onReplenish?: (treatment: Treatment) => void
}) {
  const originState = useOriginState()
  const users = useQuery({
    queryKey: ['users', { limit: 100 }],
    queryFn: () =>
      api<{ data: { id: string; name: string }[] }>('/api/v1/users?limit=100'),
  })
  const canReadSettings = useCan('settings:read')
  const settings = useQuery({
    queryKey: ['settings'],
    queryFn: () => api<components['schemas']['Settings']>('/api/v1/settings'),
    enabled: canReadSettings,
  })
  const defaultNoticeDays = settings.data?.notice_lead_days
  const userName = (id?: string | null) =>
    users.data?.data.find((user) => user.id === id)?.name ?? ''
  return (
    <ul
      className={
        twoColumns ? 'grid items-start gap-4 md:grid-cols-2' : 'grid gap-4'
      }
    >
      {sortByNextReplenishment(treatments, defaultNoticeDays).map(
        (treatment) => {
          const medication = medications.get(treatment.medicationId)
          const derived = derivedStatusLabel(treatment.derived_status)
          const notice = noticeOn(treatment, defaultNoticeDays)
          const showActions =
            (canWrite && treatment.status !== 'finished') || canManage
          const isFinished = treatment.status === 'finished'
          const notDelivered = !isDelivered(
            treatment,
            openCycleTreatmentIds?.has(treatment.id) ?? false,
          )
          return (
            <li
              key={treatment.id}
              aria-label={`Tratamiento de ${medicationName(medication)}`}
              onClick={() => onSelect?.(treatment.id)}
              className={`pd-treatment ${
                selectedId === treatment.id ? 'pd-treatment--selected' : ''
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="pd-treatment-title">
                  <Pill />
                  <Link
                    to={`/pacientes/${treatment.patientId}/tratamientos/${treatment.id}`}
                    state={originState}
                    className="hover:underline"
                  >
                    {medicationName(medication)} - {treatment.numericId}
                  </Link>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {isFinished ? (
                    <span className={neutralChip}>
                      {treatmentStatusLabel(treatment.status)}
                    </span>
                  ) : (
                    <>
                      {derived &&
                      !hiddenByFollowUp(
                        derived,
                        followUpLabels?.get(treatment.id),
                        notDelivered,
                      ) ? (
                        <StatusChip status={derived} />
                      ) : !derived ? (
                        <span className={neutralChip}>
                          {treatmentStatusLabel(treatment.status)}
                        </span>
                      ) : null}
                      {followUpLabels?.get(treatment.id) && (
                        <StageBadge name={followUpLabels.get(treatment.id)} />
                      )}
                      {treatment.prescription_flag && (
                        <StatusChip status="Receta por renovar" />
                      )}
                    </>
                  )}
                </div>
              </div>
              <p className="pd-treatment-sub">
                {treatmentPauta(
                  treatment,
                  medication,
                  schedules?.get(treatment.id),
                )}
              </p>
              <div className="pd-divider" />
              <ul className="pd-treatment-lines">
                {treatment.inventory_balance !== null && (
                  <Line label="Disponible">
                    {availableLabel(treatment, medication)}
                  </Line>
                )}
                {treatment.coverageEndOn && (
                  <Line label="Fecha de Última Dosis">
                    {formatDate(treatment.coverageEndOn)}
                    {treatment.days_remaining !== null && (
                      <>
                        {' '}
                        (
                        <span className="pd-good">
                          {remainingText(treatment.days_remaining)}
                        </span>
                        )
                      </>
                    )}
                  </Line>
                )}
                {treatment.endDate && (
                  <Line label="Último día del tratamiento">
                    {formatDate(treatment.endDate)} (
                    <span
                      className={
                        daysUntil(treatment.endDate) < 0 ? 'pd-bad' : 'pd-good'
                      }
                    >
                      {remainingText(daysUntil(treatment.endDate))}
                    </span>
                    )
                  </Line>
                )}
                {createdText(treatment.createdAt) && (
                  <Line label="Registrado el">
                    <span className="pd-good">
                      {createdText(treatment.createdAt)}
                    </span>
                    {userName(createdBy(treatment)) &&
                      ` · Por: ${userName(createdBy(treatment))}`}
                  </Line>
                )}
                {userName(treatment.responsibleUserId) ? (
                  <Line label="Responsable">
                    {userName(treatment.responsibleUserId)}
                    {treatment.prescriberName && (
                      <>
                        {' · '}
                        <span className="pd-line-label">Doctor:</span>{' '}
                        {treatment.prescriberName}
                      </>
                    )}
                  </Line>
                ) : (
                  treatment.prescriberName && (
                    <Line label="Doctor">{treatment.prescriberName}</Line>
                  )
                )}
                {notice && (
                  <Line label="Avisar para Reposición">
                    {notice.date} (
                    <span className="pd-bad">{notice.suffix}</span>)
                  </Line>
                )}
                <Line label="Consentimiento">
                  <TreatmentConsentBadge
                    patientId={treatment.patientId}
                    treatmentId={treatment.id}
                    className="align-middle"
                  />
                </Line>
              </ul>
              {treatment.statusReason && (
                <p className="text-muted mb-3 text-xs">
                  <span className="text-ink font-medium">Motivo:</span>{' '}
                  {treatment.statusReason}
                </p>
              )}
              {showActions && (
                <div className="pd-actions app-scroll">
                  {canWrite && treatment.status !== 'finished' && (
                    <ActionButton
                      icon={<Pencil />}
                      onClick={() => onEdit(treatment)}
                    >
                      Editar
                    </ActionButton>
                  )}
                  {onNotice &&
                    canWrite &&
                    treatment.status === 'active' &&
                    openCycleTreatmentIds?.has(treatment.id) && (
                      <ActionButton
                        icon={<MessageCircle />}
                        onClick={() => onNotice(treatment)}
                      >
                        Seguimiento
                      </ActionButton>
                    )}
                  {canManage && treatment.status === 'active' && (
                    <ActionButton
                      icon={<PauseCircle />}
                      onClick={() => onAction('pause', treatment)}
                    >
                      Pausar
                    </ActionButton>
                  )}
                  {canManage &&
                    (treatment.status === 'active' ||
                      treatment.status === 'paused') && (
                      <ActionButton
                        danger
                        icon={<CheckCircle2 />}
                        onClick={() => onAction('finish', treatment)}
                      >
                        Finalizar
                      </ActionButton>
                    )}
                  {onReplenish &&
                    canWrite &&
                    treatment.status === 'active' &&
                    !coverageReachesEndDate(
                      treatment.endDate,
                      treatment.coverageEndOn,
                    ) &&
                    !openCycleTreatmentIds?.has(treatment.id) && (
                      <ActionButton
                        icon={<RefreshCw />}
                        onClick={() => onReplenish(treatment)}
                      >
                        Reposición
                      </ActionButton>
                    )}
                  {canManage && treatment.status === 'paused' && (
                    <ActionButton
                      icon={<PlayCircle />}
                      onClick={() => onAction('resume', treatment)}
                    >
                      Reanudar
                    </ActionButton>
                  )}
                </div>
              )}
            </li>
          )
        },
      )}
    </ul>
  )
}

export function ActiveTreatmentsPanel({
  treatments,
  medications,
  schedules,
  followUpLabels,
  openCycleTreatmentIds,
}: {
  treatments: Treatment[]
  medications: Map<string, Medication>
  followUpLabels?: ReadonlyMap<string, string>
  openCycleTreatmentIds?: ReadonlySet<string>
  /** Horario de dosis activo por tratamiento, para mostrar la cantidad y la frecuencia real (cada X horas/días) en vez del genérico "tomas/día". */
  schedules?: Map<string, DoseScheduleFrequency | null>
}) {
  if (!treatments.length)
    return <p className="text-muted text-sm">Sin tratamientos activos.</p>
  return (
    <ul className="grid gap-3">
      {treatments.map((treatment) => {
        const medication = medications.get(treatment.medicationId)
        const derived = derivedStatusLabel(treatment.derived_status)
        return (
          <li key={treatment.id} className="pd-mini">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="pd-mini-title">
                {medicationName(medication)} - {treatment.numericId}
              </p>
              <span className="flex min-w-0 flex-wrap justify-end gap-1.5">
                {derived &&
                !hiddenByFollowUp(
                  derived,
                  followUpLabels?.get(treatment.id),
                  !isDelivered(
                    treatment,
                    openCycleTreatmentIds?.has(treatment.id) ?? false,
                  ),
                ) ? (
                  <StatusChip status={derived} />
                ) : !derived ? (
                  <span className={neutralChip}>Activo</span>
                ) : null}
                {followUpLabels?.get(treatment.id) && (
                  <StageBadge name={followUpLabels.get(treatment.id)} />
                )}
              </span>
            </div>
            <p className="pd-mini-sub">
              {treatmentPauta(
                treatment,
                medication,
                schedules?.get(treatment.id),
              )}
            </p>
            {treatment.days_remaining !== null && (
              <div className="pd-mini-days">
                <span>Días restantes</span>
                <strong
                  className={
                    treatment.days_remaining <= 30 ? 'pd-bad' : 'pd-good'
                  }
                >
                  {daysRemainingLabel(treatment.days_remaining)}
                </strong>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
