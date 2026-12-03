import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pill } from 'lucide-react'
import { Dialog } from '@/components/ui/Dialog'
import { usePurchaseRegistration } from '@/features/client-registration/usePurchaseRegistration'
import { PatientQuickCreateDialog } from '@/features/patients/PatientQuickCreateDialog'
import { PatientQuickEditDialog } from '@/features/patients/PatientQuickEditDialog'
import { useActiveBranch } from '@/lib/active-branch'
import { api } from '@/lib/http'
import { useCan } from '@/lib/permissions'
import type { Treatment } from '@/lib/treatments'
import type { paths } from '@/lib/api-types'
import type { TreatmentSaveValues } from '@/schemas/treatment'
import { PatientPicker, type PickerPatient } from './PatientPicker'
import { TreatmentForm } from './TreatmentForm'

type MedicationList =
  paths['/api/v1/medications']['get']['responses'][200]['content']['application/json']
type BranchList =
  paths['/api/v1/branches']['get']['responses'][200]['content']['application/json']
type DoctorPickerList = {
  data: {
    id: string
    firstName: string
    lastName: string
    licenseNumber?: string | null
    specialties?: { specialty: { name: string } }[]
  }[]
}

export function CreateTreatmentDialog({
  initialPatient = null,
  lockPatient = false,
  onCreated,
  onClose,
}: {
  /** Paciente ya elegido al abrir el diálogo; se puede cambiar. */
  initialPatient?: PickerPatient | null
  /** Con un paciente inicial, impide cambiarlo, editarlo o crear otro. */
  lockPatient?: boolean
  onCreated?: (treatment: Treatment, values: TreatmentSaveValues) => void
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const { branchId } = useActiveBranch()
  const canCreatePatient = useCan('patients:write')
  const canReadDoctors = useCan('doctors:read')
  const [patient, setPatient] = useState<PickerPatient | null>(initialPatient)
  const [patientFormOpen, setPatientFormOpen] = useState(false)
  const [patientEditOpen, setPatientEditOpen] = useState(false)
  const purchase = usePurchaseRegistration(patient)

  const branches = useQuery({
    queryKey: ['branches'],
    queryFn: () => api<BranchList>('/api/v1/branches'),
  })
  const medications = useQuery({
    queryKey: ['medications', { archived: 'false', rows: 100 }],
    queryFn: () =>
      api<MedicationList>('/api/v1/medications?archived=false&rows=100'),
  })
  const doctors = useQuery({
    queryKey: ['doctors', 'picker'],
    queryFn: () =>
      api<DoctorPickerList>('/api/v1/doctors?isActive=true&rows=100'),
    enabled: canReadDoctors,
  })

  const create = useMutation({
    mutationFn: ({ values }: { values: TreatmentSaveValues }) => {
      if (!patient) throw new Error('Selecciona un paciente.')
      return purchase.register(values)
    },
    onSuccess: async (treatment, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['treatments'] }),
        queryClient.invalidateQueries({ queryKey: ['eligible-treatments'] }),
        queryClient.invalidateQueries({ queryKey: ['board'] }),
        queryClient.invalidateQueries({ queryKey: ['cycles'] }),
        queryClient.invalidateQueries({ queryKey: ['patients'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ])
      onCreated?.(treatment, variables.values)
      onClose()
    },
  })

  const picker = (
    <PatientPicker
      value={patient}
      onChange={setPatient}
      branchId={branchId}
      locked={lockPatient}
      onCreate={
        canCreatePatient && !lockPatient
          ? () => setPatientFormOpen(true)
          : undefined
      }
      onEdit={canCreatePatient ? () => setPatientEditOpen(true) : undefined}
    />
  )

  return (
    <Dialog
      title="Crear Tratamiento"
      titleStyle={{ color: '#000', fontSize: '1.5rem' }}
      icon={<Pill className="size-5" />}
      compactHeader
      printable
      headerClassName="py-2"
      bodyClassName="pt-0"
      size="2xl"
      onClose={onClose}
    >
      <div className="grid gap-3">
        {!patient && (
          // Mismo ancho que una columna del alta completa (2 columnas con gap-3).
          <div className="lg:w-[calc((100%-0.75rem)/2)] [&_[class*='gap-1.5']]:gap-0.5 [&_[data-modal-section]>div:first-child]:py-1.5 [&_[data-modal-section]>div:last-child]:gap-2 [&_[data-modal-section]>div:last-child]:p-3">
            {picker}
          </div>
        )}
        {patient ? (
          <TreatmentForm
            key={patient.id}
            patientId={patient.id}
            showAllDoctors
            columns
            allowPastStart
            trailingBlock={purchase.originBlock}
            purchasedQuantity={purchase.purchasedQuantity}
            leadingBlock={picker}
            medications={medications.data?.data ?? []}
            branches={branches.data?.data ?? []}
            doctors={doctors.data?.data ?? []}
            doctorsLoading={doctors.isLoading}
            defaultBranchId={patient.primaryBranchId}
            defaultResponsibleUserId={patient.responsibleUserId}
            suggestedResponsibleUserId={
              (patient as { createdBy?: string | null }).createdBy
            }
            onSave={(values) => {
              create.reset()
              return create.mutateAsync({ values }).then(() => undefined)
            }}
            onCancel={onClose}
            submitting={create.isPending}
          />
        ) : (
          <p className="text-muted text-sm">
            Selecciona un paciente para completar el tratamiento.
          </p>
        )}
      </div>
      {patientFormOpen && canCreatePatient && (
        <PatientQuickCreateDialog
          branches={branches.data?.data ?? []}
          onCreated={(created) => setPatient(created as PickerPatient)}
          onClose={() => setPatientFormOpen(false)}
        />
      )}
      {patientEditOpen && patient && canCreatePatient && (
        <PatientQuickEditDialog
          patientId={patient.id}
          branches={branches.data?.data ?? []}
          onSaved={(saved) =>
            setPatient({ ...patient, ...saved } as PickerPatient)
          }
          onClose={() => setPatientEditOpen(false)}
        />
      )}
    </Dialog>
  )
}
