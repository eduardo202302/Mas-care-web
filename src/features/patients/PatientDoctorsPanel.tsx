import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Stethoscope, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { FormActions } from '@/components/ui/FormActions'
import { ModalSection } from '@/components/ui/ModalSection'
import { MultiSelect } from '@/components/ui/MultiSelect'
import { MoreBubble } from '@/components/ui/MoreBubble'
import { ApiError, api } from '@/lib/http'
import { formatExequatur } from '@/lib/exequatur'
import { formatPhone } from '@/lib/phone'
import { useCan } from '@/lib/permissions'
import { NewDoctorButton } from '@/features/doctors/NewDoctorButton'
import {
  PrincipalBadge,
  RelationActions,
  RelationList,
  RelationRow,
} from './RelationParts'
import { useDoctorPicker, type PickerDoctor } from './relationQueries'
import type { components } from '@/lib/api-types'

type DoctorLink = components['schemas']['PatientDoctorLink'] & {
  doctor: {
    id: string
    firstName: string
    lastName: string
    phone: string | null
    licenseNumber: string | null
    specialties: { specialty: { id: string; name: string } }[]
    medicalCenters: { medicalCenter: { id: string; name: string } }[]
  }
}
type DoctorLinkList = { data: DoctorLink[] }

export function doctorOptionLabel(doctor: PickerDoctor) {
  const specialty = doctor.specialties?.[0]?.specialty.name ?? ''
  const centers = doctor.medicalCenters ?? []
  const mainCenter = (centers.find((link) => link.isPrimary) ?? centers[0])
    ?.medicalCenter.name
  return [`${doctor.firstName} ${doctor.lastName}`, specialty, mainCenter]
    .filter(Boolean)
    .join(' · ')
}

/** Contenido de una fila de médico (compartido por el panel real y el de alta). */
export function DoctorRowContent({
  name,
  linkTo,
  isPrimary,
  specialties,
  licenseNumber,
  phone,
  medicalCenters,
  notes,
}: {
  name: string
  linkTo?: string
  isPrimary: boolean
  specialties: string[]
  licenseNumber: string | null | undefined
  phone: string | null | undefined
  medicalCenters: string[]
  notes?: string | null
}) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-2">
        <p className="text-ink text-sm font-semibold">
          {linkTo ? (
            <Link to={linkTo} className="hover:text-tealmax hover:underline">
              {name}
            </Link>
          ) : (
            name
          )}
        </p>
        <span className="text-muted text-xs">
          {licenseNumber ? formatExequatur(licenseNumber) : 'Sin colegiatura'}
        </span>
        {specialties.length > 0 && (
          <span className="text-tealmax flex items-center gap-1 text-xs font-medium">
            {specialties[0]}
            <MoreBubble
              label="Otras especialidades"
              items={specialties.slice(1)}
            />
          </span>
        )}
        {isPrimary && <PrincipalBadge className="" />}
      </div>
      <p className="text-muted mt-0.5 text-xs">
        {phone ? formatPhone(phone) : 'Sin teléfono'} ·{' '}
        {medicalCenters.length > 0
          ? medicalCenters.join(', ')
          : 'Sin centro médico'}
      </p>
      {notes && (
        <p className="text-muted mt-1 text-xs whitespace-pre-wrap">{notes}</p>
      )}
    </>
  )
}

/**
 * Diálogo "Agregar Médico": permite marcar varios médicos a la vez. No conoce
 * al paciente ni la API de vínculos: entrega la selección por `onSubmit` (el
 * panel real la envía al servidor; el de alta la guarda en memoria). Se monta
 * solo mientras está abierto.
 */
export function AddDoctorDialog({
  excludeIds,
  hasLinks,
  submitting = false,
  error,
  onSubmit,
  onClose,
}: {
  /** Médicos ya asociados: no se ofrecen en la lista. */
  excludeIds: Set<string>
  hasLinks: boolean
  submitting?: boolean
  error?: string | null
  onSubmit: (doctors: PickerDoctor[]) => void
  onClose: () => void
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const doctorOptions = useDoctorPicker()

  const availableDoctors = (doctorOptions.data?.data ?? []).filter(
    (doctor) => !excludeIds.has(doctor.id),
  )
  const selectedDoctors = selectedIds.flatMap((id) =>
    availableDoctors.filter((doctor) => doctor.id === id),
  )

  return (
    <Dialog
      title="Agregar Médico"
      description="Asocia doctores a este paciente."
      icon={<Stethoscope className="size-5" />}
      compactHeader
      bodyClassName="pt-3"
      onClose={onClose}
    >
      <form
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault()
          if (selectedDoctors.length) onSubmit(selectedDoctors)
        }}
      >
        <ModalSection
          icon={<Stethoscope className="size-4" />}
          title="Médico Asociado"
          action={
            <NewDoctorButton
              onCreated={(doctor) =>
                setSelectedIds((current) => [...current, doctor.id])
              }
            />
          }
        >
          <div className="grid gap-1.5">
            <span className="text-ink text-sm font-medium after:ml-0.5 after:text-red-600 after:content-['*']">
              Médicos
            </span>
            <MultiSelect
              label="Médicos disponibles"
              placeholder={
                doctorOptions.isPending
                  ? 'Cargando médicos…'
                  : 'Selecciona uno o varios médicos'
              }
              emptyText={
                hasLinks
                  ? 'Todos los médicos activos ya están asociados a este paciente.'
                  : 'Todavía no hay médicos activos. Créalos con el botón +.'
              }
              options={availableDoctors.map((doctor) => ({
                id: doctor.id,
                name: doctorOptionLabel(doctor),
              }))}
              value={selectedIds}
              onChange={setSelectedIds}
            />
            {doctorOptions.isError && (
              <p role="alert" className="text-xs text-red-700">
                No pudimos cargar la lista de médicos.{' '}
                {doctorOptions.error instanceof Error
                  ? doctorOptions.error.message
                  : ''}
              </p>
            )}
            {selectedDoctors.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {selectedDoctors.map((doctor) => (
                  <li
                    key={doctor.id}
                    className="border-tealmax/40 bg-tealmax/10 text-petroleo flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium"
                  >
                    {doctor.firstName} {doctor.lastName}
                    {doctor.licenseNumber &&
                      ` · ${formatExequatur(doctor.licenseNumber)}`}
                    <button
                      type="button"
                      aria-label={`Quitar ${doctor.firstName} ${doctor.lastName}`}
                      onClick={() =>
                        setSelectedIds((current) =>
                          current.filter((id) => id !== doctor.id),
                        )
                      }
                      className="text-muted hover:text-red-600"
                    >
                      <X className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </ModalSection>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <FormActions>
          <Button type="button" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={submitting || selectedIds.length === 0}
          >
            {submitting
              ? 'Guardando…'
              : selectedIds.length > 1
                ? `Agregar ${selectedIds.length} Médicos`
                : 'Agregar Médico'}
          </Button>
        </FormActions>
      </form>
    </Dialog>
  )
}

/** Lista de médicos de un paciente ya guardado. */
export function PatientDoctorsPanel({
  patientId,
  addOpen,
  onCloseAdd,
  onChanged,
}: {
  patientId: string
  /** El botón `+` del encabezado de la card controla este estado. */
  addOpen: boolean
  onCloseAdd: () => void
  /** Se llama tras agregar, quitar o cambiar la principal. */
  onChanged?: () => void
}) {
  const canWrite = useCan('patients:write')
  const canReadDoctors = useCan('doctors:read')
  const queryClient = useQueryClient()

  const links = useQuery({
    queryKey: ['patients', patientId, 'doctors'],
    queryFn: () =>
      api<DoctorLinkList>(
        `/api/v1/patients/${encodeURIComponent(patientId)}/doctors`,
      ),
    enabled: Boolean(patientId),
  })

  function invalidate() {
    onChanged?.()
    return queryClient.invalidateQueries({
      queryKey: ['patients', patientId, 'doctors'],
    })
  }
  const add = useMutation({
    mutationFn: async (doctorIds: string[]) => {
      for (const [index, doctorId] of doctorIds.entries()) {
        await api<DoctorLink>(
          `/api/v1/patients/${encodeURIComponent(patientId)}/doctors`,
          {
            method: 'POST',
            body: JSON.stringify({
              doctorId,
              isPrimary: !primaryLink && index === 0,
              notes: null,
            }),
          },
        )
      }
    },
    onSuccess: async () => {
      await invalidate()
      onCloseAdd()
    },
    onError: invalidate,
  })
  const setPrimary = useMutation({
    mutationFn: (targetDoctorId: string) =>
      api<DoctorLink>(
        `/api/v1/patients/${encodeURIComponent(patientId)}/doctors/${encodeURIComponent(targetDoctorId)}`,
        { method: 'PATCH', body: JSON.stringify({ isPrimary: true }) },
      ),
    onSuccess: invalidate,
  })
  const remove = useMutation({
    mutationFn: (targetDoctorId: string) =>
      api<DoctorLink>(
        `/api/v1/patients/${encodeURIComponent(patientId)}/doctors/${encodeURIComponent(targetDoctorId)}`,
        { method: 'PATCH', body: JSON.stringify({ isActive: false }) },
      ),
    onSuccess: invalidate,
  })

  const items = links.data?.data ?? []
  const primaryLink = items.find((link) => link.isPrimary)
  return (
    <>
      {links.isLoading ? (
        <p className="text-muted text-sm">Cargando médicos…</p>
      ) : links.isError ? (
        <p role="alert" className="text-sm text-red-700">
          No pudimos cargar los médicos del paciente.{' '}
          {links.error instanceof Error ? links.error.message : ''}
        </p>
      ) : items.length ? (
        <RelationList>
          {items.map((link) => (
            <RelationRow
              key={link.id}
              actions={
                canWrite && (
                  <RelationActions
                    onSetPrimary={
                      link.isPrimary
                        ? undefined
                        : () => setPrimary.mutate(link.doctorId)
                    }
                    onRemove={() => remove.mutate(link.doctorId)}
                  />
                )
              }
            >
              <DoctorRowContent
                name={`${link.doctor.firstName} ${link.doctor.lastName}`}
                linkTo={
                  canReadDoctors
                    ? `/medicos/${encodeURIComponent(link.doctorId)}`
                    : undefined
                }
                isPrimary={link.isPrimary}
                specialties={link.doctor.specialties.map(
                  (item) => item.specialty.name,
                )}
                licenseNumber={link.doctor.licenseNumber}
                phone={link.doctor.phone}
                medicalCenters={link.doctor.medicalCenters.map(
                  (item) => item.medicalCenter.name,
                )}
                notes={link.notes}
              />
            </RelationRow>
          ))}
        </RelationList>
      ) : (
        <p className="text-muted text-sm">Sin médicos asociados.</p>
      )}
      {addOpen && (
        // El diálogo cuelga del formulario del paciente: su submit no debe subir a él.
        <div onSubmit={(event) => event.stopPropagation()}>
          <AddDoctorDialog
            excludeIds={new Set(items.map((link) => link.doctorId))}
            hasLinks={items.length > 0}
            submitting={add.isPending}
            error={
              add.isError
                ? add.error instanceof ApiError
                  ? add.error.message
                  : 'No pudimos asociar al médico.'
                : null
            }
            onSubmit={(doctors) =>
              add.mutate(doctors.map((doctor) => doctor.id))
            }
            onClose={onCloseAdd}
          />
        </div>
      )}
    </>
  )
}
