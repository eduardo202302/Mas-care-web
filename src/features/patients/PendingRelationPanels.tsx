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
import {
  AddConditionDialog,
  ConditionRowContent,
} from './PatientConditionsPanel'
import { AddDoctorDialog, DoctorRowContent } from './PatientDoctorsPanel'
import {
  InlineTreatmentForm,
  TreatmentRowContent,
} from './PatientTreatmentsPanel'
import { RelationActions, RelationList, RelationRow } from './RelationParts'
import { useDoctorPicker, useMedicationList } from './relationQueries'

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
}: {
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
  return (
    <>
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
      {addOpen && (
        // El diálogo cuelga del formulario del paciente: su submit no debe subir a él.
        <div onSubmit={(event) => event.stopPropagation()}>
          <AddDoctorDialog
            excludeIds={new Set(pending.map((item) => item.doctorId))}
            hasLinks={pending.length > 0}
            onSubmit={(doctors) => {
              setPending((current) => {
                let hasPrimary = current.some((item) => item.isPrimary)
                const added = doctors.map((doctor) => {
                  const isPrimary = !hasPrimary
                  hasPrimary = true
                  return {
                    doctorId: doctor.id,
                    name: `${doctor.firstName} ${doctor.lastName}`,
                    isPrimary,
                    notes: '',
                  }
                })
                return [...current, ...added]
              })
              onCloseAdd()
            }}
            onClose={onCloseAdd}
          />
        </div>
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
  return (
    <>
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
      {addOpen && (
        // El diálogo cuelga del formulario del paciente: su submit no debe subir a él.
        <div onSubmit={(event) => event.stopPropagation()}>
          <AddConditionDialog
            excludeIds={new Set(pending.map((item) => item.healthConditionId))}
            hasLinks={pending.length > 0}
            onSubmit={(conditions) => {
              setPending((current) => {
                let hasPrimary = current.some((item) => item.isPrimary)
                const added = conditions.map((condition) => {
                  const isPrimary = !hasPrimary
                  hasPrimary = true
                  return {
                    healthConditionId: condition.id,
                    name: condition.name,
                    diagnosedOn: '',
                    notes: '',
                    isPrimary,
                  }
                })
                return [...current, ...added]
              })
              onCloseAdd()
            }}
            onClose={onCloseAdd}
          />
        </div>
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
        <RelationList scroll>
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
