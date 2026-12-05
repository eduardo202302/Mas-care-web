import { useContext, useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Pencil, Plus, Repeat, Search, UserRound, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ModalSection } from '@/components/ui/ModalSection'
import { api } from '@/lib/http'
import { formatPhone } from '@/lib/phone'
import { compareValues } from '@/lib/table-sort'
import { formatAgeLabel } from '@/schemas/patient'
import { cn } from '@/lib/cn'
import { toTitleCase } from '@/lib/titleCase'
import { ResponsibleSlotContext } from './responsible-slot'
import type { paths } from '@/lib/api-types'

type PatientList =
  paths['/api/v1/patients']['get']['responses'][200]['content']['application/json']
export type PickerPatient = PatientList['data'][number]

/** Edad y condición principal junto al nombre del paciente, cada una precedida por « · ». */
export function PatientNameExtras({
  patient,
}: {
  patient: { primaryConditionName?: string | null; birthDate?: string | null }
}) {
  const text = [
    formatAgeLabel(patient.birthDate?.slice(0, 10)),
    patient.primaryConditionName ?? '',
  ]
    .filter(Boolean)
    .map((part) => ` · ${part}`)
    .join('')
  return text ? <span className="text-muted font-normal">{text}</span> : null
}

const fieldClass =
  'border-border text-ink placeholder:text-muted/70 focus:border-tealmax focus:ring-tealmax/15 h-10 w-full rounded-lg border bg-white px-3 text-sm transition outline-none focus:ring-2'

function useDebounced(value: string, delay = 250) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(timer)
  }, [value, delay])
  return debounced
}

/** Sección "Paciente" del diálogo de Crear Tratamiento: busca en el servidor y fija un paciente. */
export function PatientPicker({
  value,
  onChange,
  branchId,
  inline = false,
  label = 'Paciente',
  required = true,
  fieldClassName,
  onCreate,
  onEdit,
  locked = false,
}: {
  value: PickerPatient | null
  onChange: (patient: PickerPatient | null) => void
  branchId?: string
  /** Sin tarjeta de sección y con la lista flotando, para usarlo dentro de una fila de filtros. */
  inline?: boolean
  label?: string
  required?: boolean
  fieldClassName?: string
  /** Si se pasa, muestra un "+" en el encabezado de la sección para crear un paciente. */
  onCreate?: () => void
  /** Si se pasa, muestra un botón "Editar" junto a "Cambiar" en el paciente elegido. */
  onEdit?: () => void
  /** Paciente fijo: oculta "Editar" y "Cambiar". */
  locked?: boolean
}) {
  const t = (text: string) => (inline ? toTitleCase(text) : text)
  const [search, setSearch] = useState('')
  const [listOpen, setListOpen] = useState(false)
  const responsible = useContext(ResponsibleSlotContext)
  const term = useDebounced(search.trim())
  const patients = useQuery({
    queryKey: ['patients', 'picker', { q: term, branchId }],
    queryFn: () => {
      const params = new URLSearchParams({ archived: 'false', rows: '20' })
      if (term) params.set('q', term)
      if (branchId) params.set('branchId', branchId)
      return api<PatientList>(`/api/v1/patients?${params.toString()}`)
    },
    enabled: !value,
  })
  const items = [...(patients.data?.data ?? [])].sort((a, b) =>
    compareValues(a.fullName, b.fullName),
  )
  // Un paciente recién creado llega sin su condición principal (se asocia después):
  // se completa desde su ficha.
  const needsCondition =
    Boolean(value) && value?.primaryConditionName === undefined
  const detail = useQuery({
    queryKey: ['patients', value?.id],
    queryFn: () =>
      api<PickerPatient>(
        `/api/v1/patients/${encodeURIComponent(value?.id ?? '')}`,
      ),
    enabled: needsCondition,
  })
  const selected =
    value && needsCondition && detail.data
      ? { ...value, primaryConditionName: detail.data.primaryConditionName }
      : value

  const field = (
    <div className={inline ? 'relative grid gap-1.5' : 'grid gap-1.5'}>
      <label
        htmlFor="treatment-patient"
        className="text-ink text-sm font-medium"
      >
        {label} {required && <span className="text-red-700">*</span>}
      </label>
      {value ? (
        <div className="border-border flex items-center justify-between gap-3 rounded-lg border bg-white px-3 py-2">
          <div className="min-w-0">
            <p className="text-ink truncate text-sm font-semibold">
              {value.fullName}
              <PatientNameExtras patient={selected ?? value} />
            </p>
            <p className="text-muted truncate text-xs">
              ID: <span className="font-semibold">{value.numericId}</span>
              {value.phone ? ` · ${formatPhone(value.phone)}` : ''}
            </p>
          </div>
          {!locked && (
            <div className="flex shrink-0 items-center gap-1">
              {onEdit && (
                <Button
                  type="button"
                  variant="soft"
                  className="h-7 px-2 text-xs"
                  onClick={onEdit}
                >
                  <Pencil className="size-3.5" />
                  {t('Editar')}
                </Button>
              )}
              <Button
                type="button"
                variant="soft"
                className="h-7 px-2 text-xs"
                onClick={() => {
                  onChange(null)
                  setSearch('')
                }}
              >
                <Repeat className="size-3.5" />
                {t('Cambiar')}
              </Button>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="relative">
            <Search className="text-muted absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <input
              id="treatment-patient"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setListOpen(true)
              }}
              onFocus={() => setListOpen(true)}
              onBlur={() => window.setTimeout(() => setListOpen(false), 120)}
              placeholder={t('Buscar por nombre, documento o teléfono…')}
              autoComplete="off"
              role="combobox"
              aria-expanded={listOpen}
              aria-controls="treatment-patient-options"
              aria-autocomplete="list"
              className={cn(fieldClass, 'pr-9 pl-9', fieldClassName)}
            />
            {search && (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => setSearch('')}
                className="text-muted hover:text-ink absolute top-1/2 right-2 -translate-y-1/2 rounded p-1"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
          {listOpen && (
            <div
              id="treatment-patient-options"
              role="listbox"
              aria-label="Pacientes"
              className={`app-scroll border-border max-h-56 overflow-y-auto rounded-lg border bg-white p-1 shadow-lg ${
                inline ? 'absolute top-full right-0 left-0 z-30 mt-1' : 'mt-1'
              }`}
            >
              {patients.isFetching ? (
                <p className="text-muted px-3 py-2 text-sm">{t('Buscando…')}</p>
              ) : items.length ? (
                items.map((patient) => (
                  <button
                    key={patient.id}
                    type="button"
                    role="option"
                    aria-selected={false}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      onChange(patient)
                      setListOpen(false)
                    }}
                    className="hover:bg-surface flex w-full flex-col items-start gap-0.5 rounded-md px-3 py-2 text-left"
                  >
                    <span className="text-ink text-sm font-medium">
                      {patient.fullName}
                    </span>
                    <span className="text-muted text-xs">
                      ID: {patient.numericId}
                      {patient.phone ? ` · ${formatPhone(patient.phone)}` : ''}
                    </span>
                  </button>
                ))
              ) : (
                <p className="text-muted px-3 py-2 text-sm">
                  {t('No encontramos pacientes con esa búsqueda.')}
                </p>
              )}
            </div>
          )}
          {patients.isError && (
            <p role="alert" className="text-xs text-red-700">
              {t('No pudimos cargar los pacientes.')}
            </p>
          )}
        </>
      )}
    </div>
  )
  if (inline) return field
  return (
    <ModalSection
      icon={<UserRound className="size-4" />}
      title="Paciente"
      action={
        onCreate && (
          <Button
            type="button"
            variant="circle"
            aria-label="Crear paciente"
            title="Crear paciente"
            onClick={onCreate}
          >
            <Plus className="size-4" />
          </Button>
        )
      }
    >
      {field}
      {responsible}
    </ModalSection>
  )
}

/** Sección "Paciente" de solo lectura para editar un tratamiento. */
export function TreatmentPatientCard({ patientId }: { patientId: string }) {
  const patient = useQuery({
    queryKey: ['patients', patientId],
    queryFn: () =>
      api<PickerPatient>(`/api/v1/patients/${encodeURIComponent(patientId)}`),
  })
  const responsible = useContext(ResponsibleSlotContext)
  return (
    <ModalSection icon={<UserRound className="size-4" />} title="Paciente">
      <div className="grid gap-1.5">
        <span className="text-ink text-sm font-medium">Paciente</span>
        <div className="border-border rounded-lg border bg-white px-3 py-2">
          {patient.data ? (
            <>
              <p className="text-ink truncate text-sm font-semibold">
                {patient.data.fullName}
                <PatientNameExtras patient={patient.data} />
              </p>
              <p className="text-muted truncate text-xs">
                ID:{' '}
                <span className="font-semibold">{patient.data.numericId}</span>
                {patient.data.phone
                  ? ` · ${formatPhone(patient.data.phone)}`
                  : ''}
              </p>
            </>
          ) : (
            <p className="text-muted text-sm">
              {patient.isError ? 'No pudimos cargar el paciente.' : 'Cargando…'}
            </p>
          )}
        </div>
      </div>
      {responsible}
    </ModalSection>
  )
}
