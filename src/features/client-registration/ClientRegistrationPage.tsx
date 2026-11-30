import { useContext, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { DialogFooterContext } from '@/components/ui/dialog-footer'
import { ModalSection } from '@/components/ui/ModalSection'
import { PageHeader } from '@/components/ui/PageHeader'
import { useToast } from '@/components/ui/Toast'
import { usePurchaseRegistration } from './usePurchaseRegistration'
import { PatientQuickCreateDialog } from '@/features/patients/PatientQuickCreateDialog'
import { type PickerPatient } from '@/features/treatments/PatientPicker'
import { TreatmentForm } from '@/features/treatments/TreatmentForm'
import { ResponsibleSlotContext } from '@/features/treatments/responsible-slot'
import { api } from '@/lib/http'
import { useCan } from '@/lib/permissions'
import { formatPhone } from '@/lib/phone'
import type { paths } from '@/lib/api-types'
import type { TreatmentSaveValues } from '@/schemas/treatment'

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

function ResponsibleSlot() {
  return useContext(ResponsibleSlotContext)
}

export default function ClientRegistrationPage() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const canCreatePatient = useCan('patients:write')
  const canReadDoctors = useCan('doctors:read')
  const [patient, setPatient] = useState<PickerPatient | null>(null)
  const [patientFormOpen, setPatientFormOpen] = useState(false)
  const [footerSlot, setFooterSlot] = useState<HTMLElement | null>(null)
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

  const register = useMutation({
    mutationFn: (values: TreatmentSaveValues) => purchase.register(values),
    onSuccess: async () => {
      await Promise.all(
        [
          'treatments',
          'eligible-treatments',
          'board',
          'cycles',
          'patients',
          'dashboard',
        ].map((key) => queryClient.invalidateQueries({ queryKey: [key] })),
      )
      toast.push('Cliente creado con éxito.', 'success')
      purchase.reset()
      setPatient(null)
    },
  })

  const patientBlock = (
    <ModalSection
      icon={<UserRound className="size-4" />}
      title="Paciente"
      action={
        canCreatePatient && (
          <Button
            type="button"
            variant="ghost"
            className="size-6 px-0"
            aria-label="Crear paciente"
            title="Crear paciente"
            onClick={() => setPatientFormOpen(true)}
          >
            <Plus className="size-4" />
          </Button>
        )
      }
    >
      <div className="grid gap-1.5">
        <span className="text-ink text-sm font-medium">
          Paciente <span className="text-red-700">*</span>
        </span>
        {patient ? (
          <div className="border-border flex items-center justify-between gap-3 rounded-lg border bg-white px-3 py-2">
            <div className="min-w-0">
              <p className="text-ink truncate text-sm font-semibold">
                {patient.fullName}
              </p>
              <p className="text-muted truncate text-xs">
                ID: <span className="font-semibold">{patient.numericId}</span>
                {patient.phone ? ` · ${formatPhone(patient.phone)}` : ''}
              </p>
            </div>
            {canCreatePatient && (
              <Button
                type="button"
                variant="ghost"
                className="h-8 shrink-0 px-2 text-xs"
                onClick={() => setPatientFormOpen(true)}
              >
                Cambiar
              </Button>
            )}
          </div>
        ) : (
          <p className="text-muted text-xs leading-5">
            {canCreatePatient
              ? 'Presiona el botón + de arriba para crear el cliente.'
              : 'No tienes permiso para crear clientes.'}
          </p>
        )}
      </div>
      <ResponsibleSlot />
    </ModalSection>
  )

  return (
    <div className="animate-in -mt-4 flex h-full min-h-0 flex-col">
      <PageHeader
        title="Nuevo Registro"
        subtitle="Crea clientes rápido: paciente, medicamento y dónde compró."
      />
      <DialogFooterContext.Provider value={footerSlot}>
        <div className="border-border flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border bg-white shadow-sm">
          <div className="app-scroll grid min-h-0 flex-1 content-start gap-3 overflow-y-auto p-4">
            {!patient && (
              <div className="lg:w-[calc((100%-0.75rem)/2)] [&_[class*='gap-1.5']]:gap-0.5 [&_[data-modal-section]>div:first-child]:py-1.5 [&_[data-modal-section]>div:last-child]:gap-2 [&_[data-modal-section]>div:last-child]:p-3">
                {patientBlock}
              </div>
            )}
            {patient ? (
              <TreatmentForm
                key={patient.id}
                columns
                allowPastStart
                leadingBlock={patientBlock}
                trailingBlock={purchase.originBlock}
                submitLabel="Registrar Cliente"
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
                  register.reset()
                  return register.mutateAsync(values)
                }}
                onCancel={() => {
                  purchase.reset()
                  setPatient(null)
                }}
                submitting={register.isPending}
              />
            ) : (
              <p className="text-muted text-sm">
                Crea un cliente para completar el registro.
              </p>
            )}
          </div>
          <div ref={setFooterSlot} className="shrink-0 empty:hidden" />
        </div>
      </DialogFooterContext.Provider>
      {patientFormOpen && canCreatePatient && (
        <PatientQuickCreateDialog
          branches={branches.data?.data ?? []}
          onCreated={(createdPatient) => {
            setPatient(createdPatient as PickerPatient)
          }}
          onClose={() => setPatientFormOpen(false)}
        />
      )}
    </div>
  )
}
