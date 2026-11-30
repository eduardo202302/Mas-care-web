import type { Dispatch, MutableRefObject, SetStateAction } from 'react'
import { useCan } from '@/lib/permissions'
import {
  medicationName,
  treatmentPauta,
  type Treatment,
} from '@/lib/treatments'
import type { TreatmentSaveValues } from '@/schemas/treatment'
import type {
  PurchaseDraft,
  RegistrationProgress,
} from '@/features/client-registration/usePurchaseRegistration'
import { DoctorQuickCreateDialog } from '@/features/doctors/DoctorQuickCreateDialog'
import {
  AddConditionDialog,
  ConditionRowContent,
  CreateConditionDialog,
} from './PatientConditionsPanel'
import {
  AddDoctorDialog,
  DoctorRowContent,
  doctorOptionLabel,
} from './PatientDoctorsPanel'
import {
  InlineTreatmentForm,
  TreatmentRowContent,
} from './PatientTreatmentsPanel'
import {
  ExistingPicker,
  RelationActions,
  RelationList,
  RelationRow,
} from './RelationParts'
import {
  useConditionPicker,
  useDoctorPicker,
  useMedicationList,
} from './relationQueries'

/*
 * Pestañas del alta de paciente: mismo diseño que los paneles de edición
 * (filas, diálogos de agregar), pero los elementos viven en memoria hasta que
 * `PatientForm` crea al paciente y los persiste.
 */

export type PendingDoctor = {
  doctorId: string
  name: string
  isPrimary: boolean
  notes: string
}
export type PendingCondition = {
  healthConditionId: string
  name: string
  diagnosedOn: string
  notes: string
  isPrimary: boolean
}
export type PendingTreatment = {
  values: TreatmentSaveValues
  medicationLabel: string
  purchase: PurchaseDraft
  progress: RegistrationProgress
}

export function PendingDoctorsPanel({
  pending,
  setPending,
  addOpen,
  onCloseAdd,
  inline = false,
}: {
  inline?: boolean
  pending: PendingDoctor[]
  setPending: Dispatch<SetStateAction<PendingDoctor[]>>
  addOpen: boolean
  onCloseAdd: () => void
}) {
  const canWrite = useCan('patients:write')
  // Detalle (especialidad, colegiatura…) de cada médico elegido: sale del
  // selector, sin guardarlo en el pendiente.
  const doctors = useDoctorPicker()
  const doctorById = new Map(
    (doctors.data?.data ?? []).map((doctor) => [doctor.id, doctor]),
  )
  const primary = pending.find((item) => item.isPrimary)
  const pendingIds = new Set(pending.map((item) => item.doctorId))
  const pickerOptions = (doctors.data?.data ?? [])
    .filter((doctor) => !pendingIds.has(doctor.id))
    .map((doctor) => ({ id: doctor.id, label: doctorOptionLabel(doctor) }))
  const addDoctor = (doctor: {
    id: string
    firstName: string
    lastName: string
  }) =>
    setPending((current) => [
      ...current,
      {
        doctorId: doctor.id,
        name: `${doctor.firstName} ${doctor.lastName}`,
        isPrimary: !current.some((item) => item.isPrimary),
        notes: '',
      },
    ])

  return (
    <>
      {inline && canWrite && (
        <div className="mb-2">
          <ExistingPicker
            label="Médico existente"
            placeholder="Selecciona un médico existente"
            emptyText="No hay médicos disponibles"
            options={pickerOptions}
            loading={doctors.isPending}
            failed={doctors.isError}
            onPick={(id) => {
              const doctor = doctors.data?.data.find((item) => item.id === id)
              if (doctor) addDoctor(doctor)
            }}
          />
        </div>
      )}
      {pending.length ? (
        <RelationList>
          {pending.map((item) => {
            const doctor = doctorById.get(item.doctorId)
            return (
              <RelationRow
                key={item.doctorId}
                actions={
                  canWrite && (
                    <RelationActions
                      onSetPrimary={
                        item.isPrimary
                          ? undefined
                          : () =>
                              setPending((current) =>
                                current.map((d) => ({
                                  ...d,
                                  isPrimary: d.doctorId === item.doctorId,
                                })),
                              )
                      }
                      onRemove={() =>
                        setPending((current) =>
                          current.filter((d) => d.doctorId !== item.doctorId),
                        )
                      }
                    />
                  )
                }
              >
                <DoctorRowContent
                  name={item.name}
                  isPrimary={item.isPrimary}
                  specialties={(doctor?.specialties ?? []).map(
                    (link) => link.specialty.name,
                  )}
                  licenseNumber={doctor?.licenseNumber}
                  phone={doctor?.phone}
                  medicalCenters={(doctor?.medicalCenters ?? []).map(
                    (link) => link.medicalCenter.name,
                  )}
                  notes={item.notes}
                />
              </RelationRow>
            )
          })}
        </RelationList>
      ) : (
        <p className="text-muted text-sm">Sin médicos asociados.</p>
      )}
      {addOpen && inline && (
        // El diálogo cuelga del formulario del paciente: su submit no debe subir a él.
        <div onSubmit={(event) => event.stopPropagation()}>
          <DoctorQuickCreateDialog onCreated={addDoctor} onClose={onCloseAdd} />
        </div>
      )}
      {addOpen && !inline && (
        <AddDoctorDialog
          excludeIds={new Set(pending.map((item) => item.doctorId))}
          primaryName={primary?.name ?? null}
          hasLinks={pending.length > 0}
          onSubmit={(doctor, values) => {
            setPending((current) => [
              ...current,
              {
                doctorId: doctor.id,
                name: `${doctor.firstName} ${doctor.lastName}`,
                ...values,
              },
            ])
            onCloseAdd()
          }}
          onClose={onCloseAdd}
        />
      )}
    </>
  )
}

export function PendingConditionsPanel({
  pending,
  setPending,
  addOpen,
  onCloseAdd,
  inline = false,
}: {
  inline?: boolean
  pending: PendingCondition[]
  setPending: Dispatch<SetStateAction<PendingCondition[]>>
  addOpen: boolean
  onCloseAdd: () => void
}) {
  const canWrite = useCan('patients:write')
  const primary = pending.find((item) => item.isPrimary)
  const conditions = useConditionPicker(inline)
  const pendingIds = new Set(pending.map((item) => item.healthConditionId))
  const pickerOptions = (conditions.data?.data ?? [])
    .filter((condition) => !pendingIds.has(condition.id))
    .map((condition) => ({ id: condition.id, label: condition.name }))
  const addCondition = (condition: { id: string; name: string }) =>
    setPending((current) => [
      ...current,
      {
        healthConditionId: condition.id,
        name: condition.name,
        diagnosedOn: '',
        notes: '',
        isPrimary: !current.some((item) => item.isPrimary),
      },
    ])

  return (
    <>
      {inline && canWrite && (
        <div className="mb-2">
          <ExistingPicker
            label="Condición existente"
            placeholder="Selecciona una condición existente"
            emptyText="No hay condiciones disponibles"
            options={pickerOptions}
            loading={conditions.isPending}
            failed={conditions.isError}
            onPick={(id) => {
              const condition = conditions.data?.data.find(
                (item) => item.id === id,
              )
              if (condition) addCondition(condition)
            }}
          />
        </div>
      )}
      {pending.length ? (
        <RelationList scroll={inline}>
          {pending.map((item) => (
            <RelationRow
              key={item.healthConditionId}
              actions={
                canWrite && (
                  <RelationActions
                    onSetPrimary={
                      item.isPrimary
                        ? undefined
                        : () =>
                            setPending((current) =>
                              current.map((c) => ({
                                ...c,
                                isPrimary:
                                  c.healthConditionId ===
                                  item.healthConditionId,
                              })),
                            )
                    }
                    onRemove={() =>
                      setPending((current) =>
                        current.filter(
                          (c) => c.healthConditionId !== item.healthConditionId,
                        ),
                      )
                    }
                  />
                )
              }
            >
              <ConditionRowContent
                name={item.name}
                isPrimary={item.isPrimary}
                diagnosedOn={item.diagnosedOn}
                notes={item.notes}
              />
            </RelationRow>
          ))}
        </RelationList>
      ) : (
        <p className="text-muted text-sm">Sin condiciones registradas.</p>
      )}
      {addOpen && inline && (
        // El diálogo cuelga del formulario del paciente: su submit no debe subir a él.
        <div onSubmit={(event) => event.stopPropagation()}>
          <CreateConditionDialog
            onCreated={addCondition}
            onClose={onCloseAdd}
          />
        </div>
      )}
      {addOpen && !inline && (
        <AddConditionDialog
          excludeIds={new Set(pending.map((item) => item.healthConditionId))}
          primaryName={primary?.name ?? null}
          hasLinks={pending.length > 0}
          onSubmit={(condition, values) => {
            setPending((current) => [
              ...current,
              {
                healthConditionId: condition.id,
                name: condition.name,
                ...values,
              },
            ])
            onCloseAdd()
          }}
          onClose={onCloseAdd}
        />
      )}
    </>
  )
}

export function PendingTreatmentsPanel({
  pending,
  setPending,
  defaultBranchId,
  flushRef,
}: {
  pending: PendingTreatment[]
  setPending: Dispatch<SetStateAction<PendingTreatment[]>>
  defaultBranchId?: string
  flushRef: MutableRefObject<(() => Promise<boolean>) | null>
}) {
  const canWrite = useCan('patients:write')
  const medications = useMedicationList()
  const medicationById = new Map(
    (medications.data?.data ?? []).map((medication) => [
      medication.id,
      medication,
    ]),
  )

  return (
    <>
      {canWrite && (
        <InlineTreatmentForm
          flushRef={flushRef}
          defaultBranchId={defaultBranchId}
          onSave={async (values, purchase) => {
            const medication = medicationById.get(values.medicationId)
            setPending((current) => [
              ...current,
              {
                values,
                medicationLabel: medication ? medicationName(medication) : '',
                purchase,
                progress: { treatment: null, delivered: false },
              },
            ])
          }}
        />
      )}
      {pending.length > 0 && (
        <RelationList>
          {pending.map((item, index) => {
            const medication = medicationById.get(item.values.medicationId)
            return (
              <RelationRow
                key={`${item.values.medicationId}-${index}`}
                actions={
                  canWrite && (
                    <RelationActions
                      onRemove={() =>
                        setPending((current) =>
                          current.filter((_, i) => i !== index),
                        )
                      }
                    />
                  )
                }
              >
                <TreatmentRowContent
                  medication={
                    medication
                      ? medicationName(medication)
                      : item.medicationLabel
                  }
                  pauta={treatmentPauta(
                    {
                      dosePerIntake: item.values.dosePerIntake,
                      intakesPerDay: item.values.intakesPerDay,
                    } as Treatment,
                    medication,
                  )}
                  statusLabel="Activo"
                />
              </RelationRow>
            )
          })}
        </RelationList>
      )}
    </>
  )
}
