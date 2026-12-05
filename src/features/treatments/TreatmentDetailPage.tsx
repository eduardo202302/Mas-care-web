import { useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  CalendarCheck,
  FileText,
  Mail,
  Phone,
  PhoneCall,
  Pill,
  ClipboardList,
  ListChecks,
  Plus,
  Printer,
  Stethoscope,
  StickyNote,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react'
import {
  CustomValuesView,
  customPropertyGroups,
} from '@/components/CustomFields'
import { cn } from '@/lib/cn'
import { useCustomProperties } from '@/lib/custom-properties'
import {
  PropertiesDialog,
  type PropertyGroup,
} from '@/components/PropertiesDialog'
import {
  RecordActionsMenu,
  type RecordAction,
} from '@/components/RecordActionsMenu'
import { StatusChip } from '@/components/StatusChip'
import { Button } from '@/components/ui/Button'
import { TreatmentPrintView } from './TreatmentPrintView'
import { FormActions } from '@/components/ui/FormActions'
import { ModalSection } from '@/components/ui/ModalSection'
import { Dialog } from '@/components/ui/Dialog'
import { PurgeDialog } from '@/components/ui/PurgeDialog'
import { StatusToggle } from '@/components/ui/StatusToggle'
import { TextField } from '@/components/ui/TextField'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { api, ApiError } from '@/lib/http'
import { useCan } from '@/lib/permissions'
import { readOrigin } from '@/lib/navigation-origin'
import type { components } from '@/lib/api-types'
import {
  coverageReachesEndDate,
  createdBy,
  createdText,
  derivedStatusLabel,
  formatDate,
  formatQuantity,
  frequencyColumns,
  medicationFullName,
  medicationName,
  noticeOn,
  remainingText,
  treatmentStatusLabel,
  type DoseScheduleFrequency,
  type Medication,
  type Treatment,
  updateTreatmentFromForm,
} from '@/lib/treatments'
import { taskDueLabel, taskTypeLabel, type TaskList } from '@/lib/operations'
import type { TreatmentSaveValues } from '@/schemas/treatment'
import {
  PauseDialog,
  useSetAutomationPaused,
} from '@/features/messaging/PauseAutomation'
import { NewCycleDialog } from '@/features/board/NewCycleDialog'
import { LabelPrintDialog } from '@/features/settings/LabelPrintDialog'
import { TreatmentPatientCard } from './PatientPicker'
import { TreatmentForm } from './TreatmentForm'
import {
  invalidateTreatmentQueries,
  setTreatmentActive,
  useTreatmentPurge,
} from './treatmentMutations'
import {
  StatusDraftProvider,
  useStatusDraft,
} from '@/components/ui/StatusDraft'
import {
  TreatmentActionDialog,
  type TreatmentActionType,
} from './TreatmentActionDialog'
import { DoseScheduleCard } from './DoseTracking'
import { InventoryPanel } from './InventoryPanel'
import { ActivityHistory } from '@/components/ActivityHistory'
import { PatientDoctorsPanel } from '@/features/patients/PatientDoctorsPanel'
import { TreatmentConsentBadge } from '@/features/patients/consentStatus'

type ActivityKind = 'note' | 'call' | 'email' | 'meeting'
type DoctorPickerList = {
  data: {
    id: string
    firstName: string
    lastName: string
    licenseNumber?: string | null
  }[]
}

const kindTitle: Record<ActivityKind, string> = {
  note: 'Añadir Nota',
  call: 'Registrar Llamada',
  email: 'Registrar Correo',
  meeting: 'Registrar Reunión',
}

function Panel({
  icon: Icon,
  title,
  children,
  action,
}: {
  icon: LucideIcon
  title: string
  children: ReactNode
  action?: ReactNode
}) {
  return (
    <ModalSection
      icon={<Icon className="size-4" />}
      title={title}
      action={action}
    >
      {children}
    </ModalSection>
  )
}

/** Treatment record: properties on the left, history/cycles in the middle, associations on the right. */
export default function TreatmentDetailPage() {
  const { patientId = '', id = '' } = useParams()
  const location = useLocation()
  // Página desde la que se abrió el tratamiento (lista, ficha del paciente…).
  const origin = readOrigin(location.state)
  const backTo = origin?.to ?? `/pacientes/${patientId}`
  // El estado se reenvía a los enlaces internos para que "atrás" siga
  // apuntando a la página de origen original.
  const originState = origin ? { from: origin } : undefined
  const queryClient = useQueryClient()
  const canWrite = useCan('treatments:write')
  const [replenishOpen, setReplenishOpen] = useState(false)
  const canManage = useCan('treatments:manage')
  const navigate = useNavigate()
  const [purging, setPurging] = useState(false)
  const purge = useTreatmentPurge(() => navigate(backTo, { replace: true }))
  const canWriteActivity = useCan('patients:write')
  const canReadTasks = useCan('tasks:read')
  const canReadDoctors = useCan('doctors:read')
  const canReadTemplates = useCan('templates:read')
  const canReadSettings = useCan('settings:read')
  const [tab, setTab] = useState<'history' | 'doses'>('history')
  const [kind, setKind] = useState<ActivityKind | null>(null)
  const [body, setBody] = useState('')
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [propertiesOpen, setPropertiesOpen] = useState(false)
  const treatmentDefs = useCustomProperties('treatment').data?.data ?? []
  const [editing, setEditing] = useState(false)
  const [doctorAddOpen, setDoctorAddOpen] = useState(false)
  const [action, setAction] = useState<TreatmentActionType | null>(null)
  const [askingPause, setAskingPause] = useState(false)
  const [printingLabel, setPrintingLabel] = useState(false)
  const [printing, setPrinting] = useState(false)
  const automation = useSetAutomationPaused('treatments', id, [
    ['treatments', id],
    ['outbox'],
  ])

  const treatment = useQuery({
    queryKey: ['treatments', id],
    queryFn: () =>
      api<Treatment>(`/api/v1/treatments/${encodeURIComponent(id)}`),
  })
  const patient = useQuery({
    queryKey: ['patients', patientId],
    queryFn: () =>
      api<components['schemas']['Patient']>(
        `/api/v1/patients/${encodeURIComponent(patientId)}`,
      ),
  })
  const medications = useQuery({
    queryKey: ['medications', { archived: 'false', limit: 100 }],
    queryFn: () =>
      api<{ data: Medication[] }>(
        '/api/v1/medications?archived=false&limit=100',
      ),
  })
  const branches = useQuery({
    queryKey: ['branches'],
    queryFn: () =>
      api<{ data: { id: string; name: string; labelColor?: string }[] }>(
        '/api/v1/branches',
      ),
  })
  const users = useQuery({
    queryKey: ['users', { limit: 100 }],
    queryFn: () =>
      api<{ data: { id: string; name: string }[] }>('/api/v1/users?limit=100'),
  })
  const settings = useQuery({
    queryKey: ['settings'],
    queryFn: () => api<components['schemas']['Settings']>('/api/v1/settings'),
    enabled: canReadSettings,
  })
  // Médicos activos para el select de prescriptor.
  const doctorPicker = useQuery({
    queryKey: ['doctors', 'picker'],
    queryFn: () =>
      api<DoctorPickerList>('/api/v1/doctors?isActive=true&rows=100'),
    enabled: editing && canReadDoctors,
  })
  const tasks = useQuery({
    queryKey: ['tasks', 'treatment', id],
    queryFn: () =>
      api<TaskList>(
        `/api/v1/tasks?treatment_id=${encodeURIComponent(id)}&status=open&limit=20`,
      ),
    enabled: canReadTasks,
  })
  // Otros medicamentos agregados junto con este, en la misma sesión del
  // perfil de salud ("Medicamentos de esta indicación").
  const groupId = (treatment.data as Treatment | undefined)?.prescriptionGroupId
  const siblings = useQuery({
    queryKey: ['treatments', 'group', groupId],
    queryFn: () =>
      api<{ data: Treatment[] }>(
        `/api/v1/treatments?prescription_group_id=${encodeURIComponent(groupId!)}`,
      ),
    enabled: Boolean(groupId),
  })
  const siblingIds = (siblings.data?.data ?? [])
    .map((item) => item.id)
    .filter((siblingId) => siblingId !== id)
  const siblingSchedules = useQuery({
    queryKey: ['treatments', 'group-schedules', siblingIds],
    queryFn: async () => {
      const entries = await Promise.all(
        siblingIds.map(async (treatmentId) => {
          const result = await api<{
            data: (DoseScheduleFrequency & { effectiveTo: string | null })[]
          }>(
            `/api/v1/treatments/${encodeURIComponent(treatmentId)}/dose-schedules`,
          )
          return [
            treatmentId,
            result.data.find((row) => !row.effectiveTo) ?? null,
          ] as const
        }),
      )
      return new Map(entries)
    },
    enabled: siblingIds.length > 0,
  })

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: ['treatments'] })
    await queryClient.invalidateQueries({
      queryKey: ['patients', patientId, 'activities'],
    })
    await queryClient.invalidateQueries({ queryKey: ['cycles'] })
  }
  const addActivity = useMutation({
    mutationFn: () =>
      api(`/api/v1/patients/${encodeURIComponent(patientId)}/activities`, {
        method: 'POST',
        body: JSON.stringify({
          type: kind,
          body: body.trim(),
          treatmentId: id,
          metadata: {},
          ...(kind === 'email' || kind === 'meeting'
            ? { occurredOn: date }
            : {}),
        }),
      }),
    onSuccess: async () => {
      await invalidate()
      setKind(null)
      setBody('')
    },
  })
  // Inactivo = pausado; el interruptor se aplica recién al guardar.
  const statusDraft = useStatusDraft(treatment.data?.status === 'active')
  const save = useMutation({
    mutationFn: async (values: TreatmentSaveValues) => {
      await updateTreatmentFromForm(id, values)
      if (statusDraft.changed) await setTreatmentActive(id, statusDraft.value)
    },
    onSuccess: async () => {
      await Promise.all([
        invalidate(),
        statusDraft.changed
          ? invalidateTreatmentQueries(queryClient)
          : undefined,
      ])
      closeEdit()
    },
  })
  function openEdit() {
    save.reset()
    statusDraft.reset()
    setEditing(true)
  }
  function closeEdit() {
    setEditing(false)
    statusDraft.reset()
  }

  if (treatment.isLoading) return null
  if (treatment.isError || !treatment.data) {
    return (
      <div>
        <Link
          to={backTo}
          className="text-tealmax inline-flex items-center gap-2 text-sm"
        >
          <ArrowLeft className="size-4" />
          {origin ? 'Volver' : 'Volver al paciente'}
        </Link>
        <p
          role="alert"
          className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800"
        >
          No pudimos cargar esta ficha. {treatment.error?.message}
        </p>
      </div>
    )
  }

  const record = treatment.data
  const medication = medications.data?.data.find(
    (item) => item.id === record.medicationId,
  )
  const branch = branches.data?.data.find((item) => item.id === record.branchId)
  const responsible = users.data?.data.find(
    (item) => item.id === record.responsibleUserId,
  )?.name
  const responsibleName = responsible ?? ''
  const creatorName =
    users.data?.data.find((item) => item.id === createdBy(record))?.name ?? ''
  const notice = noticeOn(record, settings.data?.notice_lead_days)
  const derived = derivedStatusLabel(record.derived_status)
  const isExpired = Boolean(
    record.endDate && new Date(record.endDate) < new Date(),
  )
  const isActiveOrPaused =
    record.status === 'active' || record.status === 'paused'

  async function viewFullHistory() {
    setTab('history')
  }
  const actions: RecordAction[] = [
    ...(canWrite && record.status !== 'finished'
      ? [{ label: 'Editar', onClick: openEdit }]
      : []),
    ...(canWrite && isActiveOrPaused && record.status === 'active'
      ? [{ label: 'Pausar', onClick: () => setAction('pause') }]
      : []),
    ...(canWrite && isActiveOrPaused
      ? [
          {
            label: 'Finalizar',
            danger: true,
            onClick: () => setAction('finish'),
          },
        ]
      : []),
    ...(canWrite && record.status === 'active'
      ? [
          (record as { automationPaused?: boolean }).automationPaused
            ? {
                label: 'Reanudar avisos automáticos',
                onClick: () => automation.mutate({ paused: false }),
              }
            : {
                label: 'Pausar avisos automáticos',
                onClick: () => setAskingPause(true),
              },
        ]
      : []),
    ...(canReadTemplates &&
    (record as { prescriptionDocumentPath?: string | null })
      .prescriptionDocumentPath
      ? [{ label: 'Imprimir etiqueta', onClick: () => setPrintingLabel(true) }]
      : []),
    { label: 'Ver historial completo', onClick: () => void viewFullHistory() },
    {
      label: 'Ver todas las propiedades',
      onClick: () => setPropertiesOpen(true),
    },
    ...(canManage
      ? [
          {
            label: 'Borrar',
            danger: true,
            onClick: () => {
              purge.reset()
              setPurging(true)
            },
          },
        ]
      : []),
  ]
  const treatmentValues =
    (record as { customValues?: Record<string, unknown> }).customValues ?? {}
  const groups: PropertyGroup[] = [
    {
      name: 'Datos',
      items: [
        { label: 'Paciente', value: patient.data?.fullName },
        { label: 'Medicamento', value: medicationFullName(medication, record) },
        { label: 'Cantidad por Ciclo', value: String(record.quantityPerCycle) },
        { label: 'Inicio', value: formatDate(record.startDate) },
        { label: 'Notas', value: record.notes },
      ],
    },
    {
      name: 'Tratamiento',
      items: [
        { label: 'Estado', value: treatmentStatusLabel(record.status) },
        { label: 'Doctor', value: record.prescriberName },
        { label: 'Fecha de fin', value: formatDate(record.endDate) },
      ],
    },
    {
      name: 'Cobertura',
      items: [
        { label: 'Última dosis', value: formatDate(record.coverageEndOn) },
        { label: 'Última entrega', value: formatDate(record.lastDeliveryOn) },
      ],
    },
    {
      name: 'Asignación',
      items: [
        { label: 'Sucursal', value: branch?.name },
        { label: 'Responsable', value: responsible },
      ],
    },
    ...customPropertyGroups(treatmentDefs, treatmentValues),
  ]
  const tabButton = (value: 'history' | 'doses', label: string) => (
    <button
      className={`rounded-md px-3 py-2 text-sm font-semibold ${tab === value ? 'text-petroleo bg-white shadow-sm' : 'text-muted'}`}
      onClick={() => setTab(value)}
    >
      {label}
    </button>
  )

  const colScroll = 'app-scroll xl:max-h-full xl:min-h-0 xl:overflow-y-auto'
  const renderBody = (printMode: boolean) => (
    <div
      className={cn(
        'grid items-start gap-4 xl:grid-cols-[minmax(340px,1.25fr)_minmax(340px,1.3fr)_minmax(230px,0.8fr)]',
        !printMode && 'xl:h-full xl:grid-rows-[minmax(0,1fr)]',
      )}
    >
      <div
        className={cn(
          'grid min-w-0 content-start gap-4',
          !printMode && colScroll,
        )}
      >
        <Panel icon={Pill} title="Datos del Tratamiento">
          <dl className="grid grid-cols-2 gap-x-3 gap-y-4 text-sm">
            <div>
              <dt className="text-muted">Fecha de Inicio</dt>
              <dd className="mt-0.5 font-medium">
                {formatDate(record.startDate)}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Registrado el</dt>
              <dd className="mt-0.5 font-medium">
                <span className="font-bold text-[#0a8a35]">
                  {createdText(record.createdAt) || '—'}
                </span>
                {creatorName && ` · Por: ${creatorName}`}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Fecha Fin</dt>
              <dd className="mt-0.5 font-medium">
                {record.endDate ? (
                  <span className={isExpired ? 'text-red-600' : undefined}>
                    {formatDate(record.endDate)}
                  </span>
                ) : (
                  <span className="text-muted font-normal">Sin definir</span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Fecha de Última Dosis</dt>
              <dd className="mt-0.5 font-medium">
                {formatDate(record.coverageEndOn)}
                {record.coverageEndOn && record.days_remaining !== null && (
                  <>
                    {' '}
                    (
                    <span className="font-bold text-[#0a8a35]">
                      {remainingText(record.days_remaining)}
                    </span>
                    )
                  </>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Doctor</dt>
              <dd className="mt-0.5 font-medium">
                {record.prescriberName || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Responsable</dt>
              <dd className="mt-0.5 font-medium">{responsibleName || '—'}</dd>
            </div>
            <div>
              <dt className="text-muted">Notas</dt>
              <dd className="mt-0.5 font-medium whitespace-pre-wrap">
                {record.notes || 'Sin notas'}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Avisar para Reposición</dt>
              <dd className="mt-0.5 font-medium">
                {notice ? (
                  <>
                    {notice.date} (
                    <span className="text-expired-text font-bold">
                      {notice.suffix}
                    </span>
                    )
                  </>
                ) : (
                  '—'
                )}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Avisos Automáticos</dt>
              <dd className="mt-0.5 font-medium">
                {(record as { automationPaused?: boolean }).automationPaused
                  ? 'Pausados'
                  : 'Activos'}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Consentimiento</dt>
              <dd className="mt-0.5">
                <TreatmentConsentBadge
                  patientId={patientId}
                  treatmentId={record.id}
                />
              </dd>
            </div>
          </dl>
        </Panel>
        {siblingIds.length > 0 && (
          <Panel icon={ListChecks} title="Medicamentos de esta indicación">
            <div className="app-scroll overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-muted border-border border-b text-xs font-semibold tracking-wide uppercase">
                    <th className="py-2 pr-3">Producto</th>
                    <th className="py-2 pr-3">Cantidad</th>
                    <th className="py-2 pr-3">Unidad</th>
                    <th className="py-2 pr-3">Frecuencia</th>
                    <th className="py-2">Hora de toma</th>
                  </tr>
                </thead>
                <tbody>
                  {(siblings.data?.data ?? [])
                    .filter((item) => item.id !== id)
                    .map((item) => {
                      const itemMedication = medications.data?.data.find(
                        (candidate) => candidate.id === item.medicationId,
                      )
                      const schedule = siblingSchedules.data?.get(item.id)
                      const columns = schedule
                        ? frequencyColumns(schedule)
                        : { frequency: 'Sin horario', whenToTake: '—' }
                      return (
                        <tr
                          key={item.id}
                          className="border-border border-b last:border-0"
                        >
                          <td className="py-2 pr-3">
                            <Link
                              to={`/pacientes/${encodeURIComponent(patientId)}/tratamientos/${encodeURIComponent(item.id)}`}
                              state={originState}
                              className="text-tealmax hover:underline"
                            >
                              {medicationName(itemMedication)}
                            </Link>
                          </td>
                          <td className="py-2 pr-3">
                            {formatQuantity(item.dosePerIntake)}
                          </td>
                          <td className="py-2 pr-3">
                            {item.doseUnit ||
                              itemMedication?.doseUnit ||
                              'unidad'}
                          </td>
                          <td className="py-2 pr-3">{columns.frequency}</td>
                          <td className="py-2">{columns.whenToTake}</td>
                        </tr>
                      )
                    })}
                </tbody>
              </table>
            </div>
          </Panel>
        )}
        <InventoryPanel
          treatmentId={id}
          onReplenish={
            canWrite &&
            record.status === 'active' &&
            !coverageReachesEndDate(record.endDate, record.coverageEndOn)
              ? () => setReplenishOpen(true)
              : undefined
          }
        />
        <CustomValuesView entity="treatment" values={treatmentValues} />
      </div>

      {printMode ? (
        <section className="border-border min-w-0 rounded-xl border bg-white p-5">
          <p className="text-tealmax text-sm font-semibold">
            {medicationFullName(medication, record) || '—'}
          </p>
          <h3 className="text-petroleo mt-4 mb-2 text-sm font-bold">
            Historial
          </h3>
          <ActivityHistory
            patientId={patientId}
            treatmentId={id}
            emptyTitle="Sin actividad todavía"
            emptyDescription="Las notas, llamadas, correos, reuniones y cambios de este tratamiento aparecerán aquí."
          />
          <h3 className="text-petroleo mt-6 mb-2 text-sm font-bold">Dosis</h3>
          <DoseScheduleCard
            treatmentId={id}
            medicationLabel={medicationName(medication)}
            doseUnit={record?.doseUnit || medication?.doseUnit || ''}
            showChangeButton={false}
          />
        </section>
      ) : (
        <section
          className={cn(
            'border-border min-h-[420px] min-w-0 rounded-xl border bg-white p-5',
            !printMode && colScroll,
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-3">
              <div className="bg-modulos flex rounded-lg p-1">
                {tabButton('history', 'Historial')}
                {tabButton('doses', 'Dosis')}
              </div>
              <span
                className="text-tealmax min-w-0 truncate text-base font-semibold print:overflow-visible print:whitespace-normal"
                title={medicationFullName(medication, record) || undefined}
              >
                {medicationFullName(medication, record) || '—'}
              </span>
            </div>
            {tab === 'history' && canWriteActivity && (
              <div className="flex flex-wrap gap-2">
                <Button
                  className="bg-white hover:bg-[#c3e9cf]"
                  onClick={() => setKind('note')}
                >
                  <FileText className="size-4" />
                  Nota
                </Button>
                <Button
                  className="bg-white hover:bg-[#c3e9cf]"
                  onClick={() => setKind('call')}
                >
                  <Phone className="size-4" />
                  Llamada
                </Button>
                <Button
                  className="bg-white hover:bg-[#c3e9cf]"
                  onClick={() => setKind('email')}
                >
                  <Mail className="size-4" />
                  Correo
                </Button>
                <Button
                  className="bg-white hover:bg-[#c3e9cf]"
                  onClick={() => setKind('meeting')}
                >
                  <Users className="size-4" />
                  Reunión
                </Button>
              </div>
            )}
          </div>
          {tab === 'history' ? (
            <div className="mt-6">
              <ActivityHistory
                patientId={patientId}
                treatmentId={id}
                emptyTitle="Sin actividad todavía"
                emptyDescription="Las notas, llamadas, correos, reuniones y cambios de este tratamiento aparecerán aquí."
              />
            </div>
          ) : (
            <div className="mt-6">
              <DoseScheduleCard
                treatmentId={id}
                medicationLabel={medicationName(medication)}
                doseUnit={record?.doseUnit || medication?.doseUnit || ''}
              />
            </div>
          )}
        </section>
      )}

      <div
        className={cn(
          'grid min-w-0 content-start gap-4',
          !printMode && colScroll,
        )}
      >
        <Panel icon={UserRound} title="Paciente">
          <dl className="grid gap-2 text-sm">
            <div className="flex min-w-0 gap-1.5">
              <dt className="text-muted shrink-0">Sucursal:</dt>
              <dd className="text-ink min-w-0 truncate font-medium">
                {branch?.name ?? '—'}
              </dd>
            </div>
            <div className="flex min-w-0 gap-1.5">
              <dt className="text-muted shrink-0">Paciente:</dt>
              <dd className="min-w-0 truncate">
                <Link
                  to={`/pacientes/${patientId}`}
                  className="text-petroleo hover:text-tealmax font-semibold hover:underline"
                >
                  {patient.data?.fullName ?? 'Ver paciente'}
                </Link>
              </dd>
            </div>
            {/* Solo la condición principal: el listado completo vive en la
                    ficha del paciente. */}
            {patient.data?.primaryConditionName && (
              <div className="flex min-w-0 gap-1.5">
                <dt className="text-muted shrink-0">Condición:</dt>
                <dd className="text-ink min-w-0 truncate font-medium">
                  {patient.data.primaryConditionName}
                </dd>
              </div>
            )}
          </dl>
        </Panel>
        <Panel
          icon={Stethoscope}
          title="Médicos"
          action={
            !printMode &&
            canWriteActivity && (
              <Button
                type="button"
                variant="circle"
                aria-expanded={doctorAddOpen}
                aria-label="Agregar médico"
                onClick={() => setDoctorAddOpen(true)}
              >
                <Plus className="size-4" />
              </Button>
            )
          }
        >
          <PatientDoctorsPanel
            patientId={patientId}
            addOpen={doctorAddOpen}
            onCloseAdd={() => setDoctorAddOpen(false)}
          />
        </Panel>
        <Panel icon={ClipboardList} title="Tareas Abiertas">
          {tasks.data?.data.length ? (
            <ul className="grid gap-3">
              {tasks.data.data.map((task) => (
                <li
                  key={task.id}
                  className="border-border border-b pb-3 last:border-0 last:pb-0"
                >
                  <p className="text-ink text-sm font-semibold">{task.title}</p>
                  <p className="text-muted mt-0.5 text-xs">
                    {taskTypeLabel(task)} · {taskDueLabel(task)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted text-sm">Sin tareas abiertas.</p>
          )}
        </Panel>
      </div>
    </div>
  )

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Encabezado fijo: las columnas de abajo tienen su propio scroll. */}
      <div className="border-border mb-4 shrink-0 border-b pb-2">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
            <Link
              to={backTo}
              className="text-muted hover:text-petroleo inline-flex items-center gap-1.5 text-base font-medium"
            >
              <ArrowLeft className="size-4" />
              {origin?.label ?? patient.data?.fullName ?? 'Paciente'}
            </Link>
            {derived ? (
              <StatusChip
                status={derived}
                className="px-2 py-0.5 text-[11px]"
              />
            ) : (
              <span className="text-muted text-xs">
                {treatmentStatusLabel(record.status)}
              </span>
            )}
            {record.prescription_flag && (
              <StatusChip
                status="Receta por renovar"
                className="px-2 py-0.5 text-[11px]"
              />
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              className="w-10 bg-white px-0 hover:bg-[#c3e9cf]"
              aria-label="Imprimir ficha completa del tratamiento"
              title="Imprimir ficha completa"
              disabled={printing}
              onClick={() => setPrinting(true)}
            >
              <Printer className="size-4" />
            </Button>
            <RecordActionsMenu actions={actions} />
          </div>
        </div>
        <div className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="font-display text-petroleo truncate text-3xl font-bold tracking-tight print:overflow-visible print:whitespace-normal">
            {medicationName(medication)}
          </h1>
          <span className="text-tealmax shrink-0 text-sm font-medium">
            #{record.numericId}
          </span>
        </div>
      </div>

      <div className="animate-in app-scroll min-h-0 flex-1 overflow-y-auto xl:overflow-hidden">
        {renderBody(false)}

        {kind && (
          <Dialog
            title={kindTitle[kind]}
            description="Este registro quedará en el historial del tratamiento."
            icon={
              kind === 'note' ? (
                <StickyNote className="size-5" />
              ) : kind === 'call' ? (
                <PhoneCall className="size-5" />
              ) : kind === 'email' ? (
                <Mail className="size-5" />
              ) : (
                <CalendarCheck className="size-5" />
              )
            }
            compactHeader
            bodyClassName="pt-3"
            onClose={() => setKind(null)}
          >
            <form
              className="grid gap-5"
              onSubmit={(event) => {
                event.preventDefault()
                if (!body.trim()) return
                addActivity.mutate()
              }}
            >
              <ModalSection
                icon={
                  kind === 'note' ? (
                    <StickyNote className="size-4" />
                  ) : kind === 'call' ? (
                    <PhoneCall className="size-4" />
                  ) : kind === 'email' ? (
                    <Mail className="size-4" />
                  ) : (
                    <CalendarCheck className="size-4" />
                  )
                }
                title={kindTitle[kind]}
              >
                {(kind === 'email' || kind === 'meeting') && (
                  <TextField
                    label="Fecha"
                    type="date"
                    required
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                  />
                )}
                <TextAreaField
                  label="Resumen"
                  rows={5}
                  required
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                />
              </ModalSection>
              {addActivity.isError && (
                <p role="alert" className="text-sm text-red-700">
                  {addActivity.error.message}
                </p>
              )}
              <FormActions>
                <Button
                  type="button"
                  className="w-full sm:w-auto"
                  onClick={() => setKind(null)}
                >
                  Cancelar
                </Button>
                <Button
                  variant="primary"
                  type="submit"
                  className="w-full sm:w-auto"
                  disabled={addActivity.isPending}
                >
                  {addActivity.isPending ? 'Guardando…' : 'Guardar'}
                </Button>
              </FormActions>
            </form>
          </Dialog>
        )}
        {askingPause && (
          <PauseDialog
            subject="para este tratamiento"
            pending={automation.isPending}
            error={automation.error?.message}
            onClose={() => setAskingPause(false)}
            onConfirm={(text) =>
              automation.mutate(
                { paused: true, ...(text ? { reason: text } : {}) },
                { onSuccess: () => setAskingPause(false) },
              )
            }
          />
        )}
        {propertiesOpen && (
          <PropertiesDialog
            title="Todas las Propiedades"
            groups={groups}
            onClose={() => setPropertiesOpen(false)}
          />
        )}
        {printing && (
          <TreatmentPrintView
            title={`Ficha del Tratamiento · ${medicationName(medication)}`}
            subtitle={patient.data?.fullName}
            onDone={() => setPrinting(false)}
          >
            {renderBody(true)}
          </TreatmentPrintView>
        )}
        {printingLabel && (
          <LabelPrintDialog
            treatmentId={id}
            branchId={record.branchId}
            onClose={() => setPrintingLabel(false)}
          />
        )}
        {editing && (
          <StatusDraftProvider changed={statusDraft.changed}>
            <Dialog
              title="Editar Tratamiento"
              titleStyle={{ color: '#000', fontSize: '0.9rem' }}
              titleAside={`${medicationName(medication)} - ${record.numericId}`}
              titleAsideSeparator=""
              titleAsideClassName="text-emerald-800"
              icon={<Pill className="size-5" />}
              compactHeader
              printable
              headerClassName="py-2"
              bodyClassName="pt-0"
              onClose={closeEdit}
              size="2xl"
              headerAction={
                canManage ? (
                  <StatusToggle
                    active={statusDraft.value}
                    disabled={record.status === 'finished'}
                    pending={save.isPending}
                    onChange={statusDraft.set}
                  />
                ) : undefined
              }
            >
              <TreatmentForm
                columns
                leadingBlock={
                  <TreatmentPatientCard patientId={record.patientId} />
                }
                treatment={record}
                medications={medications.data?.data ?? []}
                branches={branches.data?.data ?? []}
                doctors={doctorPicker.data?.data ?? []}
                doctorsLoading={doctorPicker.isLoading}
                onSave={(values) =>
                  save.mutateAsync(values).then(() => undefined)
                }
                onCancel={closeEdit}
                submitting={save.isPending}
              />
            </Dialog>
          </StatusDraftProvider>
        )}
        {purging && (
          <PurgeDialog
            name={`Tratamiento de ${patient.data?.fullName ?? 'paciente'} (${medicationName(medication)})`}
            confirming={purge.isPending}
            error={
              purge.isError
                ? purge.error instanceof ApiError
                  ? purge.error.message
                  : 'No pudimos borrar el tratamiento.'
                : undefined
            }
            onConfirm={() => purge.mutate(id)}
            onClose={() => setPurging(false)}
          />
        )}
        {action && (
          <TreatmentActionDialog
            action={action}
            treatment={record}
            onClose={() => setAction(null)}
            onCompleted={invalidate}
          />
        )}
        {replenishOpen && (
          <NewCycleDialog
            initialTreatment={{
              patientId: record.patientId,
              treatmentId: record.id,
            }}
            onClose={() => setReplenishOpen(false)}
          />
        )}
      </div>
    </div>
  )
}
