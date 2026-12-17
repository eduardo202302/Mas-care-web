import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ClipboardList,
  CalendarCheck,
  Heart,
  HeartPulse,
  Mail,
  MapPin,
  MessageCircle,
  MessagesSquare,
  PackageCheck,
  PhoneCall,
  Pill,
  Printer,
  StickyNote,
  Plus,
  ShieldCheck,
  UserRound,
  Truck,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react'
import { BranchTag } from '@/components/BranchTag'
import {
  CustomValuesView,
  customPropertyGroups,
} from '@/components/CustomFields'
import { readOrigin } from '@/lib/navigation-origin'
import type { CycleTableResponse } from '@/lib/board'
import { useCustomProperties } from '@/lib/custom-properties'
import {
  PropertiesDialog,
  type PropertyGroup,
} from '@/components/PropertiesDialog'
import {
  RecordActionsMenu,
  type RecordAction,
} from '@/components/RecordActionsMenu'
import { PatientTelegramPanel } from '@/features/telegram/PatientTelegramPanel'
import { ConversationDialog } from '@/features/messaging/ConversationDialog'
import { PatientAutomationPanel } from '@/features/messaging/PauseAutomation'
import { EmptyState } from '@/components/EmptyState'
import { Dialog } from '@/components/ui/Dialog'
import { StatusToggle } from '@/components/ui/StatusToggle'
import {
  StatusDraftProvider,
  useStatusDraft,
} from '@/components/ui/StatusDraft'
import { Button } from '@/components/ui/Button'
import { PageHeader } from '@/components/ui/PageHeader'
import { FormActions } from '@/components/ui/FormActions'
import { ModalSection } from '@/components/ui/ModalSection'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { TextField } from '@/components/ui/TextField'
import { api } from '@/lib/http'
import { formatPhone } from '@/lib/phone'
import { useCan } from '@/lib/permissions'
import type { components, paths } from '@/lib/api-types'
import {
  formatDate,
  medicationName,
  treatmentPauta,
  treatmentStatusLabel,
  updateTreatmentFromForm,
  type DoseScheduleFrequency,
  type Medication,
  type Treatment,
} from '@/lib/treatments'
import {
  taskDueLabel,
  taskTypeLabel,
  type NoticeTarget,
  type Task,
  type TaskList,
} from '@/lib/operations'
import { formatAgeLabel, type PatientFormValues } from '@/schemas/patient'
import type { TreatmentSaveValues } from '@/schemas/treatment'
import { PatientForm } from './PatientForm'
import {
  TreatmentActionDialog,
  type TreatmentActionType,
} from '@/features/treatments/TreatmentActionDialog'
import { TreatmentPatientCard } from '@/features/treatments/PatientPicker'
import { usePurchaseRegistration } from '@/features/client-registration/usePurchaseRegistration'
import { TreatmentForm } from '@/features/treatments/TreatmentForm'
import {
  ActiveTreatmentsPanel,
  TreatmentList,
} from '@/features/treatments/TreatmentList'
import { usePipeline, effectiveStage } from '@/lib/pipeline'
import {
  FOLLOW_UP_LABELS,
  openFollowUpState,
} from '@/features/dashboard/follow-up-fields'
import { NewCycleDialog } from '@/features/board/NewCycleDialog'
import { NoticeDialog } from '@/features/dashboard/NoticeDialog'
import { TaskFormDialog } from '@/features/tasks/TaskFormDialog'
import { TransferDialog } from '@/features/transfers/TransferDialog'
import { PatientTransfersPanel } from '@/features/transfers/PatientTransfersPanel'
import { PatientDoctorsPanel } from './PatientDoctorsPanel'
import { PatientPrintView, type PrintSection } from './PatientPrintView'
import { PatientCaregiversPanel } from './PatientCaregiversPanel'
import { PatientConditionsPanel } from './PatientConditionsPanel'
import { PatientInfoPackPanel } from './PatientInfoPackPanel'
import { PatientContactConsents } from './PatientContactConsent'
import { PAYMENT_METHODS } from './consentChannels'
import { LastCourierDelivery } from './courier'
import { FOLLOW_UP_DELIVERY_TYPES } from '@/features/dashboard/follow-up-fields'
import {
  PatientConsentDialog,
  PatientConsentSummary,
} from './PatientConsentDialog'
import {
  ActivityKindMenu,
  PatientActivityTab,
  activityKindInfo,
  type ActivityKind,
} from './PatientActivityTab'
import { splitPatientAddress } from './patientPayload'
import { ActivityHistory } from '@/components/ActivityHistory'

type BranchList =
  paths['/api/v1/branches']['get']['responses'][200]['content']['application/json']
type TreatmentListResponse =
  paths['/api/v1/treatments']['get']['responses'][200]['content']['application/json']
type MedicationList =
  paths['/api/v1/medications']['get']['responses'][200]['content']['application/json']
type DoctorPickerList = {
  data: {
    id: string
    firstName: string
    lastName: string
    licenseNumber?: string | null
  }[]
}

const activityDialogTitle = {
  note: 'Añadir nota',
  call: 'Registrar llamada',
  email: 'Registrar correo',
  meeting: 'Registrar reunión',
} as const

function addressText(
  details: components['schemas']['Patient']['addressDetails'],
  key: string,
): string {
  const value = (details as Record<string, unknown> | null)?.[key]
  return typeof value === 'string' ? value : ''
}

function Panel({
  icon: Icon,
  title,
  children,
  action,
}: {
  icon: LucideIcon
  title: string
  children: React.ReactNode
  action?: React.ReactNode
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

export default function PatientDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const goBack = () => {
    const origin = readOrigin(location.state)
    if (origin) navigate(origin.to)
    else if (window.history.state?.idx > 0) navigate(-1)
    else navigate('/pacientes')
  }
  const queryClient = useQueryClient()
  const canUpdate = useCan('patients:write')
  const canArchive = useCan('patients:archive')
  const canAddActivity = useCan('patients:write')
  const canRecordConsent = useCan('patients:write')
  const canWriteTreatment = useCan('treatments:write')
  const canReadDoctors = useCan('doctors:read')
  const canManageTreatment = useCan('treatments:manage')
  const canReadTasks = useCan('tasks:read')
  const canWriteTasks = useCan('tasks:write')
  const canTransfer = useCan('patient:transfer')
  const canViewMessages = useCan('outbox:view')
  const [activeTab, setActiveTab] = useState<
    'history' | 'treatments' | 'infopack' | 'transfers' | 'activity'
  >('treatments')
  // Tipo de registro elegido en el desplegable de «Datos Paciente»: abre su propia pestaña.
  const [activityTab, setActivityTab] = useState<ActivityKind | null>(null)
  // Al abrir otro paciente sin salir de la página, también se parte de Tratamientos.
  useEffect(() => {
    setActiveTab('treatments')
    setActivityTab(null)
    setSelectedTreatmentId(null)
  }, [id])
  const [transferOpen, setTransferOpen] = useState(false)
  const [printing, setPrinting] = useState(false)
  const [doctorAddOpen, setDoctorAddOpen] = useState(false)
  const [caregiverAddOpen, setCaregiverAddOpen] = useState(false)
  const [conditionAddOpen, setConditionAddOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const [activityType, setActivityType] = useState<
    'note' | 'call' | 'email' | 'meeting' | null
  >(null)
  const [activityBody, setActivityBody] = useState('')
  const [activityDate, setActivityDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  )
  const [propertiesOpen, setPropertiesOpen] = useState(false)
  const [conversationOpen, setConversationOpen] = useState(false)
  const patientDefs = useCustomProperties('patient').data?.data ?? []
  const [consentOpen, setConsentOpen] = useState(false)
  const [contactConsentOpen, setContactConsentOpen] = useState(false)
  const [treatmentFormOpen, setTreatmentFormOpen] = useState(false)
  const [editingTreatment, setEditingTreatment] = useState<Treatment | null>(
    null,
  )
  const [treatmentAction, setTreatmentAction] = useState<{
    type: TreatmentActionType
    treatment: Treatment
  } | null>(null)
  const [noticeTreatment, setNoticeTreatment] = useState<Treatment | null>(null)
  const [replenishTreatment, setReplenishTreatment] =
    useState<Treatment | null>(null)
  const [selectedTreatmentId, setSelectedTreatmentId] = useState<string | null>(
    null,
  )
  const [taskOpen, setTaskOpen] = useState(false)

  const patient = useQuery({
    queryKey: ['patients', id],
    queryFn: () =>
      api<components['schemas']['Patient']>(
        `/api/v1/patients/${encodeURIComponent(id)}`,
      ),
    enabled: Boolean(id),
  })
  const branches = useQuery({
    queryKey: ['branches'],
    queryFn: () => api<BranchList>('/api/v1/branches'),
  })
  // Ciclos del paciente: sirve para saber qué tratamientos ya tienen una
  // reposición abierta y habilitar Entregar / Ajustar / Renovar solo entonces.
  const patientCycles = useQuery({
    queryKey: ['cycles', 'patient-open', id],
    queryFn: () =>
      api<CycleTableResponse>(
        `/api/v1/cycles?patient_ids=${encodeURIComponent(id)}&rows=100`,
      ),
    enabled: Boolean(id),
  })
  const openCycleTreatmentIds = new Set(
    (patientCycles.data?.data ?? [])
      .filter((cycle) => !cycle.closed_at)
      .map((cycle) => cycle.treatment_id),
  )
  const pipeline = usePipeline()
  const followUpLabels = new Map<string, string>()
  for (const cycle of patientCycles.data?.data ?? []) {
    if (cycle.closed_at || followUpLabels.has(cycle.treatment_id)) continue
    const stage = pipeline.data
      ? effectiveStage(
          pipeline.data,
          cycle.status,
          (cycle as { stage_id?: string | null }).stage_id,
        )
      : undefined
    followUpLabels.set(
      cycle.treatment_id,
      FOLLOW_UP_LABELS[openFollowUpState(cycle.status, stage?.name)],
    )
  }

  const treatments = useQuery({
    queryKey: ['treatments', { patientId: id }],
    queryFn: () =>
      api<TreatmentListResponse>(
        `/api/v1/treatments?patient_id=${encodeURIComponent(id)}&limit=15`,
      ),
    enabled: Boolean(id),
  })
  const treatmentIds = (treatments.data?.data ?? []).map(
    (treatment) => treatment.id,
  )
  // Horario de dosis activo de cada tratamiento, para mostrar la cantidad y
  // la frecuencia real (p.ej. "Cada 8 horas") en vez de los campos fijos del
  // tratamiento ("tomas/día").
  const treatmentSchedules = useQuery({
    queryKey: ['treatments', 'schedules', treatmentIds],
    queryFn: async () => {
      const entries = await Promise.all(
        treatmentIds.map(async (treatmentId) => {
          const result = await api<{
            data: (DoseScheduleFrequency & {
              dosePerIntake: string | number
              effectiveTo: string | null
            })[]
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
    enabled: treatmentIds.length > 0,
  })
  const patientTasks = useQuery({
    queryKey: ['tasks', 'patient', id],
    queryFn: () =>
      api<TaskList>(
        `/api/v1/tasks?patient_id=${encodeURIComponent(id)}&status=open,in_progress,paused,rescheduled&limit=20`,
      ),
    enabled: Boolean(id) && canReadTasks,
  })
  const medications = useQuery({
    queryKey: ['medications', { archived: 'false', rows: 100 }],
    queryFn: () =>
      api<MedicationList>('/api/v1/medications?archived=false&rows=100'),
  })
  // Un medicamento que no entra en la lista (más de 100, o archivado) se pide por su id para no mostrar «Medicamento».
  const listedMedicationIds = new Set(
    (medications.data?.data ?? []).map((medication) => medication.id),
  )
  const missingMedicationIds = medications.data
    ? [
        ...new Set(
          (treatments.data?.data ?? []).map((item) => item.medicationId),
        ),
      ].filter((medicationId) => !listedMedicationIds.has(medicationId))
    : []
  const missingMedications = useQueries({
    queries: missingMedicationIds.map((medicationId) => ({
      queryKey: ['medications', 'detail', medicationId],
      queryFn: () =>
        api<Medication>(
          `/api/v1/medications/${encodeURIComponent(medicationId)}`,
        ),
    })),
  })
  // Médicos activos para el select de prescriptor del tratamiento.
  const doctors = useQuery({
    queryKey: ['doctors', 'picker'],
    queryFn: () =>
      api<DoctorPickerList>('/api/v1/doctors?isActive=true&rows=100'),
    enabled: treatmentFormOpen && canReadDoctors,
  })
  const statusDraft = useStatusDraft(!patient.data?.archivedAt)
  const update = useMutation({
    mutationFn: (values: PatientFormValues) => {
      const { rest, addressDetails } = splitPatientAddress(values)
      const body: components['schemas']['PatientPatch'] = {
        ...rest,
        addressDetails,
        documentId: values.documentId || null,
        birthDate: values.birthDate || null,
        phone: values.phone || null,
        email: values.email || null,
        careNotes: values.careNotes || null,
        responsibleUserId: values.responsibleUserId || null,
      }
      return api<components['schemas']['Patient']>(
        `/api/v1/patients/${encodeURIComponent(id)}`,
        { method: 'PATCH', body: JSON.stringify(body) },
      )
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['patients', id] })
      await queryClient.invalidateQueries({ queryKey: ['patients'] })
    },
  })
  const addActivity = useMutation({
    mutationFn: (
      input: Omit<components['schemas']['ActivityInput'], 'type'> & {
        type: 'note' | 'call' | 'email' | 'meeting'
        occurredOn?: string
      },
    ) =>
      api<components['schemas']['Activity']>(
        `/api/v1/patients/${encodeURIComponent(id)}/activities`,
        { method: 'POST', body: JSON.stringify(input) },
      ),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['patients', id, 'activities'],
      })
      setActivityType(null)
      setActivityBody('')
    },
  })
  const archive = useMutation({
    mutationFn: () =>
      api<components['schemas']['Patient']>(
        `/api/v1/patients/${encodeURIComponent(id)}/archive`,
        { method: 'POST' },
      ),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['patients'] })
      await queryClient.invalidateQueries({ queryKey: ['patients', id] })
    },
  })
  const restore = useMutation({
    mutationFn: () =>
      api<components['schemas']['Patient']>(
        `/api/v1/patients/${encodeURIComponent(id)}/restore`,
        { method: 'POST' },
      ),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['patients'] })
      await queryClient.invalidateQueries({ queryKey: ['patients', id] })
    },
  })
  async function invalidateTreatments() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['treatments'] }),
      queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      queryClient.invalidateQueries({ queryKey: ['tasks'] }),
      queryClient.invalidateQueries({
        queryKey: ['patients', id, 'activities'],
      }),
    ])
  }
  const purchase = usePurchaseRegistration(
    patient.data ? { id, primaryBranchId: patient.data.primaryBranchId } : null,
  )
  const saveTreatment = useMutation({
    mutationFn: async ({
      values,
      treatment,
    }: {
      values: TreatmentSaveValues
      treatment?: Treatment
    }) => {
      if (treatment) return updateTreatmentFromForm(treatment.id, values)
      return purchase.register(values)
    },
    onSuccess: async () => {
      await invalidateTreatments()
      await Promise.all(
        ['eligible-treatments', 'board', 'cycles'].map((key) =>
          queryClient.invalidateQueries({ queryKey: [key] }),
        ),
      )
      closeTreatmentForm()
    },
  })
  const resumeTreatment = useMutation({
    mutationFn: (treatment: Treatment) =>
      api<Treatment>(
        `/api/v1/treatments/${encodeURIComponent(treatment.id)}/resume`,
        { method: 'POST' },
      ),
    onSuccess: invalidateTreatments,
  })
  const completeTask = useMutation({
    mutationFn: (task: Task) =>
      api<Task>(`/api/v1/tasks/${encodeURIComponent(task.id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'done' }),
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tasks'] }),
        queryClient.invalidateQueries({
          queryKey: ['patients', id, 'activities'],
        }),
      ])
    },
  })
  const prepareTask = useMutation({
    mutationFn: (task: Task) => {
      if (!task.cycleId) throw new Error('La tarea no tiene un ciclo asociado.')
      return api(
        `/api/v1/cycles/${encodeURIComponent(task.cycleId)}/mark-prepared`,
        { method: 'POST' },
      )
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tasks'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
        queryClient.invalidateQueries({ queryKey: ['treatments'] }),
      ])
    },
  })
  function closeTreatmentForm() {
    purchase.reset()
    setTreatmentFormOpen(false)
    setEditingTreatment(null)
  }
  function handleTreatmentAction(
    action: TreatmentActionType | 'resume',
    treatment: Treatment,
  ) {
    if (action === 'resume') {
      resumeTreatment.mutate(treatment)
      return
    }
    setTreatmentAction({ type: action, treatment })
  }

  if (patient.isLoading) return null
  if (patient.isError || !patient.data)
    return (
      <div>
        <Link
          to="/pacientes"
          className="text-tealmax inline-flex items-center gap-2 text-sm"
        >
          <ArrowLeft className="size-4" />
          Volver a pacientes
        </Link>
        <p
          role="alert"
          className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800"
        >
          No pudimos cargar esta ficha. {patient.error?.message}
        </p>
      </div>
    )

  const record = patient.data
  const branch = branches.data?.data.find(
    (item) => item.id === record.primaryBranchId,
  )
  const treatmentRows = treatments.data?.data ?? []
  const medicationsById = new Map<string, Medication>(
    [
      ...(medications.data?.data ?? []),
      ...missingMedications.flatMap((query) =>
        query.data ? [query.data as Medication] : [],
      ),
    ].map((medication) => [medication.id, medication]),
  )
  const activeTreatments = treatmentRows.filter(
    (treatment) => treatment.status === 'active',
  )
  const panelTreatments = [
    ...activeTreatments.filter((t) => t.id === selectedTreatmentId),
    ...activeTreatments.filter((t) => t.id !== selectedTreatmentId),
  ]
  const openTasks = patientTasks.data?.data ?? []
  const noticeTarget: NoticeTarget | null = noticeTreatment
    ? {
        treatmentId: noticeTreatment.id,
        patientId: record.id,
        patientName: record.fullName,
        medicationName: medicationName(
          medicationsById.get(noticeTreatment.medicationId),
        ),
        phone: record.phone,
        phoneHasWhatsapp: record.phoneHasWhatsapp,
        preferredChannel: record.preferredChannel,
        reminderConsent: record.reminderConsent,
        deliveryType:
          (record as { deliveryType?: NoticeTarget['deliveryType'] })
            .deliveryType ?? null,
      }
    : null
  const taskActionError =
    completeTask.error?.message ?? prepareTask.error?.message

  const recordActions: RecordAction[] = [
    ...(canUpdate && !record.archivedAt
      ? [
          {
            label: 'Editar',
            onClick: () => {
              statusDraft.reset()
              setEditing(true)
            },
          },
        ]
      : []),
    ...(canTransfer && !record.archivedAt
      ? [{ label: 'Trasladar', onClick: () => setTransferOpen(true) }]
      : []),
    ...(canViewMessages
      ? [
          {
            label: 'Ver conversación',
            onClick: () => setConversationOpen(true),
          },
        ]
      : []),
    {
      label: 'Ver todas las propiedades',
      onClick: () => setPropertiesOpen(true),
    },
  ]
  const patientValues =
    (record as { customValues?: Record<string, unknown> }).customValues ?? {}
  const propertyGroups: PropertyGroup[] = [
    {
      name: 'Datos',
      items: [
        { label: 'Nombre completo', value: record.fullName },
        { label: 'Documento', value: record.documentId },
        { label: 'Fecha de Nacimiento', value: record.birthDate?.slice(0, 10) },
        { label: 'Notas de Cuidado', value: record.careNotes },
        { label: 'Estado', value: record.archivedAt ? 'Inactivo' : 'Activo' },
      ],
    },
    {
      name: 'Contacto',
      items: [
        {
          label: 'WhatsApp',
          value: record.phone ? formatPhone(record.phone) : undefined,
        },
        { label: 'Correo', value: record.email },
        {
          label:
            addressText(record.addressDetails, 'title') ||
            ((record.additionalAddresses ?? []).length > 0
              ? 'Dirección (principal)'
              : 'Dirección'),
          value: addressText(record.addressDetails, 'address') || undefined,
        },
        ...(record.additionalAddresses ?? []).map((details, index) => ({
          label: addressText(details, 'title') || `Dirección ${index + 2}`,
          value: addressText(details, 'address') || undefined,
        })),
        {
          label: 'Consentimiento de recordatorios',
          value: record.reminderConsent
            ? 'Otorgado'
            : 'Sin consentimiento vigente',
        },
      ],
    },
    {
      name: 'Tratamiento',
      items: treatmentRows.flatMap((treatment, index) => [
        {
          label: `Tratamiento ${index + 1}`,
          value: `${medicationName(medicationsById.get(treatment.medicationId))} · ${treatment.status}`,
        },
      ]),
    },
    {
      name: 'Cobertura',
      items: treatmentRows.map((treatment, index) => ({
        label: `Última dosis (${index + 1})`,
        value: treatment.coverageEndOn?.slice(0, 10),
      })),
    },
    {
      name: 'Asignación',
      items: [{ label: 'Sucursal', value: branch?.name }],
    },
    ...customPropertyGroups(patientDefs, patientValues),
  ]

  // Todo lo que muestra esta vista (todas las pestañas y paneles), para imprimir.
  const printSections: PrintSection[] = [
    ...propertyGroups
      .filter(
        (group) => group.name !== 'Tratamiento' && group.name !== 'Cobertura',
      )
      .map((group) => ({
        title: group.name,
        items: group.items.map((item) => ({
          label: item.label,
          value: item.value == null ? '' : String(item.value),
        })),
      })),
    {
      title: 'Tratamientos',
      headers: [
        'Medicamento',
        'Estado',
        'Pauta',
        'Inicio',
        'Última dosis',
        'Última entrega',
      ],
      rows: treatmentRows.map((treatment) => {
        const medication = medicationsById.get(treatment.medicationId)
        return [
          medicationName(medication),
          treatmentStatusLabel(treatment.status),
          treatmentPauta(
            treatment,
            medication,
            treatmentSchedules.data?.get(treatment.id),
          ),
          formatDate(treatment.startDate),
          formatDate(treatment.coverageEndOn),
          formatDate(treatment.lastDeliveryOn),
        ]
      }),
    },
    {
      title: 'Tareas Abiertas',
      headers: ['Tarea', 'Tipo', 'Vencimiento'],
      rows: openTasks.map((task) => [
        task.title,
        taskTypeLabel(task),
        taskDueLabel(task),
      ]),
    },
  ]

  return (
    <div className="animate-in pd flex h-full min-h-0 flex-col">
      <div className="shrink-0">
        <PageHeader
          className="pd-header mb-2"
          leading={
            <>
              <button
                type="button"
                onClick={goBack}
                aria-label="Volver"
                title="Volver"
                className="pd-icon-button hover:text-petroleo inline-grid place-items-center"
              >
                <ArrowLeft className="size-5" />
              </button>
              <span className="pd-avatar" aria-hidden="true">
                <Users className="size-6" />
              </span>
            </>
          }
          title={`${record.numericId} - ${record.fullName}`}
          meta={record.phone ? formatPhone(record.phone) : undefined}
          size="large"
          actions={
            <div className="flex flex-wrap items-center justify-end gap-2">
              {branch ? (
                <BranchTag
                  name={branch.name}
                  labelColor={branch.labelColor}
                  solid
                  className="pd-branch-tag"
                />
              ) : (
                <span className="text-muted text-sm">
                  Sin sucursal asignada
                </span>
              )}
              <Button
                type="button"
                className="pd-icon-button"
                aria-label="Imprimir ficha completa del paciente"
                title="Imprimir ficha completa"
                disabled={printing}
                onClick={() => setPrinting(true)}
              >
                <Printer className="size-4" />
              </Button>
              <RecordActionsMenu actions={recordActions} />
            </div>
          }
        />
        {record.archivedAt && (
          <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
            Este paciente está inactivo.
          </p>
        )}
      </div>
      <div className="app-scroll min-h-0 flex-1 overflow-y-auto xl:overflow-hidden">
        <div className="pd-columns grid items-start gap-4 xl:h-full xl:grid-cols-[minmax(240px,0.75fr)_minmax(420px,1.2fr)_minmax(230px,0.75fr)] xl:grid-rows-[minmax(0,1fr)]">
          <div className="pd-column app-scroll grid content-start gap-4 xl:max-h-full xl:min-h-0 xl:overflow-y-auto">
            <Panel
              icon={UserRound}
              title="Datos Paciente"
              action={
                <ActivityKindMenu
                  kinds={
                    canReadTasks
                      ? ['note', 'email', 'call', 'task', 'meeting']
                      : ['note', 'email', 'call', 'meeting']
                  }
                  value={activityTab}
                  onSelect={(kind) => {
                    setActivityTab(kind)
                    setActiveTab('activity')
                  }}
                />
              }
            >
              <dl className="pd-fields">
                <div className="pd-field">
                  <MessageCircle />
                  <div>
                    <dt className="text-muted">WhatsApp</dt>
                    <dd className="mt-0.5">
                      {record.phone
                        ? formatPhone(record.phone)
                        : 'Sin WhatsApp'}
                    </dd>
                  </div>
                </div>
                <div className="pd-field">
                  <Mail />
                  <div>
                    <dt className="text-muted">Correo</dt>
                    <dd className="mt-0.5">{record.email || 'Sin correo'}</dd>
                  </div>
                </div>
                <div className="pd-field">
                  <CalendarDays />
                  <div>
                    <dt className="text-muted">Fecha de Nacimiento</dt>
                    <dd className="mt-0.5">
                      {record.birthDate ? (
                        <>
                          {new Date(record.birthDate).toLocaleDateString('es', {
                            timeZone: 'UTC',
                          })}
                          {formatAgeLabel(record.birthDate.slice(0, 10)) && (
                            <span className="text-muted font-normal">
                              {' · '}
                              {formatAgeLabel(record.birthDate.slice(0, 10))}
                            </span>
                          )}
                        </>
                      ) : (
                        'Sin registrar'
                      )}
                    </dd>
                  </div>
                </div>
                <div className="pd-field">
                  <MapPin />
                  <div>
                    <dt className="text-muted">Dirección</dt>
                    <dd className="mt-0.5 flex flex-wrap items-center gap-1.5">
                      {addressText(record.addressDetails, 'title') && (
                        <strong>
                          {addressText(record.addressDetails, 'title')}:
                        </strong>
                      )}
                      <span>
                        {[
                          addressText(record.addressDetails, 'address'),
                          addressText(record.addressDetails, 'city'),
                          addressText(record.addressDetails, 'region'),
                          addressText(record.addressDetails, 'sector'),
                        ]
                          .filter(Boolean)
                          .join(' · ') || 'Sin registrar'}
                      </span>
                    </dd>
                  </div>
                </div>
                <div className="pd-field">
                  <Wallet />
                  <div>
                    <dt className="text-muted">Forma de pago</dt>
                    <dd className="mt-0.5 font-semibold">
                      {PAYMENT_METHODS.find(
                        (item) =>
                          item.value ===
                          (record as { paymentMethod?: string | null })
                            .paymentMethod,
                      )?.label ?? 'Sin registrar'}
                    </dd>
                  </div>
                </div>
                <div className="pd-field">
                  <Truck />
                  <div>
                    <dt className="text-muted">Tipo de entrega</dt>
                    <dd className="mt-0.5 font-semibold">
                      {FOLLOW_UP_DELIVERY_TYPES.find(
                        (item) =>
                          item.value ===
                          (record as { deliveryType?: string | null })
                            .deliveryType,
                      )?.label ?? 'Sin registrar'}
                    </dd>
                  </div>
                </div>
                <div className="pd-field">
                  <Truck />
                  <div>
                    <dt className="text-muted">Mensajero asignado</dt>
                    <dd className="mt-0.5 font-semibold">
                      {record.courierName ?? 'Sin asignar'}
                    </dd>
                  </div>
                </div>
                <div className="pd-field">
                  <PackageCheck />
                  <div>
                    <dt className="text-muted">Último mensajero que entregó</dt>
                    <dd className="mt-0.5">
                      <LastCourierDelivery
                        delivery={record.lastCourierDelivery}
                      />
                    </dd>
                  </div>
                </div>
              </dl>
            </Panel>
            <CustomValuesView entity="patient" values={patientValues} />
            <PatientAutomationPanel
              patientId={record.id}
              paused={Boolean(
                (record as { automationPaused?: boolean }).automationPaused,
              )}
              reason={
                (record as { automationPausedReason?: string | null })
                  .automationPausedReason
              }
              canEdit={canUpdate && !record.archivedAt}
            />
            <Panel
              icon={MessagesSquare}
              title="Consentimiento Comunicación"
              action={
                canRecordConsent && (
                  <Button
                    type="button"
                    variant="circle"
                    aria-expanded={contactConsentOpen}
                    aria-label="Registrar consentimiento de comunicación"
                    onClick={() => setContactConsentOpen(true)}
                  >
                    <Plus className="size-4" />
                  </Button>
                )
              }
            >
              <PatientContactConsents
                patientId={record.id}
                preferredChannel={record.preferredChannel}
                phone={record.phone}
                email={record.email}
                canEdit={canRecordConsent && !record.archivedAt}
                addOpen={contactConsentOpen}
                onCloseAdd={() => setContactConsentOpen(false)}
              />
            </Panel>
            <PatientTelegramPanel patientId={record.id} canEdit={canUpdate} />
          </div>
          <section className="pd-main app-scroll min-h-[480px] xl:max-h-full xl:min-h-0 xl:overflow-y-auto">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="pd-tabs">
                <button
                  className={`pd-tab ${activeTab === 'history' ? 'pd-tab--active' : ''}`}
                  onClick={() => setActiveTab('history')}
                >
                  Historial
                </button>
                <button
                  className={`pd-tab ${activeTab === 'treatments' ? 'pd-tab--active' : ''}`}
                  onClick={() => setActiveTab('treatments')}
                >
                  {treatmentRows.length
                    ? `Tratamientos (${treatmentRows.length})`
                    : 'Tratamientos'}
                </button>
                <button
                  className={`pd-tab ${activeTab === 'infopack' ? 'pd-tab--active' : ''}`}
                  onClick={() => setActiveTab('infopack')}
                >
                  InfoPack
                </button>
                <button
                  className={`pd-tab ${activeTab === 'transfers' ? 'pd-tab--active' : ''}`}
                  onClick={() => setActiveTab('transfers')}
                >
                  Traspasos
                </button>
                {activityTab && (
                  <div
                    className={`pd-tab flex cursor-pointer items-center gap-1.5 ${activeTab === 'activity' ? 'pd-tab--active' : ''}`}
                    onClick={() => setActiveTab('activity')}
                  >
                    <button type="button">
                      {activityKindInfo(activityTab).plural}
                    </button>
                    <button
                      type="button"
                      aria-label={`Cerrar ${activityKindInfo(activityTab).plural}`}
                      title="Cerrar y volver a Tratamientos"
                      className="text-muted rounded p-0.5 hover:text-red-600"
                      onClick={(event) => {
                        event.stopPropagation()
                        setActivityTab(null)
                        setActiveTab('treatments')
                      }}
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {activeTab === 'activity' &&
                  activityTab &&
                  (activityTab === 'task' ? canWriteTasks : canAddActivity) && (
                    <Button
                      variant="primary"
                      className="pd-btn-primary"
                      onClick={() =>
                        activityTab === 'task'
                          ? setTaskOpen(true)
                          : setActivityType(activityTab)
                      }
                    >
                      <Plus className="size-4" />
                      Agregar {activityKindInfo(activityTab).singular}
                    </Button>
                  )}
                {activeTab === 'treatments' && canWriteTreatment && (
                  <Button
                    variant="primary"
                    className="pd-btn-primary"
                    onClick={() => {
                      setEditingTreatment(null)
                      setTreatmentFormOpen(true)
                    }}
                  >
                    <Plus className="size-4" />
                    Crear Tratamiento
                  </Button>
                )}
              </div>
            </div>
            {activeTab === 'history' ? (
              <div className="mt-2">
                <ActivityHistory
                  patientId={record.id}
                  emptyTitle="El historial está vacío"
                  emptyDescription="Las notas, llamadas y cambios de tratamiento aparecerán aquí."
                />
              </div>
            ) : activeTab === 'treatments' ? (
              <div className="mt-2">
                {treatments.isError ? (
                  <p
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
                  >
                    No pudimos cargar los tratamientos.{' '}
                    {treatments.error.message}
                  </p>
                ) : treatments.isLoading ? null : treatmentRows.length ? (
                  <TreatmentList
                    treatments={treatmentRows}
                    medications={medicationsById}
                    canWrite={canWriteTreatment}
                    canManage={canManageTreatment}
                    schedules={treatmentSchedules.data}
                    openCycleTreatmentIds={openCycleTreatmentIds}
                    followUpLabels={followUpLabels}
                    selectedId={selectedTreatmentId}
                    onSelect={setSelectedTreatmentId}
                    onEdit={(treatment) => {
                      setEditingTreatment(treatment)
                      setTreatmentFormOpen(true)
                    }}
                    onAction={handleTreatmentAction}
                    onNotice={setNoticeTreatment}
                    onReplenish={setReplenishTreatment}
                  />
                ) : (
                  <EmptyState
                    title="Sin tratamientos todavía"
                    description={
                      canWriteTreatment
                        ? 'Registra el primer tratamiento para dar seguimiento a la cobertura y la receta.'
                        : 'Cuando el paciente tenga tratamientos, aparecerán aquí.'
                    }
                  />
                )}
                {resumeTreatment.isError && (
                  <p role="alert" className="mt-3 text-sm text-red-700">
                    {resumeTreatment.error.message}
                  </p>
                )}
              </div>
            ) : activeTab === 'infopack' ? (
              <div className="mt-2">
                <PatientInfoPackPanel
                  patientId={record.id}
                  patient={record}
                  branchName={branch?.name}
                  treatments={treatmentRows}
                  medicationsById={medicationsById}
                  schedules={treatmentSchedules.data}
                />
              </div>
            ) : activeTab === 'activity' && activityTab ? (
              <div className="mt-2">
                <PatientActivityTab
                  patientId={record.id}
                  kind={activityTab}
                  canReadTasks={canReadTasks}
                />
              </div>
            ) : (
              <div className="mt-2">
                <PatientTransfersPanel patientId={record.id} />
              </div>
            )}
          </section>
          <div className="pd-column app-scroll grid content-start gap-4 xl:max-h-full xl:min-h-0 xl:overflow-y-auto">
            <Panel icon={Pill} title="Tratamientos Activos">
              {treatments.isLoading ? null : treatments.isError ? (
                <p className="text-muted text-sm">
                  No se pudieron cargar los tratamientos.
                </p>
              ) : (
                <ActiveTreatmentsPanel
                  treatments={panelTreatments}
                  medications={medicationsById}
                  schedules={treatmentSchedules.data}
                  followUpLabels={followUpLabels}
                  openCycleTreatmentIds={openCycleTreatmentIds}
                />
              )}
            </Panel>
            <Panel
              icon={HeartPulse}
              title="Condiciones de Salud"
              action={
                canUpdate && (
                  <Button
                    type="button"
                    variant="circle"
                    aria-expanded={conditionAddOpen}
                    aria-label="Agregar condición"
                    onClick={() => setConditionAddOpen(true)}
                  >
                    <Plus className="size-4" />
                  </Button>
                )
              }
            >
              <PatientConditionsPanel
                patientId={record.id}
                addOpen={conditionAddOpen}
                onCloseAdd={() => setConditionAddOpen(false)}
              />
            </Panel>
            <Panel
              icon={UserRound}
              title="Médicos"
              action={
                canUpdate && (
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
                patientId={record.id}
                addOpen={doctorAddOpen}
                onCloseAdd={() => setDoctorAddOpen(false)}
              />
            </Panel>
            <Panel
              icon={Heart}
              title="Cuidadores"
              action={
                canUpdate && (
                  <Button
                    type="button"
                    variant="circle"
                    aria-expanded={caregiverAddOpen}
                    aria-label="Agregar cuidador"
                    onClick={() => setCaregiverAddOpen(true)}
                  >
                    <Plus className="size-4" />
                  </Button>
                )
              }
            >
              <PatientCaregiversPanel
                patientId={record.id}
                patientLabel={`${record.fullName} - ${record.numericId}`}
                addOpen={caregiverAddOpen}
                onCloseAdd={() => setCaregiverAddOpen(false)}
              />
            </Panel>
            <Panel
              icon={ClipboardList}
              title="Tareas Abiertas"
              action={
                canWriteTasks && (
                  <Button
                    type="button"
                    variant="circle"
                    aria-expanded={taskOpen}
                    aria-label="Crear tarea"
                    onClick={() => setTaskOpen(true)}
                  >
                    <Plus className="size-4" />
                  </Button>
                )
              }
            >
              {taskActionError && (
                <p role="alert" className="mb-2 text-xs text-red-700">
                  {taskActionError}
                </p>
              )}
              {patientTasks.isLoading ? null : openTasks.length ? (
                <ul className="grid gap-3">
                  {openTasks.map((task) => (
                    <li
                      key={task.id}
                      className="border-border border-b pb-3 last:border-0 last:pb-0"
                    >
                      <p className="text-ink text-sm font-semibold">
                        {task.title}
                      </p>
                      <p className="text-muted mt-0.5 text-xs">
                        {taskTypeLabel(task)} · {taskDueLabel(task)}
                      </p>
                      {canWriteTasks && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {task.type === 'prepare_delivery' &&
                            task.cycleId &&
                            canWriteTreatment && (
                              <Button
                                className="h-7 px-2 text-[11px]"
                                onClick={() => prepareTask.mutate(task)}
                                disabled={
                                  prepareTask.isPending &&
                                  prepareTask.variables?.id === task.id
                                }
                              >
                                <PackageCheck className="size-3" />
                                Preparado
                              </Button>
                            )}
                          {task.status === 'in_progress' && (
                            <Button
                              className="h-7 px-2 text-[11px]"
                              onClick={() => completeTask.mutate(task)}
                              disabled={
                                completeTask.isPending &&
                                completeTask.variables?.id === task.id
                              }
                            >
                              <Check className="size-3" />
                              Completar
                            </Button>
                          )}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted text-sm">Sin tareas pendientes.</p>
              )}
            </Panel>
            <Panel
              icon={ShieldCheck}
              title="Consentimiento Tratamiento"
              action={
                canRecordConsent && (
                  <Button
                    type="button"
                    variant="circle"
                    aria-expanded={consentOpen}
                    aria-label="Registrar consentimiento de tratamiento"
                    onClick={() => setConsentOpen(true)}
                  >
                    <Plus className="size-4" />
                  </Button>
                )
              }
            >
              <PatientConsentSummary
                patientId={record.id}
                reminderConsent={record.reminderConsent}
                reminderConsentAt={record.reminderConsentAt}
              />
            </Panel>
          </div>
        </div>
      </div>
      {conversationOpen && (
        <ConversationDialog
          patientId={record.id}
          onClose={() => setConversationOpen(false)}
        />
      )}
      {printing && (
        <PatientPrintView
          patientId={record.id}
          patientName={record.fullName}
          sections={printSections}
          onDone={() => setPrinting(false)}
        />
      )}
      {propertiesOpen && (
        <PropertiesDialog
          title="Todas las propiedades"
          groups={propertyGroups}
          onClose={() => setPropertiesOpen(false)}
        />
      )}
      {editing && (
        <StatusDraftProvider changed={statusDraft.changed}>
          <Dialog
            title="Editar Paciente"
            titleAside={`${record.fullName} - ${record.numericId}`}
            icon={<UserRound className="size-5" />}
            compactHeader
            bodyClassName="pt-3"
            onClose={() => {
              statusDraft.reset()
              setEditing(false)
            }}
            size="2xl"
            headerAction={
              canArchive ? (
                <StatusToggle
                  active={statusDraft.value}
                  pending={
                    update.isPending || archive.isPending || restore.isPending
                  }
                  onChange={statusDraft.set}
                />
              ) : undefined
            }
          >
            <PatientForm
              patient={record}
              branches={branches.data?.data ?? []}
              onSave={async (values) => {
                await update.mutateAsync(values)
                if (canArchive && statusDraft.changed) {
                  const change = statusDraft.value ? restore : archive
                  try {
                    await change.mutateAsync()
                  } catch (error) {
                    // El error se muestra en el formulario.
                    change.reset()
                    throw error
                  }
                }
                statusDraft.reset()
                setEditing(false)
              }}
              onCancel={() => {
                statusDraft.reset()
                setEditing(false)
              }}
              submitting={
                update.isPending || archive.isPending || restore.isPending
              }
            />
          </Dialog>
        </StatusDraftProvider>
      )}
      {activityType && canAddActivity && (
        <Dialog
          title={activityDialogTitle[activityType]}
          description="Este registro quedará en el historial del paciente."
          icon={
            activityType === 'note' ? (
              <StickyNote className="size-5" />
            ) : activityType === 'call' ? (
              <PhoneCall className="size-5" />
            ) : activityType === 'email' ? (
              <Mail className="size-5" />
            ) : (
              <CalendarCheck className="size-5" />
            )
          }
          compactHeader
          dense
          bodyClassName="pt-3"
          onClose={() => setActivityType(null)}
        >
          <form
            className="grid gap-5"
            onSubmit={(event) => {
              event.preventDefault()
              if (!activityBody.trim()) return
              addActivity.mutate({
                type: activityType,
                body: activityBody.trim(),
                metadata: {},
                ...(activityType === 'email' || activityType === 'meeting'
                  ? { occurredOn: activityDate }
                  : {}),
              })
            }}
          >
            <ModalSection
              icon={
                activityType === 'note' ? (
                  <StickyNote className="size-4" />
                ) : activityType === 'call' ? (
                  <PhoneCall className="size-4" />
                ) : activityType === 'email' ? (
                  <Mail className="size-4" />
                ) : (
                  <CalendarCheck className="size-4" />
                )
              }
              title={activityDialogTitle[activityType]}
            >
              {(activityType === 'email' || activityType === 'meeting') && (
                <TextField
                  label="Fecha"
                  type="date"
                  required
                  value={activityDate}
                  onChange={(event) => setActivityDate(event.target.value)}
                />
              )}
              <TextAreaField
                label={
                  activityType === 'note'
                    ? 'Nota'
                    : activityType === 'call'
                      ? 'Resumen de la llamada'
                      : activityType === 'email'
                        ? 'Resumen del correo'
                        : 'Resumen de la reunión'
                }
                rows={5}
                required
                value={activityBody}
                onChange={(event) => setActivityBody(event.target.value)}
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
                onClick={() => setActivityType(null)}
              >
                Cancelar
              </Button>
              <Button
                variant="primary"
                type="submit"
                className="w-full sm:w-auto"
                disabled={addActivity.isPending}
              >
                {addActivity.isPending
                  ? 'Guardando…'
                  : activityType === 'note'
                    ? 'Añadir Nota'
                    : activityType === 'call'
                      ? 'Guardar Llamada'
                      : activityType === 'email'
                        ? 'Guardar Correo'
                        : 'Guardar Reunión'}
              </Button>
            </FormActions>
          </form>
        </Dialog>
      )}
      {consentOpen && canRecordConsent && (
        <PatientConsentDialog
          patientId={record.id}
          preferredChannel={record.preferredChannel}
          treatments={treatmentRows
            .filter((treatment) => treatment.status === 'active')
            .map((treatment) => ({
              id: treatment.id,
              label: medicationName(
                medicationsById.get(treatment.medicationId),
              ),
            }))}
          onClose={() => setConsentOpen(false)}
        />
      )}
      {treatmentFormOpen && (
        <Dialog
          title={editingTreatment ? 'Editar Tratamiento' : 'Crear Tratamiento'}
          titleStyle={{
            color: '#000',
            fontSize: '0.9rem',
          }}
          titleAside={
            editingTreatment
              ? `${
                  editingTreatment.name ||
                  medicationName(
                    medicationsById.get(editingTreatment.medicationId),
                  )
                } - ${editingTreatment.numericId}`
              : `${record.fullName} - ${record.numericId}`
          }
          titleAsideSeparator=""
          titleAsideClassName="text-emerald-800"
          icon={<Pill className="size-5" />}
          compactHeader
          printable
          headerClassName="py-2"
          bodyClassName="pt-0"
          onClose={closeTreatmentForm}
          size="2xl"
        >
          <TreatmentForm
            patientId={record.id}
            showAllDoctors
            columns
            allowPastStart={!editingTreatment}
            trailingBlock={editingTreatment ? undefined : purchase.originBlock}
            purchasedQuantity={purchase.purchasedQuantity}
            leadingBlock={
              editingTreatment ? (
                <TreatmentPatientCard patientId={editingTreatment.patientId} />
              ) : undefined
            }
            key={editingTreatment?.id ?? 'new'}
            treatment={editingTreatment ?? undefined}
            medications={medications.data?.data ?? []}
            branches={branches.data?.data ?? []}
            doctors={doctors.data?.data ?? []}
            doctorsLoading={doctors.isLoading}
            defaultBranchId={record.primaryBranchId}
            defaultResponsibleUserId={record.responsibleUserId}
            onSave={(values) =>
              saveTreatment
                .mutateAsync({
                  values,
                  treatment: editingTreatment ?? undefined,
                })
                .then(() => undefined)
            }
            onCancel={closeTreatmentForm}
            submitting={saveTreatment.isPending}
          />
        </Dialog>
      )}
      {treatmentAction && (
        <TreatmentActionDialog
          action={treatmentAction.type}
          treatment={treatmentAction.treatment}
          onClose={() => setTreatmentAction(null)}
          onCompleted={invalidateTreatments}
        />
      )}
      {noticeTarget && (
        <NoticeDialog
          target={noticeTarget}
          onClose={() => setNoticeTreatment(null)}
          onLogged={() =>
            queryClient.invalidateQueries({
              queryKey: ['patients', id, 'activities'],
            })
          }
        />
      )}
      {replenishTreatment && (
        <NewCycleDialog
          initialTreatment={{
            patientId: record.id,
            treatmentId: replenishTreatment.id,
          }}
          onClose={() => setReplenishTreatment(null)}
        />
      )}
      {transferOpen && canTransfer && (
        <TransferDialog
          patientId={record.id}
          patientName={record.fullName}
          currentBranchId={record.primaryBranchId}
          branches={branches.data?.data ?? []}
          treatments={treatmentRows}
          medications={medicationsById}
          onClose={() => setTransferOpen(false)}
        />
      )}
      {taskOpen && (
        <TaskFormDialog
          patientId={record.id}
          branchId={record.primaryBranchId}
          treatmentOptions={activeTreatments.map((treatment) => ({
            id: treatment.id,
            label: medicationName(medicationsById.get(treatment.medicationId)),
          }))}
          onClose={() => setTaskOpen(false)}
          onCreated={() =>
            queryClient.invalidateQueries({
              queryKey: ['patients', id, 'activities'],
            })
          }
        />
      )}
    </div>
  )
}
