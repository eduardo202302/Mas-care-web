import { useContext, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { DialogFooterContext } from '@/components/ui/dialog-footer'
import { ModalSection } from '@/components/ui/ModalSection'
import { PageHeader } from '@/components/ui/PageHeader'
import { useToast } from '@/components/ui/Toast'
import { MyCreatedCyclesTable } from './MyCreatedCyclesTable'
import { usePurchaseRegistration } from './usePurchaseRegistration'
import { PatientQuickCreateDialog } from '@/features/patients/PatientQuickCreateDialog'
import { PatientQuickEditDialog } from '@/features/patients/PatientQuickEditDialog'
import {
  PatientNameExtras,
  type PickerPatient,
} from '@/features/treatments/PatientPicker'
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
  const [patientEditOpen, setPatientEditOpen] = useState(false)
  const [footerSlot, setFooterSlot] = useState<HTMLElement | null>(null)
  const purchase = usePurchaseRegistration(patient)
  // Un paciente recién creado llega sin su condición principal: se completa desde su ficha.
  const needsCondition =
    Boolean(patient) && patient?.primaryConditionName === undefined
  const patientDetail = useQuery({
    queryKey: ['patients', patient?.id],
    queryFn: () =>
      api<PickerPatient>(
        `/api/v1/patients/${encodeURIComponent(patient?.id ?? '')}`,
      ),
    enabled: needsCondition,
  })
  const shownPatient =
    patient && needsCondition && patientDetail.data
      ? {
          ...patient,
          primaryConditionName: patientDetail.data.primaryConditionName,
        }
      : patient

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
      toast.push('Registro Creado con Éxito.', 'success')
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
            variant="circle"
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
        {patient && (
          <div className="border-border flex items-center justify-between gap-3 rounded-lg border bg-white px-3 py-2">
            <div className="min-w-0">
              <p className="text-ink truncate text-sm font-semibold">
                {patient.fullName}
                {shownPatient && <PatientNameExtras patient={shownPatient} />}
              </p>
              <p className="text-muted truncate text-xs">
                ID: <span className="font-semibold">{patient.numericId}</span>
                {patient.phone ? ` · ${formatPhone(patient.phone)}` : ''}
              </p>
            </div>
            {canCreatePatient && (
              <Button
                type="button"
                variant="soft"
                className="h-7 shrink-0 px-2 text-xs"
                onClick={() => setPatientEditOpen(true)}
              >
                <Pencil className="size-3.5" />
                Editar
              </Button>
            )}
          </div>
        )}
      </div>
      <ResponsibleSlot />
    </ModalSection>
  )

  return (
    <div className="animate-in -mt-7 flex h-full min-h-0 flex-col">
      <PageHeader
        className="mb-2"
        title="Nuevo Registro"
        subtitle="Registra la información del paciente y el tratamiento en 2 pasos."
        beside={
          patient && (
            <span className="bg-cuidado rounded-full px-2.5 py-0.5 text-xs font-bold text-white">
              Paso 2
            </span>
          )
        }
      />
      <DialogFooterContext.Provider value={footerSlot}>
        <div className="border-border flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border bg-white shadow-sm">
          <div
            className={
              patient
                ? 'app-scroll grid min-h-0 flex-1 content-start gap-3 overflow-y-auto p-4'
                : 'flex min-h-0 flex-1 flex-col gap-3 overflow-hidden p-4'
            }
          >
            {patient ? (
              <TreatmentForm
                columns
                allowPastStart
                leadingBlock={patientBlock}
                trailingBlock={purchase.originBlock}
                purchasedQuantity={purchase.purchasedQuantity}
                submitLabel="Registrar Tratamiento"
                medications={medications.data?.data ?? []}
                branches={branches.data?.data ?? []}
                doctors={doctors.data?.data ?? []}
                doctorsLoading={doctors.isLoading}
                patientId={patient.id}
                showAllDoctors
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
              <>
                <div className="border-border w-fit shrink-0 overflow-hidden rounded-xl border">
                  <div className="grid gap-0 bg-[#c8efd8] py-1.5 pr-16 pl-5">
                    <div className="flex items-center gap-2">
                      <UserRound className="text-cuidado size-5" />
                      <h3 className="text-petroleo text-lg font-semibold">
                        Paciente <span className="text-red-700">*</span>
                      </h3>
                      {canCreatePatient && (
                        <Button
                          type="button"
                          variant="circle"
                          aria-label="Crear paciente"
                          title="Crear paciente"
                          onClick={() => setPatientFormOpen(true)}
                        >
                          <Plus className="size-4" />
                        </Button>
                      )}
                    </div>
                    <p className="text-muted text-xs">
                      {canCreatePatient
                        ? 'Presiona el botón + de arriba para crear el paciente.'
                        : 'No tienes permiso para crear pacientes.'}
                    </p>
                  </div>
                </div>
                <MyCreatedCyclesTable />
              </>
            )}
          </div>
          <div ref={setFooterSlot} className="shrink-0 empty:hidden" />
        </div>
      </DialogFooterContext.Provider>
      {patientFormOpen && canCreatePatient && (
        <PatientQuickCreateDialog
          submitLabel="Siguiente"
          branches={branches.data?.data ?? []}
          onCreated={(createdPatient) => {
            setPatient(createdPatient as PickerPatient)
          }}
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
    </div>
  )
}
