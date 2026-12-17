import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { FieldPath } from 'react-hook-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Building2, Plus, Star, Stethoscope, User, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Dialog, createDialogHeader } from '@/components/ui/Dialog'
import { FormActions } from '@/components/ui/FormActions'
import { ModalSection } from '@/components/ui/ModalSection'
import { MultiSelect } from '@/components/ui/MultiSelect'
import { TextField } from '@/components/ui/TextField'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { useStatusDraftChanged } from '@/components/ui/StatusDraft'
import { ApiError, api } from '@/lib/http'
import { maskPhoneInput, PHONE_INPUT_MAX_LENGTH } from '@/lib/phone'
import type { components, paths } from '@/lib/api-types'
import {
  doctorSchema,
  LICENSE_NUMBER_MAX_INPUT,
  normalizeLicenseNumber,
  type DoctorBaseFormValues,
  type DoctorFormValues,
} from '@/schemas/doctor'
import type { MedicalSpecialtyFormValues } from '@/schemas/medicalSpecialty'
import type { MedicalCenterFormValues } from '@/schemas/medicalCenter'
import { useCan } from '@/lib/permissions'
import { MedicalSpecialtyForm } from '@/features/medical-specialties/MedicalSpecialtyForm'
import { MedicalCenterForm } from '@/features/medical-centers/MedicalCenterForm'

type DoctorRecord = components['schemas']['Doctor'] & {
  specialties?: { specialty: components['schemas']['MedicalSpecialty'] }[]
  medicalCenters?: (components['schemas']['DoctorMedicalCenterLink'] & {
    medicalCenter: components['schemas']['MedicalCenter']
  })[]
}
type SpecialtyList =
  paths['/api/v1/medical-specialties']['get']['responses'][200]['content']['application/json']
type MedicalCenterList =
  paths['/api/v1/medical-centers']['get']['responses'][200]['content']['application/json']

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="circle"
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <Plus className="size-4" />
    </Button>
  )
}

function SelectedList({
  items,
  onRemove,
  primaryId,
  onMakePrimary,
}: {
  items: { id: string; name: string }[]
  onRemove: (id: string) => void
  primaryId?: string | null
  onMakePrimary?: (id: string) => void
}) {
  if (!items.length)
    return (
      <p className="text-muted text-sm">Todavía no has seleccionado ninguno.</p>
    )
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li
          key={item.id}
          className="border-tealmax/40 bg-tealmax/10 text-petroleo flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium"
        >
          {item.name}
          {onMakePrimary &&
            (item.id === primaryId ? (
              <span className="bg-tealmax rounded-full px-2 py-0.5 text-[11px] font-semibold text-white">
                Principal
              </span>
            ) : (
              <button
                type="button"
                title="Marcar como principal"
                aria-label={`Poner ${item.name} como principal`}
                onClick={() => onMakePrimary(item.id)}
                className="group text-muted hover:text-tealmax"
              >
                <Star className="text-cuidado group-hover:fill-cuidado size-4" />
              </button>
            ))}
          <button
            type="button"
            aria-label={`Quitar ${item.name}`}
            onClick={() => onRemove(item.id)}
            className="text-muted hover:text-red-600"
          >
            <X className="size-3.5" />
          </button>
        </li>
      ))}
    </ul>
  )
}

export function DoctorForm({
  doctor,
  onSave,
  onCancel,
  submitting = false,
}: {
  doctor?: DoctorRecord
  onSave: (values: DoctorFormValues) => Promise<void>
  onCancel: () => void
  submitting?: boolean
}) {
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isDirty },
  } = useForm<DoctorBaseFormValues>({
    resolver: zodResolver(doctorSchema),
    defaultValues: doctor
      ? {
          firstName: doctor.firstName,
          lastName: doctor.lastName,
          licenseNumber: doctor.licenseNumber ?? '',
          phone: doctor.phone ?? '',
          email: doctor.email ?? '',
          notes: doctor.notes ?? '',
        }
      : {
          firstName: '',
          lastName: '',
          licenseNumber: '',
          phone: '',
          email: '',
          notes: '',
        },
  })
  const [initialSpecialtyIds] = useState<string[]>(
    () => doctor?.specialties?.map((link) => link.specialty.id) ?? [],
  )
  const [initialCenterIds] = useState<string[]>(
    () =>
      doctor?.medicalCenters
        ?.filter((link) => link.isActive)
        .map((link) => link.medicalCenterId) ?? [],
  )
  const [initialPrimaryId] = useState<string | null>(
    () =>
      doctor?.medicalCenters?.find((link) => link.isActive && link.isPrimary)
        ?.medicalCenterId ?? null,
  )
  const [specialtyIds, setSpecialtyIds] =
    useState<string[]>(initialSpecialtyIds)
  const [medicalCenterIds, setMedicalCenterIds] =
    useState<string[]>(initialCenterIds)
  const [primaryId, setPrimaryId] = useState<string | null>(initialPrimaryId)
  // Sin elección válida, el primer centro seleccionado es el principal.
  const effectivePrimaryId =
    primaryId && medicalCenterIds.includes(primaryId)
      ? primaryId
      : (medicalCenterIds[0] ?? null)
  const sameIds = (a: string[], b: string[]) =>
    a.length === b.length && a.every((id) => b.includes(id))
  const statusChanged = useStatusDraftChanged()
  const unchanged =
    Boolean(doctor) &&
    !isDirty &&
    !statusChanged &&
    sameIds(specialtyIds, initialSpecialtyIds) &&
    sameIds(medicalCenterIds, initialCenterIds) &&
    (effectivePrimaryId === (initialPrimaryId ?? initialCenterIds[0] ?? null))
  const specialtyOptions = useQuery({
    queryKey: ['medical-specialties', { isActive: 'true', rows: 100 }],
    queryFn: () =>
      api<SpecialtyList>('/api/v1/medical-specialties?isActive=true&rows=100'),
  })
  const centerOptions = useQuery({
    queryKey: ['medical-centers', { isActive: 'true', rows: 100 }],
    queryFn: () =>
      api<MedicalCenterList>('/api/v1/medical-centers?isActive=true&rows=100'),
  })
  const queryClient = useQueryClient()
  const canWriteSpecialties = useCan('specialties:write')
  const canWriteCenters = useCan('medical-centers:write')
  const [specialtyFormOpen, setSpecialtyFormOpen] = useState(false)
  const [centerFormOpen, setCenterFormOpen] = useState(false)
  const [createdSpecialties, setCreatedSpecialties] = useState<
    { id: string; name: string }[]
  >([])
  const [createdCenters, setCreatedCenters] = useState<
    { id: string; name: string }[]
  >([])
  const createSpecialty = useMutation({
    mutationFn: (values: MedicalSpecialtyFormValues) =>
      api<components['schemas']['MedicalSpecialty']>(
        '/api/v1/medical-specialties',
        {
          method: 'POST',
          body: JSON.stringify({
            name: values.name,
            description: values.description || null,
          }),
        },
      ),
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({ queryKey: ['medical-specialties'] })
      setCreatedSpecialties((current) =>
        current.some((item) => item.id === created.id)
          ? current
          : [...current, { id: created.id, name: created.name }],
      )
      setSpecialtyIds((current) =>
        current.includes(created.id) ? current : [...current, created.id],
      )
      setSpecialtyFormOpen(false)
    },
  })
  const createCenter = useMutation({
    mutationFn: (values: MedicalCenterFormValues) =>
      api<components['schemas']['MedicalCenter']>('/api/v1/medical-centers', {
        method: 'POST',
        body: JSON.stringify({
          name: values.name,
          centerType: values.centerType,
          rnc: values.rnc || null,
          phone: values.phone || null,
          email: values.email || null,
          addressDetails: {
            ...(values.address ? { address: values.address } : {}),
            ...(values.state ? { region: values.state } : {}),
            ...(values.city ? { city: values.city } : {}),
            ...(values.sector ? { sector: values.sector } : {}),
            ...(values.latitude ? { latitude: Number(values.latitude) } : {}),
            ...(values.longitude
              ? { longitude: Number(values.longitude) }
              : {}),
          },
          notes: values.notes || null,
        }),
      }),
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({ queryKey: ['medical-centers'] })
      setCreatedCenters((current) =>
        current.some((item) => item.id === created.id)
          ? current
          : [...current, { id: created.id, name: created.name }],
      )
      setMedicalCenterIds((current) =>
        current.includes(created.id) ? current : [...current, created.id],
      )
      setCenterFormOpen(false)
    },
  })

  function removeSpecialty(id: string) {
    setSpecialtyIds((current) => current.filter((value) => value !== id))
  }
  function removeMedicalCenter(id: string) {
    setMedicalCenterIds((current) => current.filter((value) => value !== id))
  }

  async function submit(values: DoctorBaseFormValues) {
    try {
      await onSave({
        ...values,
        specialtyIds,
        medicalCenterIds,
        primaryMedicalCenterId: effectivePrimaryId,
      })
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.status === 400 &&
        error.fields &&
        typeof error.fields === 'object'
      ) {
        for (const [key, message] of Object.entries(error.fields)) {
          if (key in doctorSchema.shape && typeof message === 'string')
            setError(key as FieldPath<DoctorBaseFormValues>, {
              type: 'server',
              message,
            })
        }
      } else if (error instanceof ApiError && error.status === 409) {
        setError('licenseNumber', { type: 'server', message: error.message })
      } else {
        setError('root.server' as FieldPath<DoctorBaseFormValues>, {
          type: 'server',
          message:
            error instanceof Error
              ? error.message
              : 'No pudimos guardar al médico.',
        })
      }
    }
  }

  const specialtyNameById = useMemo(() => {
    const map = new Map<string, string>()
    for (const link of doctor?.specialties ?? [])
      map.set(link.specialty.id, link.specialty.name)
    for (const item of createdSpecialties) map.set(item.id, item.name)
    for (const item of specialtyOptions.data?.data ?? [])
      map.set(item.id, item.name)
    return map
  }, [createdSpecialties, doctor, specialtyOptions.data])
  const centerNameById = useMemo(() => {
    const map = new Map<string, string>()
    for (const link of doctor?.medicalCenters ?? [])
      map.set(link.medicalCenterId, link.medicalCenter.name)
    for (const item of createdCenters) map.set(item.id, item.name)
    for (const item of centerOptions.data?.data ?? [])
      map.set(item.id, item.name)
    return map
  }, [centerOptions.data, createdCenters, doctor])
  const specialtyPickerOptions = useMemo(
    () =>
      (specialtyOptions.data?.data ?? []).map((item) => ({
        id: item.id,
        name: item.name,
      })),
    [specialtyOptions.data],
  )
  const centerPickerOptions = useMemo(
    () =>
      (centerOptions.data?.data ?? []).map((item) => ({
        id: item.id,
        name: item.name,
      })),
    [centerOptions.data],
  )
  const selectedSpecialties = useMemo(
    () =>
      specialtyIds.map((id) => ({
        id,
        name: specialtyNameById.get(id) ?? id,
      })),
    [specialtyIds, specialtyNameById],
  )
  const selectedCenters = useMemo(
    () =>
      medicalCenterIds.map((id) => ({
        id,
        name: centerNameById.get(id) ?? id,
      })),
    [centerNameById, medicalCenterIds],
  )

  return (
    <>
      <form
        noValidate
        onSubmit={handleSubmit(submit)}
        className="grid gap-2 [&_[class*='gap-1.5']]:gap-0.5 [&_[data-modal-section]>div:first-child]:py-1.5 [&_[data-modal-section]>div:last-child]:gap-2 [&_[data-modal-section]>div:last-child]:p-3 [&_button[aria-haspopup]]:h-[2.375rem] [&_input]:h-[2.375rem] [&_label]:text-[15px] [&_textarea]:min-h-14"
      >
        <ModalSection
          icon={<User className="size-4" />}
          title="Datos del Médico"
          collapsible
          defaultCollapsed={false}
        >
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <TextField
              label="Nombre"
              required
              {...register('firstName')}
              error={errors.firstName?.message}
            />
            <TextField
              label="Apellido"
              required
              {...register('lastName')}
              error={errors.lastName?.message}
            />
            <TextField
              label="Número de colegiatura (Exequátur)"
              required
              maxLength={LICENSE_NUMBER_MAX_INPUT}
              placeholder="123456789"
              {...register('licenseNumber')}
              onChange={(event) =>
                setValue(
                  'licenseNumber',
                  normalizeLicenseNumber(event.target.value),
                  { shouldDirty: true },
                )
              }
              error={errors.licenseNumber?.message}
            />
            <TextField
              label="Teléfono"
              required
              maxLength={PHONE_INPUT_MAX_LENGTH}
              type="tel"
              inputMode="tel"
              placeholder="(809) 555-1234"
              {...register('phone')}
              onChange={(event) =>
                setValue('phone', maskPhoneInput(event.target.value), {
                  shouldDirty: true,
                })
              }
              error={errors.phone?.message}
            />
            <div className="sm:col-span-2">
              <TextField
                label="Correo electrónico"
                type="email"
                {...register('email')}
                error={errors.email?.message}
              />
            </div>
            <div className="sm:col-span-2">
              <TextAreaField
                label="Notas"
                {...register('notes')}
                error={errors.notes?.message}
              />
            </div>
          </div>
        </ModalSection>
        <ModalSection
          icon={<Stethoscope className="size-4" />}
          title="Especialidades"
          collapsible
          defaultCollapsed={false}
          action={
            canWriteSpecialties && (
              <AddButton
                label="Crear Especialidad"
                onClick={() => setSpecialtyFormOpen(true)}
              />
            )
          }
        >
          {specialtyOptions.isLoading ? null : (
            <>
              <div className="flex flex-wrap items-start gap-2">
                <MultiSelect
                  label="Especialidades disponibles"
                  placeholder="Seleccionar especialidades"
                  emptyText="Sin especialidades registradas."
                  options={specialtyPickerOptions}
                  value={specialtyIds}
                  onChange={setSpecialtyIds}
                />
              </div>
              {specialtyOptions.isError && (
                <p role="alert" className="text-sm text-red-700">
                  No pudimos cargar las especialidades.{' '}
                  {specialtyOptions.error instanceof Error
                    ? specialtyOptions.error.message
                    : ''}
                </p>
              )}
              <SelectedList
                items={selectedSpecialties}
                onRemove={removeSpecialty}
              />
            </>
          )}
        </ModalSection>
        <ModalSection
          icon={<Building2 className="size-4" />}
          title="Centros Médicos"
          collapsible
          defaultCollapsed={false}
          action={
            canWriteCenters && (
              <AddButton
                label="Crear Centro Médico"
                onClick={() => setCenterFormOpen(true)}
              />
            )
          }
        >
          {centerOptions.isLoading ? null : (
            <>
              <div className="flex flex-wrap items-start gap-2">
                <MultiSelect
                  label="Centros médicos disponibles"
                  placeholder="Seleccionar centros médicos"
                  emptyText="Sin centros médicos registrados."
                  options={centerPickerOptions}
                  value={medicalCenterIds}
                  onChange={setMedicalCenterIds}
                />
              </div>
              {centerOptions.isError && (
                <p role="alert" className="text-sm text-red-700">
                  No pudimos cargar los centros médicos.{' '}
                  {centerOptions.error instanceof Error
                    ? centerOptions.error.message
                    : ''}
                </p>
              )}
              <SelectedList
                items={selectedCenters}
                onRemove={removeMedicalCenter}
                primaryId={effectivePrimaryId}
                onMakePrimary={setPrimaryId}
              />
            </>
          )}
        </ModalSection>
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
            disabled={submitting || unchanged}
            title={
              unchanged && !submitting
                ? 'No hay cambios para guardar'
                : undefined
            }
          >
            {submitting
              ? 'Guardando…'
              : doctor
                ? 'Guardar Cambios'
                : 'Crear Médico'}
          </Button>
        </FormActions>
      </form>
      {specialtyFormOpen && (
        <Dialog
          {...createDialogHeader()}
          title="Crear Especialidad"
          icon={<Stethoscope className="size-5" />}
          compactHeader
          bodyClassName="pt-3"
          onClose={() => setSpecialtyFormOpen(false)}
        >
          <MedicalSpecialtyForm
            onSave={(values) =>
              createSpecialty.mutateAsync(values).then(() => undefined)
            }
            onCancel={() => setSpecialtyFormOpen(false)}
            submitting={createSpecialty.isPending}
          />
        </Dialog>
      )}
      {centerFormOpen && (
        <Dialog
          {...createDialogHeader()}
          title="Crear Centro Médico"
          icon={<Building2 className="size-5" />}
          compactHeader
          bodyClassName="pt-3"
          size="lg"
          onClose={() => setCenterFormOpen(false)}
        >
          <MedicalCenterForm
            onSave={(values) =>
              createCenter.mutateAsync(values).then(() => undefined)
            }
            onCancel={() => setCenterFormOpen(false)}
            submitting={createCenter.isPending}
          />
        </Dialog>
      )}
    </>
  )
}
