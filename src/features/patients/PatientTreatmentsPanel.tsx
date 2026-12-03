import { useEffect, useRef, useState, type MutableRefObject } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/http'
import { useCan } from '@/lib/permissions'
import { useOriginState } from '@/lib/navigation-origin'
import type { components, paths } from '@/lib/api-types'
import {
  usePurchaseRegistration,
  type PurchaseDraft,
} from '@/features/client-registration/usePurchaseRegistration'
import {
  TreatmentForm,
  type TreatmentFormControl,
} from '@/features/treatments/TreatmentForm'
import type { TreatmentSaveValues } from '@/schemas/treatment'
import type { DoseScheduleFrequency, Medication } from '@/lib/treatments'
import { CreateTreatmentDialog } from '@/features/treatments/CreateTreatmentDialog'
import type { PickerPatient } from '@/features/treatments/PatientPicker'
import { TreatmentList } from '@/features/treatments/TreatmentList'
import { useMedicationList } from './relationQueries'

type TreatmentListResponse =
  paths['/api/v1/treatments']['get']['responses'][200]['content']['application/json']
type BranchList =
  paths['/api/v1/branches']['get']['responses'][200]['content']['application/json']
type DoctorPickerList = {
  data: {
    id: string
    firstName: string
    lastName: string
    licenseNumber?: string | null
  }[]
}

/** Contenido de una fila de tratamiento (compartido por el panel real y el de alta). */
export function TreatmentRowContent({
  medication,
  pauta,
  statusLabel,
  linkTo,
}: {
  medication: string
  pauta: string
  statusLabel: string
  linkTo?: string
}) {
  const originState = useOriginState()
  return (
    <>
      <p className="text-ink text-sm font-semibold">
        {linkTo ? (
          <Link
            to={linkTo}
            state={originState}
            className="hover:text-tealmax hover:underline"
          >
            {medication}
          </Link>
        ) : (
          medication
        )}
      </p>
      <p className="text-muted mt-0.5 text-xs">
        {pauta} · {statusLabel}
      </p>
    </>
  )
}

function useTreatmentFormData() {
  const medications = useMedicationList()
  const branches = useQuery({
    queryKey: ['branches'],
    queryFn: () => api<BranchList>('/api/v1/branches'),
  })
  // Médicos activos: el prescriptor del tratamiento es un médico registrado.
  const canReadDoctors = useCan('doctors:read')
  const doctors = useQuery({
    queryKey: ['doctors', 'picker'],
    queryFn: () =>
      api<DoctorPickerList>('/api/v1/doctors?isActive=true&rows=100'),
    enabled: canReadDoctors,
  })
  return { medications, branches, doctors }
}

/** Mismo formulario que «Crear Tratamiento» (incluida la compra), mostrado directamente en una pestaña. */
export function InlineTreatmentForm({
  defaultBranchId,
  onSave,
  flushRef,
}: {
  defaultBranchId?: string
  /** Se llena con una función que agrega el tratamiento escrito; devuelve false si no es válido. */
  flushRef: MutableRefObject<(() => Promise<boolean>) | null>
  onSave: (
    values: TreatmentSaveValues,
    purchase: PurchaseDraft,
  ) => Promise<void>
}) {
  const { medications, branches, doctors } = useTreatmentFormData()
  const purchase = usePurchaseRegistration({ primaryBranchId: defaultBranchId })
  const [formKey, setFormKey] = useState(0)
  const [host, setHost] = useState<HTMLDivElement | null>(null)

  const control = useRef<TreatmentFormControl | null>(null)
  const saved = useRef(false)

  function clear() {
    purchase.reset()
    setFormKey((key) => key + 1)
  }

  useEffect(() => {
    flushRef.current = async () => {
      const form = control.current
      if (!form?.hasContent()) return true
      saved.current = false
      await form.submit()
      return saved.current
    }
    return () => {
      flushRef.current = null
    }
  })

  // El formulario vive dentro del <form> del paciente: se monta en un portal
  // y se corta la propagación del submit para no crear al paciente.
  return (
    <>
      <div ref={setHost} className="lg:min-h-0 lg:flex-1" />
      {host &&
        createPortal(
          <div
            onSubmit={(event) => event.stopPropagation()}
            className="lg:h-full"
          >
            <TreatmentForm
              key={formKey}
              columns
              scrollColumns
              allowPastStart
              hideActions
              controlRef={control}
              trailingBlock={purchase.originBlock}
              purchasedQuantity={purchase.purchasedQuantity}
              medications={medications.data?.data ?? []}
              branches={branches.data?.data ?? []}
              doctors={doctors.data?.data ?? []}
              doctorsLoading={doctors.isLoading}
              defaultBranchId={defaultBranchId}
              onSave={async (values) => {
                await onSave(values, purchase.draft())
                saved.current = true
                clear()
              }}
              onCancel={clear}
            />
          </div>,
          host,
        )}
    </>
  )
}

/** Lista de tratamientos de un paciente ya guardado. */
export function PatientTreatmentsPanel({
  patient,
  addOpen,
  onCloseAdd,
}: {
  patient: components['schemas']['Patient']
  /** El botón `+` del encabezado de la card controla este estado. */
  addOpen: boolean
  onCloseAdd: () => void
}) {
  const canWrite = useCan('patients:write')
  const patientId = patient.id

  const treatments = useQuery({
    queryKey: ['treatments', { patientId }],
    queryFn: () =>
      api<TreatmentListResponse>(
        `/api/v1/treatments?patient_id=${encodeURIComponent(patientId)}&limit=15`,
      ),
    enabled: Boolean(patientId),
  })
  const medications = useMedicationList()
  const treatmentIds = (treatments.data?.data ?? []).map((item) => item.id)
  // Horario de dosis activo de cada tratamiento (misma consulta y caché que la ficha del paciente).
  const schedules = useQuery({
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

  const items = treatments.data?.data ?? []
  const medicationById = new Map<string, Medication>(
    (medications.data?.data ?? []).map((medication) => [
      medication.id,
      medication,
    ]),
  )

  return (
    <>
      {treatments.isLoading ? (
        <p className="text-muted text-sm">Cargando tratamientos…</p>
      ) : treatments.isError ? (
        <p role="alert" className="text-sm text-red-700">
          No pudimos cargar los tratamientos del paciente.{' '}
          {treatments.error instanceof Error ? treatments.error.message : ''}
        </p>
      ) : items.length ? (
        <TreatmentList
          treatments={items}
          medications={medicationById}
          canWrite={false}
          canManage={false}
          twoColumns
          schedules={schedules.data}
          onEdit={() => undefined}
          onAction={() => undefined}
        />
      ) : (
        <p className="text-muted text-sm">Sin tratamientos registrados.</p>
      )}
      {addOpen && canWrite && (
        <CreateTreatmentDialog
          initialPatient={patient as PickerPatient}
          lockPatient
          onClose={onCloseAdd}
        />
      )}
    </>
  )
}
