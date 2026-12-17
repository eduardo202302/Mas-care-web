import { Select } from '@/components/ui/Select'
import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react'
import { useQuery } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { FieldPath } from 'react-hook-form'
import {
  ChevronDown,
  HeartPulse,
  MapPin,
  Phone,
  Pill,
  Plus,
  Stethoscope,
  Trash2,
  Truck,
  UserRound,
} from 'lucide-react'
import { AddressMapPicker } from '@/components/AddressMapPicker'
import { MAX_EXTRA_ADDRESSES, PatientAddresses } from './PatientAddresses'
import { hasAddressData } from './patientPayload'
import { cn } from '@/lib/cn'
import { CustomFields } from '@/components/CustomFields'
import {
  useCustomProperties,
  validateCustomValues,
} from '@/lib/custom-properties'
import { Button } from '@/components/ui/Button'
import { FormActions } from '@/components/ui/FormActions'
import { ModalSection } from '@/components/ui/ModalSection'
import { useStatusDraftChanged } from '@/components/ui/StatusDraft'
import { Tabs, type TabItem } from '@/components/ui/Tabs'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { TextField } from '@/components/ui/TextField'
import { ApiError, api } from '@/lib/http'
import { useCan, useMe } from '@/lib/permissions'
import type { components } from '@/lib/api-types'
import { DOCUMENT_INPUT_MAX_LENGTH, maskDocumentInput } from '@/lib/document'
import {
  PHONE_INPUT_MAX_LENGTH,
  formatPhone,
  maskPhoneInput,
} from '@/lib/phone'
import {
  patientCreateSchemaFor,
  patientEditSchemaFor,
  formatAgeLabel,
  isAdultBirthDate,
  patientSchema,
  todayISO,
  emptyPatientAddress,
  type PatientAddressValues,
  type PatientFormValues,
} from '@/schemas/patient'
import { registerPurchase } from '@/features/client-registration/usePurchaseRegistration'
import { newIdempotencyKey } from '@/lib/operations'
import {
  FOLLOW_UP_CHANNELS,
  FOLLOW_UP_DELIVERY_TYPES,
} from '@/features/dashboard/follow-up-fields'
import { PAYMENT_METHODS } from './consentChannels'
import { TransferDetailsActions } from '@/features/companies/TransferDetails'
import { AddCourierDialog, LastCourierDelivery, useCouriers } from './courier'
import { PatientDoctorsPanel } from './PatientDoctorsPanel'
import { PatientConditionsPanel } from './PatientConditionsPanel'
import { PatientTreatmentsPanel } from './PatientTreatmentsPanel'
import {
  PendingConditionsPanel,
  PendingDoctorsPanel,
  PendingTreatmentsPanel,
  type PendingCondition,
  type PendingDoctor,
  type PendingTreatment,
} from './PendingRelationPanels'
import {
  PrincipalBadge,
  RelationActions,
  RelationHeaderActions,
  RelationList,
  RelationRow,
  RelationTabHeader,
} from './RelationParts'

function addressText(
  details: components['schemas']['Patient']['addressDetails'],
  key: string,
): string {
  const value = (details as Record<string, unknown> | null)?.[key]
  return typeof value === 'string' ? value : ''
}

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

type BranchOption = Pick<components['schemas']['Branch'], 'id' | 'name'> &
  Partial<Pick<components['schemas']['Branch'], 'addressDetails'>>

function toCoordinate(value: unknown): number | null {
  const number =
    typeof value === 'number'
      ? value
      : typeof value === 'string' && value.trim() !== ''
        ? Number(value)
        : NaN
  return Number.isFinite(number) ? number : null
}

function distanceKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad
  const dLng = (b.lng - a.lng) * rad
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(h))
}

/** Sucursal con coordenadas más cercana a un punto, o null si ninguna tiene. */
function nearestBranch(
  branches: BranchOption[],
  point: { lat: number; lng: number },
): BranchOption | null {
  let best: BranchOption | null = null
  let bestDistance = Infinity
  for (const branch of branches) {
    const details = branch.addressDetails as Record<string, unknown> | null
    const lat = toCoordinate(details?.latitude)
    const lng = toCoordinate(details?.longitude)
    if (lat === null || lng === null) continue
    const distance = distanceKm(point, { lat, lng })
    if (distance < bestDistance) {
      best = branch
      bestDistance = distance
    }
  }
  return best
}

/** El contador de una sección solo se muestra con más de un elemento. */
function moreThanOne(count: number): number | undefined {
  return count > 1 ? count : undefined
}

type PatientTab = 'datos' | 'tratamientos'

const controlClass =
  'border-border text-ink focus:border-tealmax focus:ring-tealmax/15 h-8 w-full rounded-lg border bg-white px-3 text-sm outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400'

export function PatientForm({
  branches,
  patient,
  onSave,
  onCancel,
  submitting = false,
  hideTreatmentsTab = false,
  submitLabel = 'Crear Paciente',
}: {
  branches: BranchOption[]
  patient?: components['schemas']['Patient']
  onSave: (values: PatientFormValues) => Promise<string | void>
  onCancel: () => void
  submitting?: boolean
  hideTreatmentsTab?: boolean
  /** Texto del botón de guardar al crear. */
  submitLabel?: string
}) {
  const canWrite = useCan('patients:write')
  const [activeTab, setActiveTab] = useState<PatientTab>('datos')
  const [medicosAddOpen, setMedicosAddOpen] = useState(false)
  const [condicionesAddOpen, setCondicionesAddOpen] = useState(false)
  const [courierAddOpen, setCourierAddOpen] = useState(false)
  const [tratamientosAddOpen, setTratamientosAddOpen] = useState(false)
  const [pendingDoctors, setPendingDoctors] = useState<PendingDoctor[]>([])
  const [pendingConditions, setPendingConditions] = useState<
    PendingCondition[]
  >([])
  const [pendingTreatments, setPendingTreatmentsState] = useState<
    PendingTreatment[]
  >([])
  // La lista se actualiza de forma síncrona: al enviar, el tratamiento escrito
  // en la pestaña se agrega justo antes de crear al paciente.
  const pendingTreatmentsRef = useRef<PendingTreatment[]>([])
  const setPendingTreatments: Dispatch<SetStateAction<PendingTreatment[]>> = (
    action,
  ) => {
    pendingTreatmentsRef.current =
      typeof action === 'function'
        ? action(pendingTreatmentsRef.current)
        : action
    setPendingTreatmentsState(pendingTreatmentsRef.current)
  }
  const treatmentFlushRef = useRef<(() => Promise<boolean>) | null>(null)
  const [createdPatientId, setCreatedPatientId] = useState<string | null>(null)
  // Médicos y condiciones se guardan al instante por su cuenta: cuentan como cambio al editar.
  const [relationsChanged, setRelationsChanged] = useState(false)
  // El contador de la pestaña Tratamientos comparte consulta y caché con su panel.
  const patientId = patient?.id ?? ''
  const linkedTreatments = useQuery({
    queryKey: ['treatments', { patientId }],
    queryFn: () =>
      api<{ data: unknown[] }>(
        `/api/v1/treatments?patient_id=${encodeURIComponent(patientId)}&limit=15`,
      ),
    enabled: Boolean(patientId),
  })
  // Comparten consulta y caché con los paneles de Condiciones y Médicos.
  const linkedConditions = useQuery({
    queryKey: ['patients', patientId, 'conditions'],
    queryFn: () =>
      api<{ data: unknown[] }>(
        `/api/v1/patients/${encodeURIComponent(patientId)}/conditions`,
      ),
    enabled: Boolean(patientId),
  })
  // «Aplica cédula» de la compañía: sin él, la cédula nunca es obligatoria.
  const organization = useMe().data?.organization
  const appliesCedula = organization?.appliesCedula ?? true
  const requiresCourier = organization?.requiresCourier ?? false
  const couriers = useCouriers()
  const linkedDoctors = useQuery({
    queryKey: ['patients', patientId, 'doctors'],
    queryFn: () =>
      api<{ data: unknown[] }>(
        `/api/v1/patients/${encodeURIComponent(patientId)}/doctors`,
      ),
    enabled: Boolean(patientId),
  })

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    getValues,
    setError,
    clearErrors,
    formState: { errors, isDirty },
  } = useForm<PatientFormValues>({
    resolver: zodResolver(
      (patient
        ? patientEditSchemaFor(appliesCedula)
        : patientCreateSchemaFor(appliesCedula)) as typeof patientSchema,
    ),
    defaultValues: patient
      ? {
          fullName: patient.fullName,
          primaryBranchId: patient.primaryBranchId,
          documentId: patient.documentId ?? '',
          // The API returns an ISO timestamp; <input type="date"> needs YYYY-MM-DD.
          birthDate: patient.birthDate?.slice(0, 10) ?? '',
          phone: patient.phone ?? '',
          phoneHasWhatsapp: patient.phoneHasWhatsapp,
          email: patient.email ?? '',
          title: addressText(patient.addressDetails, 'title'),
          address: addressText(patient.addressDetails, 'address'),
          state: addressText(patient.addressDetails, 'region'),
          city: addressText(patient.addressDetails, 'city'),
          sector: addressText(patient.addressDetails, 'sector'),
          latitude: addressText(patient.addressDetails, 'latitude'),
          longitude: addressText(patient.addressDetails, 'longitude'),
          zone: addressText(patient.addressDetails, 'zone'),
          preferredChannel: patient.preferredChannel ?? '',
          paymentMethod:
            (
              patient as {
                paymentMethod?: PatientFormValues['paymentMethod'] | null
              }
            ).paymentMethod ?? '',
          deliveryType:
            (
              patient as {
                deliveryType?: PatientFormValues['deliveryType'] | null
              }
            ).deliveryType ?? '',
          careNotes: patient.careNotes ?? '',
          responsibleUserId: patient.responsibleUserId ?? '',
          courierUserId: patient.courierUserId ?? '',
        }
      : {
          fullName: '',
          primaryBranchId: '',
          documentId: '',
          birthDate: '',
          phone: '',
          phoneHasWhatsapp: true,
          email: '',
          title: '',
          address: '',
          state: '',
          city: '',
          sector: '',
          latitude: '',
          longitude: '',
          zone: '',
          preferredChannel: '',
          paymentMethod: '',
          deliveryType: '',
          careNotes: '',
          responsibleUserId: '',
          courierUserId: '',
        },
  })

  // Direcciones adicionales: los campos del formulario son siempre la principal.
  const [extraAddresses, setExtraAddresses] = useState<PatientAddressValues[]>(
    () =>
      (patient?.additionalAddresses ?? []).map((details) => ({
        title: addressText(details, 'title'),
        address: addressText(details, 'address'),
        state: addressText(details, 'region'),
        city: addressText(details, 'city'),
        sector: addressText(details, 'sector'),
        latitude: addressText(details, 'latitude'),
        longitude: addressText(details, 'longitude'),
        zone: addressText(details, 'zone'),
      })),
  )
  const [initialExtraAddresses] = useState(extraAddresses)
  const extraAddressesChanged =
    JSON.stringify(extraAddresses) !== JSON.stringify(initialExtraAddresses)

  function makePrimaryAddress(index: number) {
    const chosen = extraAddresses[index]
    if (!chosen) return
    const current: PatientAddressValues = {
      title: getValues('title') ?? '',
      address: getValues('address') ?? '',
      state: getValues('state') ?? '',
      city: getValues('city') ?? '',
      sector: getValues('sector') ?? '',
      zone: getValues('zone') ?? '',
      latitude: getValues('latitude') ?? '',
      longitude: getValues('longitude') ?? '',
    }
    const options = { shouldDirty: true }
    setValue('title', chosen.title, options)
    setValue('address', chosen.address, options)
    setValue('state', chosen.state, options)
    setValue('city', chosen.city, options)
    setValue('sector', chosen.sector, options)
    setValue('zone', chosen.zone, options)
    setValue('latitude', chosen.latitude, options)
    setValue('longitude', chosen.longitude, options)
    setExtraAddresses((list) =>
      hasAddressData(current)
        ? list.map((item, i) => (i === index ? current : item))
        : list.filter((_, i) => i !== index),
    )
  }

  // La principal no es obligatoria: con otras direcciones, la primera de ellas la reemplaza; sin ellas, se vacía.
  function removePrimaryAddress() {
    const [next, ...rest] = extraAddresses
    const options = { shouldDirty: true }
    const source = next ?? emptyPatientAddress()
    setValue('title', source.title, options)
    setValue('address', source.address, options)
    setValue('state', source.state, options)
    setValue('city', source.city, options)
    setValue('sector', source.sector, options)
    setValue('zone', source.zone, options)
    setValue('latitude', source.latitude, options)
    setValue('longitude', source.longitude, options)
    if (next) setExtraAddresses(rest)
  }

  const [customValues, setCustomValues] = useState<Record<string, unknown>>(
    (patient as { customValues?: Record<string, unknown> } | undefined)
      ?.customValues ?? {},
  )
  const [initialCustomValues] = useState(customValues)
  const [customErrors, setCustomErrors] = useState<Record<string, string>>({})
  const customDefs = useCustomProperties('patient').data?.data ?? []

  const documentId = watch('documentId')
  const birthDate = watch('birthDate')
  const phone = watch('phone')
  const primaryBranchId = watch('primaryBranchId')
  const preferredChannel = watch('preferredChannel')
  const paymentMethod = watch('paymentMethod')
  register('courierUserId')
  const courierUserId = watch('courierUserId') ?? ''
  const courierName =
    (couriers.data ?? []).find((courier) => courier.id === courierUserId)
      ?.name ??
    (courierUserId === patient?.courierUserId ? patient?.courierName : null) ??
    'Mensajero'
  const courierPhone = (couriers.data ?? []).find(
    (courier) => courier.id === courierUserId,
  )?.phone
  const deliveryType = watch('deliveryType')
  // Entrega por mensajero y mensajero van juntos: uno exige al otro.
  const courierRequired =
    deliveryType === 'mensajero' ||
    (requiresCourier && deliveryType !== 'cliente')
  useEffect(() => {
    if (courierUserId && deliveryType !== 'mensajero')
      setValue('deliveryType', 'mensajero')
  }, [courierUserId, deliveryType, setValue])
  const channelNeedsPhone = ['whatsapp', 'call', 'sms', 'telegram'].includes(
    preferredChannel,
  )
  const primaryTitle = watch('title') ?? ''
  const latitude = watch('latitude')
  const longitude = watch('longitude')
  const suggestedBranch = (() => {
    const lat = toCoordinate(latitude)
    const lng = toCoordinate(longitude)
    return lat === null || lng === null
      ? null
      : nearestBranch(branches, { lat, lng })
  })()
  const suggestedBranchId = suggestedBranch?.id ?? ''
  const autoBranchRef = useRef('')
  useEffect(() => {
    if (patient || !suggestedBranchId) return
    const current = getValues('primaryBranchId')
    if (current === '' || current === autoBranchRef.current) {
      autoBranchRef.current = suggestedBranchId
      setValue('primaryBranchId', suggestedBranchId, { shouldDirty: true })
    }
  }, [patient, suggestedBranchId, getValues, setValue])
  const [debouncedDuplicateInput, setDebouncedDuplicateInput] = useState({
    documentId: '',
    phone: '',
  })
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedDuplicateInput({
        documentId: documentId?.trim() ?? '',
        phone: phone?.trim() ?? '',
      })
    }, 450)
    return () => window.clearTimeout(timer)
  }, [documentId, phone])
  const duplicateCheck = useQuery({
    queryKey: [
      'patient-duplicates',
      debouncedDuplicateInput.documentId,
      debouncedDuplicateInput.phone,
    ],
    enabled:
      debouncedDuplicateInput.documentId.length > 0 ||
      debouncedDuplicateInput.phone.length >= 5,
    queryFn: () => {
      const body: components['schemas']['PatientDuplicateCheck'] = {
        ...(debouncedDuplicateInput.documentId
          ? { documentId: debouncedDuplicateInput.documentId }
          : {}),
        ...(debouncedDuplicateInput.phone
          ? { phone: debouncedDuplicateInput.phone }
          : {}),
      }
      return api<{ fields: ('documentId' | 'phone')[] }>(
        '/api/v1/patients/check-duplicates',
        {
          method: 'POST',
          body: JSON.stringify(body),
        },
      )
    },
  })
  // Al editar, el documento y teléfono que ya son del propio paciente no cuentan como duplicado.
  const duplicateFields = (duplicateCheck.data?.fields ?? []).filter(
    (field) =>
      !patient ||
      (field === 'documentId'
        ? debouncedDuplicateInput.documentId !== (patient.documentId ?? '')
        : debouncedDuplicateInput.phone !== (patient.phone ?? '')),
  )
  const documentDuplicate = duplicateFields.includes('documentId')
  const phoneDuplicate = duplicateFields.includes('phone')

  async function commitPending(patientId: string) {
    const doctors = [...pendingDoctors]
    for (const item of doctors) {
      await api(`/api/v1/patients/${encodeURIComponent(patientId)}/doctors`, {
        method: 'POST',
        body: JSON.stringify({
          doctorId: item.doctorId,
          isPrimary: item.isPrimary,
          notes: item.notes || null,
        }),
      })
      setPendingDoctors((current) =>
        current.filter((d) => d.doctorId !== item.doctorId),
      )
    }
    const conditions = [...pendingConditions]
    for (const item of conditions) {
      await api(
        `/api/v1/patients/${encodeURIComponent(patientId)}/conditions`,
        {
          method: 'POST',
          body: JSON.stringify({
            healthConditionId: item.healthConditionId,
            diagnosedOn: item.diagnosedOn || null,
            notes: item.notes || null,
            isPrimary: item.isPrimary,
          }),
        },
      )
      setPendingConditions((current) =>
        current.filter((c) => c.healthConditionId !== item.healthConditionId),
      )
    }
    const treatmentsToSend = [...pendingTreatmentsRef.current]
    const treatmentGroupId = newIdempotencyKey()
    for (const item of treatmentsToSend) {
      await registerPurchase(
        patientId,
        item.values,
        item.purchase,
        item.progress,
        treatmentGroupId,
      )
      setPendingTreatments((current) => current.filter((t) => t !== item))
    }
  }

  // Edición sin cambios en la pestaña Datos (campos + propiedades personalizadas).
  // Las demás pestañas se guardan por su cuenta vía API.
  const statusChanged = useStatusDraftChanged()
  const unchanged =
    Boolean(patient) &&
    !isDirty &&
    !statusChanged &&
    !relationsChanged &&
    !extraAddressesChanged &&
    normalizeCustom(customValues) === normalizeCustom(initialCustomValues)

  async function submit(values: PatientFormValues) {
    if (courierRequired && !values.courierUserId) {
      setError('courierUserId', {
        type: 'required',
        message: 'Campo requerido.',
      })
      return
    }
    const check = validateCustomValues(customDefs, customValues)
    if (!check.ok) {
      setCustomErrors(check.errors)
      return
    }
    setCustomErrors({})
    if (!patient) {
      // El tratamiento escrito en su pestaña se agrega antes de crear al paciente.
      const treatmentOk = (await treatmentFlushRef.current?.()) ?? true
      if (!treatmentOk) {
        setActiveTab('tratamientos')
        return
      }
    }
    let patientId: string
    try {
      const payload = {
        ...values,
        customValues: check.values,
        additionalAddresses: extraAddresses,
      }
      if (patient) {
        await onSave(payload)
        patientId = patient.id
      } else if (createdPatientId) {
        patientId = createdPatientId
      } else {
        const result = await onSave(payload)
        if (typeof result !== 'string')
          throw new Error('No pudimos obtener el ID del paciente creado.')
        patientId = result
        setCreatedPatientId(result)
      }
    } catch (error) {
      if (
        error instanceof ApiError &&
        (error.status === 400 || error.status === 409)
      ) {
        const fields = error.fields
        if (fields && typeof fields === 'object') {
          for (const [key, message] of Object.entries(fields)) {
            if (key in patientSchema.shape && typeof message === 'string')
              setError(key as FieldPath<PatientFormValues>, {
                type: 'server',
                message,
              })
            else if (typeof message === 'string')
              setCustomErrors((current) => ({ ...current, [key]: message }))
          }
        }
      } else {
        setError('root.server' as FieldPath<PatientFormValues>, {
          type: 'server',
          message:
            error instanceof Error
              ? error.message
              : 'No pudimos guardar al paciente.',
        })
      }
      return
    }
    if (!patient) {
      try {
        await commitPending(patientId)
      } catch {
        setError('root.server' as FieldPath<PatientFormValues>, {
          type: 'server',
          message:
            'El paciente se guardó, pero no pudimos completar todas las relaciones pendientes (médicos, tratamientos o condiciones). Vuelve a guardar para terminar.',
        })
        return
      }
    }
    onCancel()
  }

  const control = controlClass

  const tabs: TabItem<PatientTab>[] = [
    { value: 'datos', label: 'Datos' },
    ...(hideTreatmentsTab
      ? []
      : [
          {
            value: 'tratamientos' as const,
            label: 'Tratamientos',
            icon: <Pill className="size-4" />,
            badge: patient
              ? linkedTreatments.data?.data.length
              : pendingTreatments.length,
          },
        ]),
  ]

  return (
    <form
      onSubmit={handleSubmit(submit)}
      noValidate
      className={cn(
        'grid gap-3',
        activeTab === 'tratamientos' &&
          !patient &&
          'lg:flex lg:h-full lg:flex-col',
      )}
    >
      {tabs.length > 1 && (
        <Tabs
          tabs={tabs}
          value={activeTab}
          onChange={setActiveTab}
          largeBadge
        />
      )}
      {activeTab === 'datos' && (
        <>
          <div className="grid items-start gap-2 lg:grid-cols-2 [&_[class*='gap-1.5']]:gap-0.5 [&_[data-modal-section]>div:first-child]:py-1.5 [&_[data-modal-section]>div:last-child]:gap-2 [&_[data-modal-section]>div:last-child]:p-3 [&_input]:h-8">
            <div className="grid content-start gap-2">
              <ModalSection
                icon={<UserRound className="size-4" />}
                title="Información General"
                collapsible
                defaultCollapsed={false}
                forceOpen={Boolean(
                  errors.fullName ||
                  errors.documentId ||
                  errors.birthDate ||
                  documentDuplicate,
                )}
              >
                <div className="grid gap-2 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <TextField
                      label="Nombre Completo"
                      required
                      placeholder="Nombre y apellidos"
                      {...register('fullName')}
                      error={errors.fullName?.message}
                    />
                  </div>
                  <TextField
                    label="Fecha de Nacimiento"
                    type="date"
                    required={!patient}
                    labelEnd={
                      formatAgeLabel(birthDate) ? (
                        <span className="font-semibold text-emerald-600">
                          {formatAgeLabel(birthDate)}
                        </span>
                      ) : undefined
                    }
                    min="1900-01-01"
                    max={todayISO()}
                    {...register('birthDate')}
                    error={errors.birthDate?.message}
                  />
                  <TextField
                    label="Cédula o Pasaporte"
                    required={appliesCedula && isAdultBirthDate(birthDate)}
                    placeholder="000-0000000-0 o AB0000000"
                    maxLength={DOCUMENT_INPUT_MAX_LENGTH}
                    {...register('documentId', {
                      onChange: (e) => {
                        e.target.value = maskDocumentInput(e.target.value)
                      },
                    })}
                    error={
                      errors.documentId?.message ??
                      (documentDuplicate
                        ? 'Ya existe un paciente con este documento.'
                        : undefined)
                    }
                  />
                </div>
              </ModalSection>

              <ModalSection
                icon={<HeartPulse className="size-4" />}
                title="Condiciones"
                count={moreThanOne(
                  patient
                    ? (linkedConditions.data?.data.length ?? 0)
                    : pendingConditions.length,
                )}
                actionRight
                collapsible
                defaultCollapsed={false}
                action={
                  canWrite ? (
                    <RelationHeaderActions
                      hasItems={
                        (patient
                          ? (linkedConditions.data?.data.length ?? 0)
                          : pendingConditions.length) > 0
                      }
                      label="Agregar o buscar condición"
                      onAdd={() => setCondicionesAddOpen(true)}
                    />
                  ) : undefined
                }
              >
                {patient ? (
                  <PatientConditionsPanel
                    inline
                    patientId={patient.id}
                    onChanged={() => setRelationsChanged(true)}
                    addOpen={condicionesAddOpen}
                    onCloseAdd={() => setCondicionesAddOpen(false)}
                  />
                ) : (
                  <PendingConditionsPanel
                    inline
                    pending={pendingConditions}
                    setPending={setPendingConditions}
                    addOpen={condicionesAddOpen}
                    onCloseAdd={() => setCondicionesAddOpen(false)}
                  />
                )}
              </ModalSection>
              <ModalSection
                icon={<Stethoscope className="size-4" />}
                title="Médicos"
                count={moreThanOne(
                  patient
                    ? (linkedDoctors.data?.data.length ?? 0)
                    : pendingDoctors.length,
                )}
                actionRight
                collapsible
                defaultCollapsed={false}
                action={
                  canWrite ? (
                    <RelationHeaderActions
                      hasItems={
                        (patient
                          ? (linkedDoctors.data?.data.length ?? 0)
                          : pendingDoctors.length) > 0
                      }
                      label="Agregar o buscar médico"
                      onAdd={() => setMedicosAddOpen(true)}
                    />
                  ) : undefined
                }
              >
                {patient ? (
                  <PatientDoctorsPanel
                    patientId={patient.id}
                    onChanged={() => setRelationsChanged(true)}
                    addOpen={medicosAddOpen}
                    onCloseAdd={() => setMedicosAddOpen(false)}
                  />
                ) : (
                  <PendingDoctorsPanel
                    pending={pendingDoctors}
                    setPending={setPendingDoctors}
                    addOpen={medicosAddOpen}
                    onCloseAdd={() => setMedicosAddOpen(false)}
                  />
                )}
              </ModalSection>
              <ModalSection
                icon={<Truck className="size-4" />}
                title="Mensajero"
                actionRight
                collapsible
                defaultCollapsed={false}
                forceOpen={Boolean(errors.courierUserId)}
                action={
                  canWrite ? (
                    <RelationHeaderActions
                      hasItems={Boolean(courierUserId)}
                      label="Agregar o cambiar mensajero"
                      onAdd={() => setCourierAddOpen(true)}
                    />
                  ) : undefined
                }
              >
                {courierUserId ? (
                  <RelationList>
                    <RelationRow
                      actions={
                        canWrite ? (
                          <RelationActions
                            onRemove={() =>
                              setValue('courierUserId', '', {
                                shouldDirty: true,
                              })
                            }
                          />
                        ) : undefined
                      }
                    >
                      <p className="text-ink text-sm font-semibold">
                        {courierName}
                        {courierPhone && (
                          <span className="text-muted ml-2 font-normal">
                            {formatPhone(courierPhone)}
                          </span>
                        )}
                      </p>
                    </RelationRow>
                  </RelationList>
                ) : (
                  <p className="text-muted text-sm">
                    Sin mensajero asignado.
                    {courierRequired && (
                      <span className="text-red-700"> Es obligatorio.</span>
                    )}
                  </p>
                )}
                {errors.courierUserId?.message && (
                  <p role="alert" className="text-xs text-red-700">
                    {errors.courierUserId.message}
                  </p>
                )}
                {courierAddOpen && (
                  <AddCourierDialog
                    couriers={couriers.data ?? []}
                    currentId={courierUserId}
                    onSubmit={(id) => {
                      setValue('courierUserId', id, { shouldDirty: true })
                      clearErrors('courierUserId')
                      setCourierAddOpen(false)
                    }}
                    onClose={() => setCourierAddOpen(false)}
                  />
                )}
                {patient && (
                  <div className="grid gap-0.5 text-sm">
                    <span className="text-muted text-xs">
                      Último mensajero que entregó
                    </span>
                    <LastCourierDelivery
                      delivery={patient.lastCourierDelivery}
                    />
                  </div>
                )}
              </ModalSection>
            </div>
            <div className="grid content-start gap-2">
              <ModalSection
                icon={<Phone className="size-4" />}
                title="Contacto"
                collapsible
                defaultCollapsed={false}
                forceOpen={Boolean(
                  errors.phone ||
                  errors.email ||
                  phoneDuplicate ||
                  errors.primaryBranchId,
                )}
              >
                <div className="grid gap-2 sm:grid-cols-2">
                  <TextField
                    label="WhatsApp"
                    required={!patient || channelNeedsPhone}
                    type="tel"
                    placeholder="(809) 555-1234"
                    maxLength={PHONE_INPUT_MAX_LENGTH}
                    {...register('phone', {
                      onChange: (e) => {
                        e.target.value = maskPhoneInput(e.target.value)
                        if (e.target.value && (!phone || !preferredChannel))
                          setValue('preferredChannel', 'whatsapp', {
                            shouldDirty: true,
                          })
                      },
                    })}
                    error={
                      errors.phone?.message ??
                      (phoneDuplicate
                        ? 'Ya existe un paciente con este teléfono.'
                        : undefined)
                    }
                  />
                  <TextField
                    label="Correo Electrónico"
                    required={preferredChannel === 'email'}
                    type="email"
                    placeholder="paciente@correo.com"
                    {...register('email')}
                    error={errors.email?.message}
                  />
                  <div className="grid gap-1.5">
                    <label
                      htmlFor="patient-branch"
                      className="text-ink text-sm font-medium after:ml-0.5 after:text-red-600 after:content-['*']"
                    >
                      Sucursal
                    </label>
                    <div className="relative">
                      <Select
                        id="patient-branch"
                        {...register('primaryBranchId')}
                        aria-invalid={Boolean(errors.primaryBranchId)}
                        aria-describedby={
                          errors.primaryBranchId
                            ? 'patient-branch-error'
                            : undefined
                        }
                        className={`${control} appearance-none pr-9`}
                      >
                        <option value="">Selecciona una sucursal</option>
                        {branches.map((branch) => (
                          <option key={branch.id} value={branch.id}>
                            {branch.name}
                          </option>
                        ))}
                      </Select>
                      <ChevronDown
                        className="text-muted pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
                        aria-hidden="true"
                      />
                    </div>
                    {errors.primaryBranchId?.message && (
                      <p
                        id="patient-branch-error"
                        className="text-xs text-red-700"
                      >
                        {errors.primaryBranchId.message}
                      </p>
                    )}
                    {suggestedBranch && (
                      <p className="text-muted text-xs">
                        Sucursal sugerida (la más cercana a la dirección):{' '}
                        <span className="text-ink font-medium">
                          {suggestedBranch.name}
                        </span>
                        {primaryBranchId !== suggestedBranch.id && (
                          <>
                            {' · '}
                            <button
                              type="button"
                              className="text-tealmax font-medium hover:underline"
                              onClick={() =>
                                setValue(
                                  'primaryBranchId',
                                  suggestedBranch.id,
                                  {
                                    shouldDirty: true,
                                  },
                                )
                              }
                            >
                              Usar
                            </button>
                          </>
                        )}
                      </p>
                    )}
                  </div>
                  <div className="grid content-start gap-1.5">
                    <label
                      htmlFor="patient-channel"
                      className="text-ink text-sm font-medium"
                    >
                      Canal de Comunicación
                    </label>
                    <div className="relative">
                      <Select
                        id="patient-channel"
                        {...register('preferredChannel')}
                        className={`${control} appearance-none pr-9`}
                      >
                        <option value="">Sin definir</option>
                        {FOLLOW_UP_CHANNELS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </Select>
                      <ChevronDown
                        className="text-muted pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                  <div className="grid content-start gap-1.5">
                    <div className="flex h-5 items-center gap-1.5">
                      <label
                        htmlFor="patient-payment"
                        className="text-ink text-sm font-medium"
                      >
                        Forma de Pago
                      </label>
                      {paymentMethod === 'transfer' && (
                        <TransferDetailsActions
                          iconOnly
                          details={organization?.transferDetails}
                          companyName={organization?.name}
                        />
                      )}
                    </div>
                    <div className="relative">
                      <Select
                        id="patient-payment"
                        {...register('paymentMethod')}
                        className={`${control} appearance-none pr-9`}
                      >
                        <option value="">Sin definir</option>
                        {PAYMENT_METHODS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </Select>
                      <ChevronDown
                        className="text-muted pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                  <div className="grid content-start gap-1.5">
                    <label
                      htmlFor="patient-delivery"
                      className="text-ink text-sm font-medium"
                    >
                      Tipo de Entrega
                    </label>
                    <div className="relative">
                      <Select
                        id="patient-delivery"
                        {...register('deliveryType')}
                        className={`${control} appearance-none pr-9`}
                      >
                        {!courierUserId && (
                          <option value="">Sin definir</option>
                        )}
                        {FOLLOW_UP_DELIVERY_TYPES.filter(
                          (option) =>
                            !courierUserId || option.value === 'mensajero',
                        ).map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </Select>
                      <ChevronDown
                        className="text-muted pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </div>
              </ModalSection>

              <ModalSection
                icon={<MapPin className="size-4" />}
                title="Dirección"
                count={moreThanOne(1 + extraAddresses.length)}
                collapsible
                defaultCollapsed={false}
                actionRight
                forceOpen={Boolean(
                  errors.address ||
                  errors.state ||
                  errors.city ||
                  errors.sector ||
                  errors.zone,
                )}
                action={
                  <Button
                    type="button"
                    variant="soft"
                    className="h-7 shrink-0 px-2 text-xs"
                    aria-label="Agregar dirección"
                    disabled={extraAddresses.length >= MAX_EXTRA_ADDRESSES}
                    onClick={() =>
                      setExtraAddresses((list) => [
                        ...list,
                        emptyPatientAddress(),
                      ])
                    }
                  >
                    <Plus className="size-3.5" />
                    Agregar
                  </Button>
                }
              >
                <div className="app-scroll grid max-h-[22rem] gap-3 overflow-y-auto pr-1">
                  <div
                    className={cn(
                      'border-border grid gap-2 rounded-lg border p-3 sm:grid-cols-2',
                      extraAddresses.length > 0 &&
                        'border-[#a9d6bd] bg-[#cfe9d9]',
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
                      <p className="text-ink flex min-w-0 items-center gap-2 text-sm font-bold">
                        <span className="truncate">
                          {primaryTitle.trim() || 'Dirección principal'}
                        </span>
                        {extraAddresses.length > 0 && (
                          <PrincipalBadge className="" />
                        )}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <AddressMapPicker
                          trigger={latitude && longitude ? 'edit' : 'map'}
                          getValues={() => ({
                            title: getValues('title') ?? '',
                            address: getValues('address') ?? '',
                            city: getValues('city') ?? '',
                            state: getValues('state') ?? '',
                            sector: getValues('sector') ?? '',
                            latitude: getValues('latitude') ?? '',
                            longitude: getValues('longitude') ?? '',
                            zone: getValues('zone') ?? '',
                          })}
                          onApply={(next) => {
                            const options = { shouldDirty: true }
                            setValue('address', next.address, options)
                            setValue('city', next.city, options)
                            setValue('state', next.state, options)
                            setValue('sector', next.sector, options)
                            setValue('latitude', next.latitude, options)
                            setValue('longitude', next.longitude, options)
                            if (next.zone !== undefined)
                              setValue('zone', next.zone, options)
                            if (next.title !== undefined)
                              setValue('title', next.title, options)
                          }}
                        />
                        <Button
                          type="button"
                          variant="danger"
                          className="size-7 px-0"
                          aria-label="Quitar dirección principal"
                          title="Quitar"
                          onClick={removePrimaryAddress}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <TextField
                        label="Título"
                        placeholder="Casa, Oficina, etc."
                        maxLength={120}
                        {...register('title')}
                        error={errors.title?.message}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <TextAreaField
                        label="Dirección"
                        placeholder="G5CJ+2X Santo Domingo Este"
                        {...register('address')}
                        error={errors.address?.message}
                      />
                    </div>
                    <TextField
                      label="Provincia"
                      {...register('state')}
                      error={errors.state?.message}
                    />
                    <TextField
                      label="Ciudad"
                      {...register('city')}
                      error={errors.city?.message}
                    />
                    <TextField
                      label="Sector"
                      {...register('sector')}
                      error={errors.sector?.message}
                    />
                    <TextField
                      label="Zona"
                      {...register('zone')}
                      error={errors.zone?.message}
                    />
                  </div>
                  <PatientAddresses
                    items={extraAddresses}
                    onChange={setExtraAddresses}
                    onMakePrimary={makePrimaryAddress}
                  />
                </div>
              </ModalSection>
            </div>
          </div>
          <CustomFields
            entity="patient"
            values={customValues}
            errors={customErrors}
            onChange={setCustomValues}
          />
        </>
      )}

      {(activeTab === 'tratamientos' || !patient) && (
        <div
          className={cn(
            'grid gap-3',
            activeTab !== 'tratamientos'
              ? 'hidden'
              : !patient && 'lg:flex lg:min-h-0 lg:flex-1 lg:flex-col',
          )}
        >
          {patient ? (
            <>
              <RelationTabHeader
                description="Tratamientos de este paciente."
                addLabel="Agregar Tratamiento"
                primary
                canWrite={canWrite}
                onAdd={() => setTratamientosAddOpen(true)}
              />
              <PatientTreatmentsPanel
                patient={patient}
                addOpen={tratamientosAddOpen}
                onCloseAdd={() => setTratamientosAddOpen(false)}
              />
            </>
          ) : (
            <PendingTreatmentsPanel
              pending={pendingTreatments}
              setPending={setPendingTreatments}
              defaultBranchId={primaryBranchId}
              flushRef={treatmentFlushRef}
            />
          )}
        </div>
      )}

      {errors.root?.server?.message && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
        >
          {errors.root.server.message}
        </p>
      )}
      <FormActions>
        <Button type="button" className="w-full sm:w-auto" onClick={onCancel}>
          Cancelar
        </Button>
        <Button
          type="submit"
          variant="primary"
          className="w-full sm:w-auto"
          disabled={
            submitting || unchanged || documentDuplicate || phoneDuplicate
          }
          title={unchanged ? 'No hay cambios para guardar' : undefined}
        >
          {submitting
            ? 'Guardando…'
            : patient
              ? 'Guardar Cambios'
              : submitLabel}
        </Button>
      </FormActions>
    </form>
  )
}
