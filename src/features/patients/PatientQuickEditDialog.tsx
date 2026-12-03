import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { UserRound } from 'lucide-react'
import { Dialog } from '@/components/ui/Dialog'
import { api } from '@/lib/http'
import type { components } from '@/lib/api-types'
import { useAccessibleBranches } from '@/lib/permissions'
import type { PatientFormValues } from '@/schemas/patient'
import { PatientForm } from './PatientForm'
import { splitPatientAddress } from './patientPayload'

type Patient = components['schemas']['Patient']

/** Edición de un paciente desde otro formulario (Crear Tratamiento, Nuevo Registro). */
export function PatientQuickEditDialog({
  patientId,
  branches,
  onSaved,
  onClose,
}: {
  patientId: string
  branches: Pick<components['schemas']['Branch'], 'id' | 'name'>[]
  onSaved: (patient: Patient) => void
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const accessibleBranches = useAccessibleBranches(branches)
  const record = useQuery({
    queryKey: ['patients', patientId],
    queryFn: () =>
      api<Patient>(`/api/v1/patients/${encodeURIComponent(patientId)}`),
  })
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
      return api<Patient>(`/api/v1/patients/${encodeURIComponent(patientId)}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      })
    },
    onSuccess: async (saved) => {
      await queryClient.invalidateQueries({ queryKey: ['patients'] })
      onSaved(saved)
      onClose()
    },
  })
  return (
    <Dialog
      title="Editar Paciente"
      titleAside={
        record.data ? `${record.data.fullName} - ${record.data.numericId}` : ''
      }
      icon={<UserRound className="size-5" />}
      compactHeader
      bodyClassName="pt-3"
      size="2xl"
      onClose={onClose}
    >
      {record.data ? (
        <PatientForm
          patient={record.data}
          branches={accessibleBranches}
          onSave={async (values) => {
            await update.mutateAsync(values)
          }}
          onCancel={onClose}
          submitting={update.isPending}
          hideTreatmentsTab
        />
      ) : (
        <p className="text-muted text-sm">
          {record.isError ? 'No pudimos cargar el paciente.' : 'Cargando…'}
        </p>
      )}
    </Dialog>
  )
}
