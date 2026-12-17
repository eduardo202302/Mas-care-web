import { Select } from '@/components/ui/Select'
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MutableRefObject,
  type ReactNode,
} from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import type { FieldPath } from 'react-hook-form'
import {
  CalendarDays,
  Eye,
  FileText,
  Paperclip,
  Pill,
  Plus,
  Repeat,
  Search,
  Timer,
  X,
} from 'lucide-react'
import { CustomFields } from '@/components/CustomFields'
import {
  useCustomProperties,
  validateCustomValues,
} from '@/lib/custom-properties'
import { Button } from '@/components/ui/Button'
import { FormActions } from '@/components/ui/FormActions'
import { ModalSection } from '@/components/ui/ModalSection'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { TextField } from '@/components/ui/TextField'
import { api, ApiError } from '@/lib/http'
import { useCan, useMe, useAccessibleBranches } from '@/lib/permissions'
import { useActiveBranch } from '@/lib/active-branch'
import type { CoverageInput } from '@/lib/coverage-estimate'
import { ResponsiblePicker } from './ResponsiblePicker'
import { ResponsibleSlotContext } from './responsible-slot'
import { SectionNumberContext } from '@/components/ui/section-number'
import type { components } from '@/lib/api-types'
import {
  defaultDoseFrequencyValue,
  dosesPerDayFromFrequency,
  emptyDoseFrequencyValue,
  dosesPerDayFromSchedule,
  isDoseFrequencyValid,
  medicationOptionRows,
  medicationName,
  suggestedDeliveredQuantity,
  todayInputValue,
  type DoseScheduleFrequency,
  type FrequencyMode,
  type Medication,
  type Treatment,
} from '@/lib/treatments'
import {
  makeTreatmentSchema,
  type TreatmentFormValues,
  type TreatmentSaveValues,
} from '@/schemas/treatment'
import { todayDateOnly } from '@/lib/prescription'
import { useStatusDraftChanged } from '@/components/ui/StatusDraft'
import { DoseFrequencyRow } from './DoseFrequencyRow'
import { MedicationImage } from '@/features/medications/MedicationImage'
import { DoseScheduleCard, openFile } from './DoseTracking'
import { TreatmentPurchaseCard } from './TreatmentPurchaseCard'
import { InfoHint } from '@/components/ui/MoreBubble'
import { MedicationQuickCreateDialog } from '@/features/medications/MedicationQuickCreateDialog'
import { NewDoctorButton } from '@/features/doctors/NewDoctorButton'
import { foldText } from '@/lib/text'
import { compareValues } from '@/lib/table-sort'
import { cn } from '@/lib/cn'
import { TreatmentConsentBadge } from '@/features/patients/consentStatus'

const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

type BranchOption = Pick<components['schemas']['Branch'], 'id' | 'name'>
type DoctorOption = {
  id: string
  firstName: string
  lastName: string
  licenseNumber?: string | null
  specialties?: { specialty: { name: string } }[]
}

const doctorFullName = (doctor: DoctorOption) =>
  `${doctor.firstName} ${doctor.lastName}`.trim()

const serverFields: Record<string, FieldPath<TreatmentFormValues>> = {
  medication_id: 'medicationId',
  dose_per_intake: 'dosePerIntake',
  intakes_per_day: 'intakesPerDay',
  quantity_per_cycle: 'quantityPerCycle',
  start_date: 'startDate',
  prescriber_name: 'prescriberName',
  prescriber_id: 'prescriberId',
  prescription_expires_on: 'prescriptionExpiresOn',
  branch_id: 'branchId',
  responsible_user_id: 'responsibleUserId',
  notes: 'notes',
}

const fieldClass =
  'border-border text-ink placeholder:text-muted/70 focus:border-tealmax focus:ring-tealmax/15 h-10 w-full rounded-lg border bg-white px-3 text-sm transition outline-none focus:ring-2 aria-[invalid=true]:border-red-400'

/** Serializa de forma estable ignorando valores vacíos, para comparar cambios. */
function normalizeCustom(values: Record<string, unknown>): string {
  const entries = Object.entries(values)
    .filter(
      ([, v]) =>
        v !== undefined &&
        v !== null &&
        v !== '' &&
        !(Array.isArray(v) && v.length === 0),
    )
    .sort(([a], [b]) => a.localeCompare(b))
  return JSON.stringify(entries)
}

/** Tiempo que falta hasta el final del día `dateOnly`, en años, meses, días, horas y minutos. */
function formatTimeRemaining(
  dateOnly: string,
): { text: string; overMonth: boolean } | null {
  const [year, month, day] = dateOnly.split('-').map(Number)
  if (!year || !month || !day) return null
  const target = new Date(year, month - 1, day + 1)
  const now = new Date()
  if (target <= now) return null
  let cursor = new Date(now)
  const advance = (field: 'y' | 'm' | 'd') => {
    let count = 0
    for (;;) {
      const next = new Date(cursor)
      if (field === 'y') next.setFullYear(next.getFullYear() + 1)
      else if (field === 'm') next.setMonth(next.getMonth() + 1)
      else next.setDate(next.getDate() + 1)
      if (next > target) return count
      cursor = next
      count++
    }
  }
  const years = advance('y')
  const months = advance('m')
  const days = advance('d')
  const minutesTotal = Math.floor((target.getTime() - cursor.getTime()) / 60000)
  const hours = Math.floor(minutesTotal / 60)
  const minutes = minutesTotal % 60
  const plural = (n: number, one: string, many: string) =>
    `${n} ${n === 1 ? one : many}`
  // Solo las unidades con valor: años+meses, meses+días, días, o horas+minutos.
  const parts: string[] = []
  const add = (n: number, one: string, many: string) => {
    if (n > 0) parts.push(plural(n, one, many))
  }
  if (years > 0) {
    add(years, 'año', 'años')
    add(months, 'mes', 'meses')
  } else if (months > 0) {
    add(months, 'mes', 'meses')
    add(days, 'día', 'días')
  } else if (days > 0) {
    add(days, 'día', 'días')
  } else {
    add(hours, 'hora', 'horas')
    add(minutes, 'minuto', 'minutos')
  }
  const text =
    years === 0 && months === 0 && days === 1
      ? 'Le Queda un Dia'
      : `Le quedan ${parts.join(', ')}.`
  return { text, overMonth: years > 0 || months > 0 }
}

/** Permite que un formulario contenedor valide y envíe este formulario desde fuera. */
export type TreatmentFormControl = {
  hasContent: () => boolean
  submit: () => Promise<void>
}

export function TreatmentForm({
  treatment,
  medications: medicationsProp,
  branches,
  doctors: doctorsProp = [],
  doctorsLoading = false,
  patientId = null,
  showAllDoctors = false,
  defaultBranchId,
  defaultResponsibleUserId,
  suggestedResponsibleUserId,
  onSave,
  onCancel,
  submitting = false,
  columns = false,
  scrollColumns = false,
  hideActions = false,
  controlRef,
  allowPastStart = false,
  leadingBlock = null,
  trailingBlock = null,
  purchasedQuantity = null,
  submitLabel,
}: {
  /** Cantidad comprada que se está registrando en el alta; sirve para saber si alcanza hasta el fin del tratamiento. */
  purchasedQuantity?: number | null
  /** Usuario que creó al paciente; se sugiere como responsable si pertenece a la sucursal. */
  suggestedResponsibleUserId?: string | null
  /** Bloque que va justo encima de Notas en la primera columna. */
  trailingBlock?:
    | ReactNode
    | ((
        noticeField: ReactNode,
        unitsPerDay: number | null,
        unit: string,
        suggestedPurchase: number | null,
        renderNotice: (summary: ReactNode) => ReactNode,
        coverage: CoverageInput,
      ) => ReactNode)
  /** Texto del botón al crear (por defecto «Crear Tratamiento»). */
  submitLabel?: string
  /** Reparte los bloques en columnas de 3 (alta de tratamiento). */
  columns?: boolean
  /** Cada columna hace scroll por separado dentro de la altura disponible del contenedor. */
  scrollColumns?: boolean
  /** Oculta los botones Cancelar/Guardar: el contenedor envía el formulario con `controlRef`. */
  hideActions?: boolean
  controlRef?: MutableRefObject<TreatmentFormControl | null>
  /** Permite elegir una fecha de inicio anterior a hoy. */
  allowPastStart?: boolean
  /** Bloque que va primero en la primera columna (el selector de paciente del alta). */
  leadingBlock?: ReactNode
  treatment?: Treatment
  medications: Medication[]
  branches: BranchOption[]
  /** Médicos activos, para elegir el prescriptor con un select. */
  doctors?: DoctorOption[]
  doctorsLoading?: boolean
  /** Paciente del tratamiento que se crea; filtra el selector a sus médicos (al editar se toma del tratamiento). */
  patientId?: string | null
  /** Lista todos los médicos, con los del paciente primero y marcados con ★. */
  showAllDoctors?: boolean
  defaultBranchId?: string
  defaultResponsibleUserId?: string | null
  onSave: (values: TreatmentSaveValues) => Promise<void>
  onCancel: () => void
  submitting?: boolean
}) {
  // Medicamentos y médicos recién creados desde los botones "+": se suman a las
  // listas por si la caché del selector aún no los trae.
  const statusChanged = useStatusDraftChanged()
  const [createdMedications, setCreatedMedications] = useState<Medication[]>([])
  const [createdDoctors, setCreatedDoctors] = useState<DoctorOption[]>([])
  const [medicationFormOpen, setMedicationFormOpen] = useState(false)
  const canCreateMedication = useCan('medications:write')
  const canChangeResponsible = useCan('treatments:change-responsible')
  const { data: me } = useMe()
  const orgSettings = useQuery({
    queryKey: ['settings', 'notice-lead-days'],
    queryFn: () =>
      api<{ notice_lead_days: number }>('/api/v1/settings/notice-lead-days'),
  })
  const recommendedNoticeDays = orgSettings.data?.notice_lead_days
  const medications = useMemo(
    () => [
      ...medicationsProp,
      ...createdMedications.filter(
        (created) => !medicationsProp.some((item) => item.id === created.id),
      ),
    ],
    [medicationsProp, createdMedications],
  )
  // Solo los médicos vinculados al paciente; el guardado en el tratamiento se conserva aunque ya no lo esté.
  const linkedPatientId = treatment?.patientId ?? patientId ?? ''
  const patientDoctorLinks = useQuery({
    queryKey: ['patients', linkedPatientId, 'doctors'],
    queryFn: () =>
      api<{ data: { doctor: { id: string } }[] }>(
        `/api/v1/patients/${encodeURIComponent(linkedPatientId)}/doctors`,
      ),
    enabled: Boolean(linkedPatientId),
  })
  const linkedDoctorIds = patientDoctorLinks.data
    ? new Set(patientDoctorLinks.data.data.map((link) => link.doctor.id))
    : null
  const savedPrescriberDoctorId = treatment?.prescriberDoctorId ?? null
  const doctorsLoadingForPatient =
    doctorsLoading || (Boolean(linkedPatientId) && patientDoctorLinks.isPending)
  const doctors = useMemo(() => {
    const available =
      linkedDoctorIds && !showAllDoctors
        ? doctorsProp.filter(
            (doctor) =>
              linkedDoctorIds.has(doctor.id) ||
              doctor.id === savedPrescriberDoctorId,
          )
        : doctorsProp
    return [
      ...available,
      ...createdDoctors.filter(
        (created) => !available.some((item) => item.id === created.id),
      ),
    ]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    doctorsProp,
    createdDoctors,
    patientDoctorLinks.data,
    savedPrescriberDoctorId,
    showAllDoctors,
  ])
  const today = todayDateOnly()
  const dateSchema = useMemo(
    () =>
      makeTreatmentSchema({
        today,
        // Al editar, un inicio ya guardado (aunque sea pasado) no se rechaza.
        savedStartDate: treatment?.startDate.slice(0, 10),
        requireResponsible: !treatment || canChangeResponsible,
        allowPastStart,
      }),
    [today, treatment, canChangeResponsible, allowPastStart],
  )
  const selectedAtOpen = treatment
    ? medications.find((medication) => medication.id === treatment.medicationId)
    : undefined
  const searchRef = useRef<HTMLInputElement>(null)
  const [search, setSearch] = useState(
    selectedAtOpen ? medicationName(selectedAtOpen) : '',
  )
  const [listOpen, setListOpen] = useState(false)
  // Texto crudo del input de dosis: con `Number()` en cada tecla, "0." se
  // volvía 0 y no se podían escribir decimales.
  const [doseInput, setDoseInput] = useState('')
  const [noticeLeadDays, setNoticeLeadDays] = useState(
    treatment?.noticeLeadDays != null ? String(treatment.noticeLeadDays) : '',
  )
  const [noticeEdited, setNoticeEdited] = useState(false)
  const [showFrequencyError, setShowFrequencyError] = useState(false)
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isDirty },
  } = useForm<TreatmentFormValues>({
    resolver: zodResolver(dateSchema),
    defaultValues: treatment
      ? {
          medicationId: treatment.medicationId,
          presentation: treatment.presentation ?? undefined,
          dosePerIntake: Number(treatment.dosePerIntake),
          intakesPerDay: Number(treatment.intakesPerDay),
          quantityPerCycle: Number(treatment.quantityPerCycle),
          deliveredQuantity:
            treatment.deliveredQuantity != null
              ? Number(treatment.deliveredQuantity)
              : Number(treatment.quantityPerCycle),
          quantityToConsume:
            treatment.quantityToConsume != null
              ? Number(treatment.quantityToConsume)
              : null,
          noticeLeadDays: treatment.noticeLeadDays ?? NaN,
          startDate: treatment.startDate.slice(0, 10),
          endDate: treatment.endDate?.slice(0, 10) ?? '',
          // Si el tratamiento es antiguo y no tiene médico vinculado, el
          // prescriptor en texto libre se muestra igual en el select.
          prescriberId:
            treatment.prescriberDoctorId ?? treatment.prescriberName ?? '',
          prescriberName: treatment.prescriberName ?? '',
          prescriptionExpiresOn: treatment.prescriptionExpiresOn?.slice(0, 10),
          branchId: treatment.branchId,
          responsibleUserId: treatment.responsibleUserId ?? '',
          notes: treatment.notes ?? '',
          // No se usan al editar (ver <DoseScheduleCard>), pero el tipo los exige.
          ...defaultDoseFrequencyValue(),
        }
      : {
          medicationId: '',
          presentation: undefined,
          dosePerIntake: NaN,
          intakesPerDay: 1,
          quantityPerCycle: 0,
          deliveredQuantity: null,
          quantityToConsume: null,
          noticeLeadDays: NaN,
          startDate: todayInputValue(),
          endDate: '',
          prescriberId: '',
          prescriberName: '',
          prescriptionExpiresOn: '',
          ...defaultDoseFrequencyValue(),
          branchId: defaultBranchId ?? branches[0]?.id ?? '',
          responsibleUserId: '',
          notes: '',
        },
  })
  // Al crear, la sucursal es la del usuario que registra (si no, la del paciente o la primera a la que tiene acceso).
  const { branchId: activeBranchId } = useActiveBranch()
  const accessibleBranches = useAccessibleBranches(branches)
  const currentBranchId = watch('branchId')
  const preferredBranchId =
    [activeBranchId, defaultBranchId].find((id) =>
      accessibleBranches.some((branch) => branch.id === id),
    ) ??
    accessibleBranches[0]?.id ??
    ''
  useEffect(() => {
    if (
      treatment ||
      !preferredBranchId ||
      currentBranchId === preferredBranchId
    )
      return
    setValue('branchId', preferredBranchId)
  }, [treatment, preferredBranchId, currentBranchId, setValue])
  // Se recomienda el valor de Parámetros de Tiempo mientras no se haya editado ni haya uno guardado.
  useEffect(() => {
    if (recommendedNoticeDays == null || noticeEdited) return
    if (treatment?.noticeLeadDays != null) return
    setNoticeLeadDays(String(recommendedNoticeDays))
    setValue('noticeLeadDays', recommendedNoticeDays)
  }, [recommendedNoticeDays, noticeEdited, treatment?.noticeLeadDays, setValue])
  const prescriptionInputRef = useRef<HTMLInputElement>(null)
  const [prescriptionFile, setPrescriptionFile] = useState<File | null>(null)
  const hasSavedPrescription = Boolean(
    (treatment as { prescriptionDocumentPath?: string | null } | undefined)
      ?.prescriptionDocumentPath,
  )
  // Al editar, un inicio ya guardado en el pasado se respeta; el resto no puede
  // ser anterior a hoy.
  const savedStart = treatment?.startDate.slice(0, 10) ?? ''
  const minStartDate = savedStart && savedStart < today ? savedStart : today
  const savedExpiry = treatment?.prescriptionExpiresOn?.slice(0, 10) ?? ''
  // Una vigencia ya guardada que quedó en el pasado se respeta al editar; las
  // fechas nuevas no pueden ser anteriores a hoy.
  const minPrescriptionDate =
    savedExpiry && savedExpiry < today ? savedExpiry : today
  // La vigencia solo se pide cuando hay una receta (recién adjuntada o ya guardada).
  const showPrescriptionExpiry =
    prescriptionFile !== null || hasSavedPrescription
  const prescriptionExpiresOn = watch('prescriptionExpiresOn') ?? ''
  const prescriptionDue =
    Boolean(prescriptionExpiresOn) && prescriptionExpiresOn <= today
  const prescriptionRemaining = formatTimeRemaining(prescriptionExpiresOn)
  const medicationId = watch('medicationId')
  const selectedMedication = medications.find(
    (medication) => medication.id === medicationId,
  )
  const optionRows = medicationOptionRows(selectedMedication)
  const presentationValue = watch('presentation')
  const [showPresentationError, setShowPresentationError] = useState(false)
  // Con varias presentaciones no se preselecciona ninguna; con una sola, esa.
  const chosenOption =
    optionRows.find((row) => row.presentation === presentationValue) ??
    (optionRows.length === 1 ? optionRows[0] : undefined)
  const chosenPresentation = chosenOption?.presentation
  const chosenDoseUnit = chosenOption?.doseUnit
  const chosenUnitsPerPackage = chosenOption?.unitsPerPackage
  useEffect(() => {
    if (!selectedMedication) return
    setValue('presentation', chosenPresentation)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [medicationId, chosenPresentation])
  // "Unidades por Envase" refleja la presentación elegida.
  useEffect(() => {
    if (!selectedMedication) return
    setValue('quantityPerCycle', chosenUnitsPerPackage ?? 0, {
      shouldValidate: true,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [medicationId, chosenUnitsPerPackage])
  const filteredMedications = useMemo(() => {
    const term = foldText(search.trim())
    const sorted = [...medications].sort((a, b) =>
      compareValues(medicationName(a), medicationName(b)),
    )
    if (!term) return sorted.slice(0, 8)
    return sorted
      .filter((medication) =>
        [
          medication.brandName,
          medication.genericName,
          medication.activeIngredient,
          medication.presentation,
        ].some((value) => foldText(value).includes(term)),
      )
      .slice(0, 8)
  }, [medications, search])

  const quantityPerCycle = Number(watch('quantityPerCycle'))
  const hasDelivery = treatment?.deliveredQuantity != null
  // Al crear es la cantidad que se planea entregar (queda en la reposición);
  // al editar solo existe una vez que el tratamiento recibió una entrega.
  const showQuantity = !treatment || hasDelivery
  const dosePerIntake = Number(watch('dosePerIntake'))
  const intakesPerDay = Number(watch('intakesPerDay'))
  const startDate = watch('startDate')

  function chooseMedication(medication: Medication) {
    const rows = medicationOptionRows(medication)
    setValue(
      'presentation',
      rows.length === 1 ? rows[0]?.presentation : undefined,
    )
    setShowPresentationError(false)
    setValue('medicationId', medication.id, {
      shouldValidate: true,
      shouldDirty: true,
    })
    setSearch(medicationName(medication))
    setListOpen(false)
  }

  function clearMedication() {
    setValue('medicationId', '', { shouldValidate: false, shouldDirty: true })
    setSearch('')
    setListOpen(true)
    searchRef.current?.focus()
  }

  const [customValues, setCustomValues] = useState<Record<string, unknown>>(
    (treatment as { customValues?: Record<string, unknown> } | undefined)
      ?.customValues ?? {},
  )
  const prescriberId = watch('prescriberId') ?? ''
  // Médico guardado en la última carga: distingue un doctor dado de baja de un
  // prescriptor antiguo escrito a mano.
  const savedDoctorId = treatment?.prescriberDoctorId ?? ''
  const savedPrescriberName = treatment?.prescriberName ?? ''
  const selectedIsDoctor = doctors.some((doctor) => doctor.id === prescriberId)
  const sortedDoctors = useMemo(
    () =>
      [...doctors].sort((a, b) => {
        if (showAllDoctors && linkedDoctorIds) {
          const diff =
            Number(linkedDoctorIds.has(b.id)) -
            Number(linkedDoctorIds.has(a.id))
          if (diff) return diff
        }
        return doctorFullName(a).localeCompare(doctorFullName(b), 'es', {
          sensitivity: 'base',
        })
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [doctors, showAllDoctors, patientDoctorLinks.data],
  )
  // Un médico guardado que ya no está activo se mantiene como opción para no
  // borrarlo al editar otro campo.
  const prescriberNotInList =
    Boolean(savedDoctorId) &&
    prescriberId === savedDoctorId &&
    !selectedIsDoctor
  // Tratamientos antiguos con prescriptor en texto y sin médico vinculado.
  const legacyPrescriberName =
    !selectedIsDoctor && prescriberId !== savedDoctorId ? prescriberId : ''
  // Alta: con un solo médico vinculado se sugiere ya elegido; con varios se abre la lista.
  const [prescriberOpenSignal, setPrescriberOpenSignal] = useState(0)
  const prescriberSuggested = useRef(false)
  const linkedAvailableIds = doctors
    .filter((doctor) => linkedDoctorIds?.has(doctor.id))
    .map((doctor) => doctor.id)
  const linkedAvailableKey = linkedAvailableIds.join(',')
  useEffect(() => {
    if (
      treatment ||
      prescriberSuggested.current ||
      doctorsLoadingForPatient ||
      !linkedDoctorIds ||
      prescriberId ||
      linkedAvailableIds.length === 0
    )
      return
    prescriberSuggested.current = true
    if (linkedAvailableIds.length === 1)
      setValue('prescriberId', linkedAvailableIds[0]!, { shouldValidate: true })
    else setPrescriberOpenSignal((current) => current + 1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [treatment, doctorsLoadingForPatient, linkedAvailableKey, prescriberId])
  const [printLabel, setPrintLabel] = useState(true)
  const canPrintLabel = showPrescriptionExpiry && !prescriptionDue
  const willPrintLabel = printLabel && canPrintLabel

  const [initialCustomValues] = useState(customValues)
  const [customErrors, setCustomErrors] = useState<Record<string, string>>({})
  const customDefs = useCustomProperties('treatment').data?.data ?? []

  // Horario de la primera toma: solo se pide al crear (treatment === undefined).
  // Al editar, cambiar un horario ya activo tiene su propio flujo con
  // autorización médica, ver <DoseScheduleCard> más abajo.
  const [frequencyMode, setFrequencyMode] = useState<FrequencyMode>(
    emptyDoseFrequencyValue().frequencyMode,
  )
  const [hoursPreset, setHoursPreset] = useState(
    emptyDoseFrequencyValue().hoursPreset,
  )
  const [customHours, setCustomHours] = useState('')
  const [daysPreset, setDaysPreset] = useState(
    emptyDoseFrequencyValue().daysPreset,
  )
  const [customDays, setCustomDays] = useState('')
  const [startTime, setStartTime] = useState(
    emptyDoseFrequencyValue().startTime,
  )
  const [weekdays, setWeekdays] = useState<number[]>([])
  const [monthdays, setMonthdays] = useState<number[]>([])
  const [weekdayTimes, setWeekdayTimes] = useState<string[]>(
    emptyDoseFrequencyValue().weekdayTimes,
  )
  const frequencyValue = {
    frequencyMode,
    hoursPreset,
    customHours,
    daysPreset,
    customDays,
    startTime,
    weekdays,
    monthdays,
    weekdayTimes,
  }
  const isFrequencyValid = treatment || isDoseFrequencyValid(frequencyValue)

  // Al editar, el horario real vive en el DoseSchedule activo ("Programación
  // de Dosis"), no en `treatment.intakesPerDay` (legado, fijo desde el alta).
  const activeSchedule = useQuery({
    queryKey: ['treatments', treatment?.id, 'dose-schedules'],
    queryFn: () =>
      api<{
        data: (DoseScheduleFrequency & {
          dosePerIntake: string
          effectiveTo: string | null
        })[]
      }>(
        `/api/v1/treatments/${encodeURIComponent(treatment!.id)}/dose-schedules`,
      ),
    enabled: Boolean(treatment),
  })
  const activeDoseSchedule = activeSchedule.data?.data.find(
    (row) => !row.effectiveTo,
  )

  const endDate = watch('endDate') ?? ''
  const suggestion = suggestedDeliveredQuantity({
    startDate: startDate ?? '',
    endDate,
    dosePerIntake: activeDoseSchedule
      ? Number(activeDoseSchedule.dosePerIntake)
      : dosePerIntake,
    dosesPerDay: !treatment
      ? dosesPerDayFromFrequency(frequencyValue)
      : activeDoseSchedule
        ? dosesPerDayFromSchedule(activeDoseSchedule)
        : intakesPerDay,
  })
  const rawUnitsPerDay =
    dosePerIntake * dosesPerDayFromFrequency(frequencyValue)
  const unitsPerDay =
    Number.isFinite(rawUnitsPerDay) && rawUnitsPerDay > 0
      ? rawUnitsPerDay
      : null
  // Envases completos que hay que entregar para tener la cantidad a consumir.
  const consumeValue = Number(watch('quantityToConsume'))
  const packagesNeeded =
    consumeValue > 0 && quantityPerCycle > 0
      ? Math.ceil(consumeValue / quantityPerCycle - 1e-9)
      : null
  const deliverNeeded =
    packagesNeeded !== null ? packagesNeeded * quantityPerCycle : null
  // Con fecha fin y lo entregado alcanzando para todo el tratamiento no habrá reposición: no se piden días de aviso.
  const deliveredUnits = treatment
    ? Number(treatment.deliveredQuantity ?? 0)
    : (purchasedQuantity ?? 0)
  const noticeNotNeeded =
    Boolean(endDate) && consumeValue > 0 && deliveredUnits >= consumeValue
  const currentNoticeValue = watch('noticeLeadDays')
  useEffect(() => {
    if (noticeNotNeeded && !Number.isFinite(currentNoticeValue))
      setValue('noticeLeadDays', 0)
  }, [noticeNotNeeded, currentNoticeValue, setValue])
  const consumeEdited = Boolean(treatment)
  const suggestedUnits = suggestion?.units ?? null
  useEffect(() => {
    if (consumeEdited || suggestedUnits === null) return
    setValue('quantityToConsume', suggestedUnits, { shouldValidate: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suggestedUnits, consumeEdited])
  const deliveredEdited = Boolean(treatment)
  useEffect(() => {
    if (deliveredEdited) return
    setValue('deliveredQuantity', deliverNeeded, { shouldValidate: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deliverNeeded, deliveredEdited])

  async function submit(values: TreatmentFormValues) {
    if (optionRows.length > 1 && !chosenPresentation) {
      setShowPresentationError(true)
      return
    }
    if (!isFrequencyValid) {
      setShowFrequencyError(true)
      return
    }
    if (
      values.prescriptionExpiresOn &&
      values.prescriptionExpiresOn < minPrescriptionDate
    ) {
      setError('prescriptionExpiresOn', {
        type: 'validate',
        message: 'No puede ser anterior a hoy.',
      })
      return
    }
    const check = validateCustomValues(customDefs, customValues)
    if (!check.ok) {
      setCustomErrors(check.errors)
      return
    }
    setCustomErrors({})
    // El select puede devolver un id de médico o un prescriptor heredado en
    // texto: se separa para que la API reciba el campo correcto.
    const chosen = values.prescriberId ?? ''
    const isDoctor =
      doctors.some((doctor) => doctor.id === chosen) ||
      (Boolean(savedDoctorId) && chosen === savedDoctorId)
    const prescriber = {
      prescriberId: isDoctor ? chosen : '',
      prescriberName: isDoctor ? '' : chosen,
    }
    try {
      await onSave({
        ...values,
        ...prescriber,
        noticeLeadDays: noticeNotNeeded ? null : values.noticeLeadDays,
        deliveredQuantity: showQuantity ? values.deliveredQuantity : null,
        // La dosis y las tomas ya no se editan aquí: se conservan las del
        // tratamiento (o 1/1 en un alta) para que la API siga calculando igual.
        dosePerIntake: dosePerIntake || 1,
        intakesPerDay: intakesPerDay || 1,
        ...(treatment ? {} : frequencyValue),
        customValues: check.values,
        prescriptionFile,
        printLabel: willPrintLabel,
      })
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.status === 400 &&
        error.fields &&
        typeof error.fields === 'object'
      ) {
        let mapped = false
        for (const [key, message] of Object.entries(error.fields)) {
          const field = serverFields[key]
          if (field && typeof message === 'string') {
            setError(field, { type: 'server', message })
            mapped = true
          }
        }
        if (!mapped)
          setError('root.server' as FieldPath<TreatmentFormValues>, {
            type: 'server',
            message: error.message,
          })
      } else {
        setError('root.server' as FieldPath<TreatmentFormValues>, {
          type: 'server',
          message:
            error instanceof Error
              ? error.message
              : 'No pudimos guardar el tratamiento.',
        })
      }
    }
  }

  // Edición sin cambios: campos, propiedades personalizadas y receta adjunta.
  const unchanged =
    Boolean(treatment) &&
    !isDirty &&
    !statusChanged &&
    !willPrintLabel &&
    prescriptionFile === null &&
    normalizeCustom(customValues) === normalizeCustom(initialCustomValues)

  const printLabelControl = (
    <>
      <input
        type="checkbox"
        checked={printLabel}
        onChange={(event) => setPrintLabel(event.target.checked)}
        className="accent-tealmax size-4"
      />
      Imprimir etiqueta
      <InfoHint text="Al guardar se imprime la etiqueta del módulo de etiquetas; si hay varias, se pregunta cuál." />
    </>
  )

  const medicationBlock = (
    <div
      className={
        columns ? undefined : 'sticky top-0 z-10 -mb-5 bg-[#EAF7F0] pt-3 pb-5'
      }
    >
      <ModalSection
        icon={<Pill className="size-4" />}
        title="Medicamento"
        defaultCollapsed={false}
        headerEnd={
          treatment ? (
            <TreatmentConsentBadge
              patientId={linkedPatientId}
              treatmentId={treatment.id}
            />
          ) : undefined
        }
        action={
          canCreateMedication && (
            <Button
              type="button"
              variant="circle"
              aria-label="Crear medicamento"
              title="Crear medicamento"
              onClick={() => setMedicationFormOpen(true)}
            >
              <Plus className="size-4" />
            </Button>
          )
        }
      >
        <div className="flex min-w-0 flex-col gap-3 sm:col-span-2">
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-1.5">
            <div className="flex h-5 items-center gap-1">
              <label
                htmlFor="treatment-medication"
                className="text-ink text-sm font-medium"
              >
                Medicamento <span className="text-red-700">*</span>
              </label>
            </div>
            {selectedMedication ? (
              <div className="border-border flex items-center justify-between gap-3 rounded-lg border bg-white px-3 py-2">
                <div className="min-w-0">
                  <p className="text-ink truncate text-sm font-semibold">
                    {medicationName(selectedMedication)}
                  </p>
                  <p className="text-muted truncate text-xs">
                    <span className="font-semibold">{chosenPresentation}</span>{' '}
                    · Contenido:{' '}
                    <span className="font-semibold">
                      {String(chosenUnitsPerPackage ?? '')}
                    </span>{' '}
                    · Ud.:{' '}
                    <span className="font-semibold">{chosenDoseUnit}</span>
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button
                    type="button"
                    variant="soft"
                    className="h-7 shrink-0 px-2 text-xs"
                    onClick={clearMedication}
                  >
                    <Repeat className="size-3.5" />
                    Cambiar
                  </Button>
                  <button
                    type="button"
                    aria-label="Quitar medicamento"
                    title="Quitar medicamento"
                    onClick={() => {
                      setValue('medicationId', '', {
                        shouldValidate: false,
                        shouldDirty: true,
                      })
                      setSearch('')
                    }}
                    className="text-muted rounded p-1 hover:text-red-600"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="relative">
                  <Search className="text-muted absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                  <input
                    id="treatment-medication"
                    ref={searchRef}
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value)
                      setValue('medicationId', '', { shouldDirty: true })
                      setListOpen(true)
                    }}
                    onFocus={() => setListOpen(true)}
                    onBlur={() =>
                      window.setTimeout(() => setListOpen(false), 120)
                    }
                    placeholder="Buscar por nombre o presentación…"
                    autoComplete="off"
                    role="combobox"
                    aria-expanded={listOpen}
                    aria-controls="treatment-medication-options"
                    aria-autocomplete="list"
                    aria-invalid={Boolean(errors.medicationId)}
                    className={`${fieldClass} pr-9 pl-9`}
                  />
                  {search && (
                    <button
                      type="button"
                      aria-label="Limpiar búsqueda"
                      onClick={() => {
                        setSearch('')
                        searchRef.current?.focus()
                      }}
                      className="text-muted hover:text-ink absolute top-1/2 right-2 -translate-y-1/2 rounded p-1"
                    >
                      <X className="size-4" />
                    </button>
                  )}
                </div>
                {listOpen && (
                  <div
                    id="treatment-medication-options"
                    role="listbox"
                    aria-label="Medicamentos"
                    className="app-scroll border-border mt-1 max-h-56 overflow-y-auto rounded-lg border bg-white p-1 shadow-lg"
                  >
                    {filteredMedications.length ? (
                      filteredMedications.map((medication) => (
                        <button
                          key={medication.id}
                          type="button"
                          role="option"
                          aria-selected={false}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => chooseMedication(medication)}
                          className="hover:bg-surface flex w-full flex-col items-start gap-0.5 rounded-md px-3 py-2 text-left"
                        >
                          <span className="text-ink text-sm font-medium">
                            {medicationName(medication)}
                          </span>
                          <span className="text-muted text-xs">
                            {medication.presentation}
                          </span>
                        </button>
                      ))
                    ) : (
                      <p className="text-muted px-3 py-2 text-sm">
                        No encontramos medicamentos con esa búsqueda.
                      </p>
                    )}
                  </div>
                )}
              </>
            )}
            {selectedMedication && optionRows.length > 1 && (
              <label className="text-ink mt-1 grid gap-1.5 text-sm font-medium">
                Presentación
                <Select
                  value={chosenPresentation ?? ''}
                  onChange={(event) =>
                    setValue('presentation', event.target.value || undefined, {
                      shouldDirty: true,
                    })
                  }
                  aria-invalid={showPresentationError && !chosenPresentation}
                  className={fieldClass}
                >
                  <option value="">Selecciona</option>
                  {optionRows.map((row) => (
                    <option key={row.presentation} value={row.presentation}>
                      {row.presentation} · {row.unitsPerPackage} {row.doseUnit}
                    </option>
                  ))}
                </Select>
                {showPresentationError && !chosenPresentation && (
                  <p className="text-xs font-normal text-red-700">
                    Campo requerido.
                  </p>
                )}
              </label>
            )}
            {errors.medicationId && (
              <p className="text-xs text-red-700">
                {errors.medicationId.message}
              </p>
            )}
            {!medications.length && (
              <p className="text-muted text-xs">
                Primero registra un medicamento en el catálogo.
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-start gap-4">
            <div className="grid gap-1.5">
              <span className="text-ink text-sm font-medium">
                Adjuntar Receta
              </span>
              <input
                ref={prescriptionInputRef}
                type="file"
                accept="image/*,application/pdf"
                className="sr-only"
                aria-label="Adjuntar Receta"
                onChange={(event) =>
                  setPrescriptionFile(event.target.files?.[0] ?? null)
                }
              />
              {prescriptionFile ? (
                <div className="border-border flex h-10 max-w-44 items-center gap-1 rounded-lg border bg-white pr-1 pl-3 text-sm">
                  <Paperclip className="text-tealmax size-4 shrink-0" />
                  <span
                    className="text-ink min-w-0 flex-1 truncate"
                    title={prescriptionFile.name}
                  >
                    {prescriptionFile.name}
                  </span>
                  <button
                    type="button"
                    aria-label="Ver receta adjunta"
                    title="Ver receta"
                    className="text-muted hover:text-tealmax rounded p-1"
                    onClick={() => {
                      const url = URL.createObjectURL(prescriptionFile)
                      window.open(url, '_blank', 'noopener')
                      window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
                    }}
                  >
                    <Eye className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Quitar receta"
                    className="text-muted rounded p-1 hover:text-red-700"
                    onClick={() => {
                      setPrescriptionFile(null)
                      if (prescriptionInputRef.current)
                        prescriptionInputRef.current.value = ''
                      // Sin receta no hay vigencia que pedir: se descarta la que se
                      // puso con ella (una ya guardada en el tratamiento se conserva).
                      if (!hasSavedPrescription && !savedExpiry) {
                        setValue('prescriptionExpiresOn', '', {
                          shouldValidate: false,
                        })
                        clearErrors('prescriptionExpiresOn')
                      }
                    }}
                  >
                    <X className="size-4" />
                  </button>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="soft"
                  className="h-7 w-fit px-2 text-xs"
                  onClick={() => prescriptionInputRef.current?.click()}
                >
                  <Paperclip className="size-3.5" />
                  {hasSavedPrescription ? 'Reemplazar' : 'Adjuntar'}
                </Button>
              )}
              {hasSavedPrescription && !prescriptionFile && treatment && (
                <button
                  type="button"
                  className="text-tealmax w-fit text-xs hover:underline"
                  onClick={() =>
                    openFile(
                      `${API_URL}/api/v1/treatments/${encodeURIComponent(treatment.id)}/prescription-document`,
                    ).catch((error: unknown) =>
                      setError(
                        'root.server' as FieldPath<TreatmentFormValues>,
                        {
                          type: 'server',
                          message:
                            error instanceof Error
                              ? error.message
                              : 'No se pudo abrir la receta',
                        },
                      ),
                    )
                  }
                >
                  Ver Receta
                </button>
              )}
            </div>
            {showPrescriptionExpiry && (
              <div className="grid gap-1.5">
                <label
                  htmlFor="treatment-prescription-expires"
                  className={`text-sm font-medium ${prescriptionDue ? 'text-red-700' : 'text-ink'}`}
                >
                  Vigencia Receta
                </label>
                <div className="flex items-center gap-3">
                  <input
                    id="treatment-prescription-expires"
                    type="date"
                    min={minPrescriptionDate}
                    {...register('prescriptionExpiresOn')}
                    aria-invalid={Boolean(errors.prescriptionExpiresOn)}
                    className={`${fieldClass} w-40 ${
                      prescriptionDue
                        ? 'border-red-500 bg-red-50 text-red-700 focus:border-red-500 focus:ring-red-200'
                        : ''
                    }`}
                  />
                  {canPrintLabel && (
                    <label className="text-ink flex h-10 w-fit items-center gap-2 text-sm font-medium whitespace-nowrap">
                      {printLabelControl}
                    </label>
                  )}
                </div>
                {errors.prescriptionExpiresOn?.message && (
                  <p className="max-w-40 text-xs text-red-700">
                    {errors.prescriptionExpiresOn.message}
                  </p>
                )}
                {prescriptionDue && !errors.prescriptionExpiresOn && (
                  <p className="max-w-40 text-xs text-red-700">
                    La receta ya llegó a su fecha de vigencia.
                  </p>
                )}
                {prescriptionRemaining && !prescriptionDue && (
                  <p
                    className={cn(
                      'max-w-56 text-xs font-semibold',
                      prescriptionRemaining.overMonth
                        ? 'text-emerald-700'
                        : 'text-red-700',
                    )}
                  >
                    {prescriptionRemaining.text}
                  </p>
                )}
              </div>
            )}
            {canPrintLabel && !showPrescriptionExpiry && (
              <label className="text-ink mt-[1.625rem] flex h-10 w-fit items-center gap-2 text-sm font-medium">
                {printLabelControl}
              </label>
            )}
          </div>
        </div>
      </ModalSection>
    </div>
  )

  const validityBlock = (
    <ModalSection
      icon={<CalendarDays className="size-4" />}
      title="Vigencia"
      defaultCollapsed={false}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TextField
          label="Fecha de inicio"
          type="date"
          required
          min={allowPastStart ? undefined : minStartDate}
          {...register('startDate')}
          error={errors.startDate?.message}
        />
        <TextField
          label="Fecha de fin"
          type="date"
          min={startDate || today}
          {...register('endDate')}
          error={errors.endDate?.message}
        />
        <div className="grid gap-1.5">
          <div className="flex items-center gap-1">
            <label
              htmlFor="treatment-prescriber"
              className="text-ink text-sm font-medium"
            >
              Médico
            </label>
            <NewDoctorButton
              onCreated={(created) => {
                setCreatedDoctors((current) => [...current, created])
                setValue('prescriberId', created.id, {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }}
            />
          </div>
          <Select
            id="treatment-prescriber"
            {...register('prescriberId')}
            // Select controlado por valor: si los médicos (`doctors`) todavía
            // estaban cargando cuando este <Select> se montó, la opción del
            // médico guardado no existía aún y el navegador no podía
            // seleccionarla. Fijar `value` fuerza a React a re-sincronizar
            // la selección en cuanto la opción correcta aparece.
            value={prescriberId}
            openSignal={prescriberOpenSignal}
            aria-invalid={Boolean(errors.prescriberId)}
            aria-describedby={
              errors.prescriberId ? 'treatment-prescriber-error' : undefined
            }
            className={`${fieldClass} appearance-none`}
          >
            <option value="">
              {doctorsLoadingForPatient
                ? 'Cargando médicos…'
                : doctors.length
                  ? 'Sin médico'
                  : linkedPatientId
                    ? 'Sin médico (el paciente no tiene médicos)'
                    : 'Sin médico (no hay médicos activos)'}
            </option>
            {/* Un médico guardado que ya no está activo no debe perderse. */}
            {prescriberNotInList && prescriberId && (
              <option value={prescriberId}>
                {savedPrescriberName || 'Médico no listado'}
              </option>
            )}
            {/* Prescriptor antiguo en texto libre, sin médico vinculado. */}
            {legacyPrescriberName && (
              <option value={legacyPrescriberName}>
                {legacyPrescriberName}
              </option>
            )}
            {sortedDoctors.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {showAllDoctors && linkedDoctorIds?.has(doctor.id) ? '★ ' : ''}
                {doctorFullName(doctor)}
                {doctor.specialties?.length
                  ? ` · ${doctor.specialties[0]?.specialty.name}`
                  : ''}
              </option>
            ))}
          </Select>
          {errors.prescriberId?.message && (
            <p id="treatment-prescriber-error" className="text-xs text-red-700">
              {errors.prescriberId.message}
            </p>
          )}
        </div>
        <div className="grid gap-1.5">
          <label
            htmlFor="treatment-branch"
            className="text-ink text-sm font-medium"
          >
            Sucursal <span className="text-red-700">*</span>
          </label>
          {/* La sucursal es la del paciente y no se edita. */}
          <input type="hidden" {...register('branchId')} />
          <p
            id="treatment-branch"
            className="h-10 w-full rounded-lg border border-[#8ad6ae] bg-[#cdeedd] px-3 text-sm leading-10 text-[#0d6b4a]"
          >
            {branches.find((branch) => branch.id === watch('branchId'))?.name ??
              'Sin sucursal asignada'}
          </p>
          {errors.branchId?.message && (
            <p className="text-xs text-red-700">{errors.branchId.message}</p>
          )}
        </div>
      </div>
    </ModalSection>
  )

  const doseBlock = treatment ? (
    <DoseScheduleCard
      treatmentId={treatment.id}
      medicationLabel={
        selectedMedication ? medicationName(selectedMedication) : ''
      }
      doseUnit={chosenDoseUnit ?? ''}
    />
  ) : (
    <ModalSection
      icon={<Timer className="size-4" />}
      title="Dosis del Tratamiento"
      defaultCollapsed={false}
    >
      <DoseFrequencyRow
        quantity={doseInput}
        onQuantityChange={(value) => {
          setDoseInput(value)
          setValue('dosePerIntake', value === '' ? NaN : Number(value), {
            shouldValidate: true,
          })
        }}
        unit={chosenDoseUnit || ''}
        quantityError={errors.dosePerIntake?.message}
        value={frequencyValue}
        requireTomaTime
        onChange={(next) => {
          setFrequencyMode(next.frequencyMode)
          setHoursPreset(next.hoursPreset)
          setCustomHours(next.customHours)
          setDaysPreset(next.daysPreset)
          setCustomDays(next.customDays)
          setStartTime(next.startTime)
          setWeekdays(next.weekdays)
          setMonthdays(next.monthdays)
          setWeekdayTimes(next.weekdayTimes)
        }}
      />
      {showFrequencyError && !isFrequencyValid && (
        <p role="alert" className="text-xs text-red-700">
          Campo requerido. Selecciona la frecuencia, los días (si aplica) y la
          hora de toma.
        </p>
      )}
      <p className="text-muted text-xs leading-5">
        Para cambiar este horario más adelante, edita el tratamiento.
      </p>
    </ModalSection>
  )

  const noticeInPurchase =
    columns && (Boolean(treatment) || typeof trailingBlock === 'function')
  const renderNotice = (summary: ReactNode = null) =>
    noticeNotNeeded ? null : (
      <div
        className={cn(
          'border-border w-full rounded-lg border bg-[#c8efd8] p-3',
          !summary && 'max-w-64',
        )}
      >
        <div className="text-muted flex items-center gap-2 text-xs font-semibold tracking-wide uppercase">
          <label
            htmlFor="treatment-notice-lead-days"
            className="after:ml-0.5 after:text-red-600 after:content-['*']"
          >
            Días de Aviso de Reposición
          </label>
          <InfoHint text="Cuántos días antes de que se acabe la cobertura se le avisa al paciente que debe reponer." />
        </div>
        <div className="mt-1 flex items-center gap-2">
          <input
            id="treatment-notice-lead-days"
            type="number"
            min={0}
            max={365}
            step={1}
            inputMode="numeric"
            required
            aria-invalid={Boolean(errors.noticeLeadDays)}
            value={noticeLeadDays}
            onChange={(event) => {
              const raw = event.target.value
              setNoticeEdited(true)
              setNoticeLeadDays(raw)
              setValue('noticeLeadDays', raw === '' ? NaN : Number(raw), {
                shouldDirty: true,
                shouldValidate: true,
              })
            }}
            className="border-border text-ink focus:border-petroleo h-10 w-20 rounded-lg border bg-white px-3 text-sm outline-none aria-[invalid=true]:border-red-400"
          />
          <span className="text-ink text-sm">Días</span>
          {recommendedNoticeDays != null &&
            String(recommendedNoticeDays) !== noticeLeadDays && (
              <p className="text-muted text-xs">
                Recomendado: {recommendedNoticeDays}{' '}
                <button
                  type="button"
                  className="text-petroleo font-medium underline"
                  onClick={() => {
                    setNoticeLeadDays(String(recommendedNoticeDays))
                    setValue('noticeLeadDays', recommendedNoticeDays, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }}
                >
                  Usar
                </button>
              </p>
            )}
        </div>
        {errors.noticeLeadDays?.message && (
          <p className="mt-1 text-xs text-red-700">
            {errors.noticeLeadDays.message}
          </p>
        )}
        {summary && <div className="mt-2">{summary}</div>}
      </div>
    )
  const noticeField = renderNotice()

  const notesBlock = (
    <ModalSection
      icon={<FileText className="size-4" />}
      title="Notas"
      defaultCollapsed={false}
    >
      <TextAreaField
        label="Notas"
        rows={3}
        placeholder="Indicaciones adicionales del tratamiento…"
        {...register('notes')}
      />
    </ModalSection>
  )

  const responsiblePicker = (embedded: boolean) => (
    <ResponsiblePicker
      embedded={embedded}
      value={watch('responsibleUserId') ?? ''}
      onChange={(userId) =>
        setValue('responsibleUserId', userId, { shouldDirty: true })
      }
      branchId={watch('branchId')}
      autoSuggest={!treatment}
      readOnly={!!treatment && !canChangeResponsible}
      error={errors.responsibleUserId?.message}
      suggestedUserIds={[
        me?.user.id,
        suggestedResponsibleUserId,
        defaultResponsibleUserId,
      ]}
    />
  )

  // En columnas: paciente, medicamento y notas a la izquierda; vigencia, dosis y compra a la derecha.
  const identityBlocks = [
    leadingBlock ? (
      <ResponsibleSlotContext.Provider
        key="leading"
        value={responsiblePicker(true)}
      >
        {leadingBlock}
      </ResponsibleSlotContext.Provider>
    ) : (
      responsiblePicker(false)
    ),
    medicationBlock,
  ]
  const purchaseBlocks = treatment
    ? [
        <TreatmentPurchaseCard
          key="purchase"
          treatmentId={treatment.id}
          unit={chosenDoseUnit ?? ''}
        >
          {noticeField}
        </TreatmentPurchaseCard>,
      ]
    : trailingBlock
      ? [
          typeof trailingBlock === 'function'
            ? trailingBlock(
                noticeField,
                unitsPerDay,
                chosenDoseUnit ?? '',
                deliverNeeded,
                renderNotice,
                {
                  dosePerIntake: Number(dosePerIntake),
                  frequency: frequencyValue,
                  noticeLeadDays:
                    noticeLeadDays.trim() !== '' &&
                    Number.isFinite(Number(noticeLeadDays))
                      ? Number(noticeLeadDays)
                      : null,
                  from: new Date(),
                },
              )
            : trailingBlock,
        ]
      : []
  const scheduleBlocks = [
    validityBlock,
    doseBlock,
    ...(noticeInPurchase || noticeNotNeeded ? [] : [noticeField]),
    ...purchaseBlocks,
  ]
  const columnBlocks = [[...identityBlocks, notesBlock], scheduleBlocks]

  function showInvalid() {
    setShowFrequencyError(true)
    setShowPresentationError(true)
  }

  useEffect(() => {
    if (!controlRef) return
    controlRef.current = {
      hasContent: () => Boolean(watch('medicationId')),
      submit: () => handleSubmit(submit, showInvalid)(),
    }
    return () => {
      controlRef.current = null
    }
  })

  return (
    <form
      noValidate
      onSubmit={handleSubmit(submit, showInvalid)}
      className={cn(
        columns
          ? "grid gap-3 [&_[class*='gap-1.5']:not([class*='grid-cols-7'])]:gap-0.5 [&_[data-modal-section]>div:first-child]:py-1.5 [&_[data-modal-section]>div:last-child]:gap-2 [&_[data-modal-section]>div:last-child]:p-3"
          : 'grid gap-5',
        columns && scrollColumns && 'lg:h-full lg:grid-rows-[minmax(0,1fr)]',
      )}
    >
      {columns ? (
        <div
          className={cn(
            'grid gap-3 lg:[grid-template-columns:repeat(var(--cols),minmax(0,1fr))]',
            scrollColumns &&
              'lg:h-full lg:min-h-0 lg:grid-rows-[minmax(0,1fr)]',
          )}
          style={{ '--cols': columnBlocks.length } as CSSProperties}
        >
          {columnBlocks.map((column, index) => (
            <div
              key={index}
              className={cn(
                'grid content-start gap-3',
                scrollColumns &&
                  'app-scroll auto-rows-max lg:min-h-0 lg:overflow-y-auto lg:px-1 lg:pb-1',
              )}
            >
              {column.map((block, row) => (
                <SectionNumberContext.Provider
                  key={row}
                  value={
                    columnBlocks
                      .slice(0, index)
                      .reduce((sum, previous) => sum + previous.length, 0) +
                    row +
                    1
                  }
                >
                  {block}
                </SectionNumberContext.Provider>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <>
          {medicationBlock}
          {validityBlock}
          {doseBlock}
          {!noticeInPurchase && noticeField}
          {notesBlock}
        </>
      )}

      {errors.root?.server?.message && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
        >
          {errors.root.server.message}
        </p>
      )}
      <CustomFields
        entity="treatment"
        values={customValues}
        errors={customErrors}
        onChange={setCustomValues}
      />
      {selectedMedication?.primaryImageId && (
        // Solo en papel: la foto del medicamento sola, en su propia página.
        <div className="hidden break-before-page print:flex print:justify-center">
          <MedicationImage
            medicationId={selectedMedication.id}
            attachmentId={selectedMedication.primaryImageId}
            alt={`Foto de ${medicationName(selectedMedication)}`}
            className="max-h-[240mm] max-w-full object-contain"
          />
        </div>
      )}
      {!hideActions && (
        <FormActions>
          <Button type="button" className="w-full sm:w-auto" onClick={onCancel}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="primary"
            className="w-full sm:w-auto"
            disabled={submitting || unchanged}
            title={unchanged ? 'No hay cambios para guardar' : undefined}
          >
            {submitting
              ? 'Guardando…'
              : treatment
                ? 'Guardar Cambios'
                : (submitLabel ?? 'Crear Tratamiento')}
          </Button>
        </FormActions>
      )}
      {medicationFormOpen && canCreateMedication && (
        <MedicationQuickCreateDialog
          onCreated={(created) => {
            setCreatedMedications((current) => [...current, created])
            chooseMedication(created)
          }}
          onClose={() => setMedicationFormOpen(false)}
        />
      )}
    </form>
  )
}
