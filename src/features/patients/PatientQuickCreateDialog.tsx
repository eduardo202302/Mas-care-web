import { useRef } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { UserRound } from 'lucide-react'
import { Dialog, createDialogHeader } from '@/components/ui/Dialog'
import type { components } from '@/lib/api-types'
import { useAccessibleBranches } from '@/lib/permissions'
import { createPatientFromForm } from './createPatient'
import { PatientForm } from './PatientForm'

type Patient = components['schemas']['Patient']

/**
 * Alta de un paciente desde otro formulario (Crear Tratamiento). Reutiliza
 * `PatientForm` + `createPatientFromForm` y avisa con el paciente creado para
 * dejarlo seleccionado, una vez guardadas sus condiciones y médicos pendientes.
 */
export function PatientQuickCreateDialog({
  branches,
  onCreated,
  onClose,
  submitLabel,
}: {
  submitLabel?: string
  branches: Pick<components['schemas']['Branch'], 'id' | 'name'>[]
  onCreated: (patient: Patient) => void
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const accessibleBranches = useAccessibleBranches(branches)
  const created = useRef<Patient | null>(null)
  const create = useMutation({
    mutationFn: createPatientFromForm,
    onSuccess: (result) => {
      created.current = result.patient
    },
  })

  // El formulario llama a esto al terminar de guardar las relaciones pendientes
  // (condiciones, médicos), así el paciente se selecciona ya con su condición principal.
  async function finish() {
    const patient = created.current
    if (patient) {
      await queryClient.invalidateQueries({ queryKey: ['patients'] })
      onCreated(patient)
    }
    onClose()
  }

  return (
    <Dialog
      {...createDialogHeader()}
      title="Crear Paciente"
      icon={<UserRound className="size-5" />}
      compactHeader
      bodyClassName="pt-3"
      size="2xl"
      onClose={() => void finish()}
    >
      <PatientForm
        branches={accessibleBranches}
        onSave={(values) =>
          create.mutateAsync(values).then((result) => result.patient.id)
        }
        onCancel={() => void finish()}
        submitting={create.isPending}
        hideTreatmentsTab
        submitLabel={submitLabel}
      />
    </Dialog>
  )
}
