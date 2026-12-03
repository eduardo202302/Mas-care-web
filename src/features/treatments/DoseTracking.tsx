import { Select } from '@/components/ui/Select'
import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Clock, ShieldCheck, Upload } from 'lucide-react'
import { api } from '@/lib/http'
import { useCan } from '@/lib/permissions'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { FormActions } from '@/components/ui/FormActions'
import { ModalSection } from '@/components/ui/ModalSection'
import { TextField } from '@/components/ui/TextField'
import { TextAreaField } from '@/components/ui/TextAreaField'
import {
  buildDoseScheduleFields,
  defaultDoseFrequencyValue,
  frequencyColumns,
  frequencyFromFields,
  isDoseFrequencyValid,
  loadDoseFrequencyFromSchedule,
  todayInputValue,
  type DoseFrequencyType,
  type FrequencyMode,
  type PendingDoseChange,
} from '@/lib/treatments'
import { DoseFrequencyRow } from './DoseFrequencyRow'
import { NewDoctorButton } from '@/features/doctors/NewDoctorButton'
import type { paths } from '@/lib/api-types'

type DoctorList =
  paths['/api/v1/doctors']['get']['responses'][200]['content']['application/json']

const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

function addDaysToDateString(dateStr: string, days: number) {
  const date = new Date(`${dateStr}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

/** Abre un archivo protegido en una pestaña nueva (visor del navegador) en vez de descargarlo. */
export async function openFile(url: string) {
  // La pestaña se abre de forma síncrona (dentro del clic) para que el bloqueador de popups no la frene.
  const tab = window.open('', '_blank')
  try {
    const response = await fetch(url, { credentials: 'include' })
    if (!response.ok)
      throw new Error(`No se pudo abrir el archivo (${response.status})`)
    const blob = await response.blob()
    const objectUrl = URL.createObjectURL(blob)
    if (tab) tab.location.href = objectUrl
    else window.location.assign(objectUrl)
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000)
  } catch (error) {
    tab?.close()
    throw error
  }
}

type DoseSchedule = {
  id: string
  dosePerIntake: string
  times: string[]
  frequencyType: DoseFrequencyType
  intervalHours: number | null
  anchorAt: string | null
  weekdays: number[]
  monthdays: number[]
  effectiveFrom: string
  effectiveTo: string | null
  reason: string | null
  authorizedBy: string | null
  authorizationNote: string | null
  authorizationDocumentPath: string | null
}

/** Active (or most recent) dosing schedule, with the form to open a new version when the dose or schedule changes. */
function scheduleFormKey(values: {
  dosePerIntake: string
  effectiveFrom: string
  freq: unknown[]
  extras: unknown[]
}): string {
  const dose = Number(values.dosePerIntake)
  return JSON.stringify([
    Number.isNaN(dose) ? values.dosePerIntake : dose,
    values.effectiveFrom,
    values.freq,
    values.extras,
  ])
}

/** Aviso del cambio de dosis que queda pendiente hasta marcar la reposición como entregada. */
function PendingDoseNotice({
  change,
  doseUnit,
  onDiscard,
}: {
  change: PendingDoseChange
  doseUnit?: string
  onDiscard?: () => void
}) {
  const columns = frequencyColumns(frequencyFromFields(change))
  return (
    <div
      role="status"
      className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950"
    >
      <p className="font-semibold">Cambio pendiente</p>
      <p className="mt-0.5 text-xs">
        No se aplica todavía: el tratamiento se actualiza cuando marques esta
        reposición como entregada.
      </p>
      <dl className="mt-2 grid grid-cols-3 gap-x-4 gap-y-1">
        <div>
          <dt className="text-xs opacity-70">Cantidad</dt>
          <dd className="font-medium">
            {change.dose_per_intake} {doseUnit || ''}
          </dd>
        </div>
        <div>
          <dt className="text-xs opacity-70">Frecuencia</dt>
          <dd className="font-medium">{columns.frequency}</dd>
        </div>
        <div>
          <dt className="text-xs opacity-70">Toma</dt>
          <dd className="font-medium">{columns.whenToTake}</dd>
        </div>
      </dl>
      {onDiscard && (
        <Button
          type="button"
          variant="ghost"
          className="mt-2 h-8 px-2 text-xs"
          onClick={onDiscard}
        >
          Descartar cambio
        </Button>
      )}
    </div>
  )
}

export function DoseScheduleCard({
  treatmentId,
  medicationLabel,
  doseUnit,
  open: openProp,
  onOpenChange,
  showChangeButton = true,
  deferred,
}: {
  treatmentId: string
  /** Nombre del medicamento, para la columna "Producto" de la fila de frecuencia. */
  medicationLabel?: string
  doseUnit?: string
  /**
   * Modo diferido (desde una reposición): "Modificar Dosis" no cambia el
   * tratamiento; deja el cambio pendiente en `pending`/`onChange` y se aplica
   * recién al marcar la reposición como entregada.
   */
  deferred?: {
    pending: PendingDoseChange | null
    onChange: (change: PendingDoseChange | null) => void
  }
  /** Control externo del formulario (lo abre el menú de Acciones). */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** En `false` oculta "Modificar dosis"/"Definir horario", para mostrar la card solo de lectura (p.ej. junto a los datos del paciente). */
  showChangeButton?: boolean
}) {
  const queryClient = useQueryClient()
  const canWrite = useCan('treatments:write')
  const [openState, setOpenState] = useState(false)
  const open = openProp ?? openState
  const setOpen = onOpenChange ?? setOpenState
  const [downloadError, setDownloadError] = useState<string | null>(null)
  const [dosePerIntake, setDosePerIntake] = useState('')
  const [showFrequencyError, setShowFrequencyError] = useState(false)
  const [effectiveFrom, setEffectiveFrom] = useState(() => todayInputValue())
  const [mode, setMode] = useState<FrequencyMode>('hours')
  const [hoursPreset, setHoursPreset] = useState<string>('8')
  const [customHours, setCustomHours] = useState('')
  const [daysPreset, setDaysPreset] = useState<string>('30')
  const [customDays, setCustomDays] = useState('')
  const [startTime, setStartTime] = useState('08:00')
  const [weekdays, setWeekdays] = useState<number[]>([])
  const [monthdays, setMonthdays] = useState<number[]>([])
  const [weekdayTimes, setWeekdayTimes] = useState<string[]>(
    defaultDoseFrequencyValue().weekdayTimes,
  )
  const [reason, setReason] = useState('')
  const [authorizedBy, setAuthorizedBy] = useState('')
  const [authorizedByDoctorId, setAuthorizedByDoctorId] = useState('')
  const [authorizationNote, setAuthorizationNote] = useState('')
  const [file, setFile] = useState<File | null>(null)
  // Instantánea del formulario tras precargarlo con el horario activo.
  const [prefillKey, setPrefillKey] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const doctorOptions = useQuery({
    queryKey: ['doctors', 'picker'],
    queryFn: () => api<DoctorList>('/api/v1/doctors?isActive=true&rows=100'),
    enabled: open,
  })

  const schedules = useQuery({
    queryKey: ['treatments', treatmentId, 'dose-schedules'],
    queryFn: () =>
      api<{ data: DoseSchedule[] }>(
        `/api/v1/treatments/${encodeURIComponent(treatmentId)}/dose-schedules`,
      ),
  })
  const active = schedules.data?.data.find((row) => !row.effectiveTo)
  const isChange = Boolean(active)
  // Una versión que empieza hoy o más adelante todavía no tiene historial: un cambio para hoy (o para esa fecha)
  // la reemplaza. Si la activa empezó antes, la nueva debe empezar después de su inicio.
  const activeStart = active?.effectiveFrom.slice(0, 10)
  const minEffectiveFrom = !activeStart
    ? undefined
    : activeStart >= todayInputValue()
      ? todayInputValue()
      : addDaysToDateString(activeStart, 1)

  /** Precarga los controles de frecuencia a partir del horario activo. */
  function loadFrequencyFromSchedule(schedule: DoseSchedule) {
    const value = loadDoseFrequencyFromSchedule(schedule)
    setMode(value.frequencyMode)
    setHoursPreset(value.hoursPreset)
    setCustomHours(value.customHours)
    setDaysPreset(value.daysPreset)
    setCustomDays(value.customDays)
    setStartTime(value.startTime)
    setWeekdays(value.weekdays)
    setMonthdays(value.monthdays)
    setWeekdayTimes(value.weekdayTimes)
  }

  function resetFrequencyFields() {
    setMode('hours')
    setHoursPreset('8')
    setCustomHours('')
    setDaysPreset('30')
    setCustomDays('')
    setStartTime('08:00')
    setWeekdays([])
    setMonthdays([])
    setWeekdayTimes([''])
  }

  /**
   * Carga el formulario con los datos reales justo antes de abrirlo, para
   * que nunca se quede con texto a medio escribir de una vez anterior que se
   * cerró sin guardar - cada apertura empieza desde la verdad (el horario
   * activo, o valores en blanco si todavía no hay ninguno).
   */
  // Precarga el formulario con el horario activo. Se ejecuta al abrirlo.
  function prefillForm() {
    if (active) {
      setDosePerIntake(active.dosePerIntake)
      loadFrequencyFromSchedule(active)
      const today = todayInputValue()
      const activeFrom = active.effectiveFrom.slice(0, 10)
      const from = activeFrom > today ? activeFrom : today
      setEffectiveFrom(from)
      const freq = loadDoseFrequencyFromSchedule(active)
      setPrefillKey(
        scheduleFormKey({
          dosePerIntake: active.dosePerIntake,
          effectiveFrom: from,
          freq: [
            freq.frequencyMode,
            freq.hoursPreset,
            freq.customHours,
            freq.daysPreset,
            freq.customDays,
            freq.startTime,
            freq.weekdays,
            freq.monthdays,
            freq.weekdayTimes,
          ],
          extras: ['', '', '', '', false],
        }),
      )
    } else {
      setPrefillKey(null)
      setDosePerIntake('')
      resetFrequencyFields()
      setEffectiveFrom(todayInputValue())
    }
    setReason('')
    setAuthorizedBy('')
    setAuthorizedByDoctorId('')
    setAuthorizationNote('')
    setFile(null)
  }
  const prepared = useRef(false)
  useEffect(() => {
    if (!open) {
      prepared.current = false
      return
    }
    if (prepared.current) return
    prepared.current = true
    prefillForm()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const unchanged =
    isChange &&
    prefillKey !== null &&
    scheduleFormKey({
      dosePerIntake,
      effectiveFrom,
      freq: [
        mode,
        hoursPreset,
        customHours,
        daysPreset,
        customDays,
        startTime,
        weekdays,
        monthdays,
        weekdayTimes,
      ],
      extras: [
        reason.trim(),
        authorizedBy.trim(),
        authorizedByDoctorId,
        authorizationNote.trim(),
        file !== null,
      ],
    }) === prefillKey

  const isFrequencyValid = isDoseFrequencyValid({
    frequencyMode: mode,
    hoursPreset,
    customHours,
    daysPreset,
    customDays,
    startTime,
    weekdays,
    monthdays,
    weekdayTimes,
  })

  /** Campos del cambio de dosis, tal como los espera `POST .../dose-schedules` (sin vigencia ni archivo). */
  function scheduleFields(): PendingDoseChange {
    return {
      dose_per_intake: dosePerIntake,
      ...buildDoseScheduleFields(
        {
          frequencyMode: mode,
          hoursPreset,
          customHours,
          daysPreset,
          customDays,
          startTime,
          weekdays,
          monthdays,
          weekdayTimes,
        },
        effectiveFrom,
      ),
      ...(reason.trim() ? { reason: reason.trim() } : {}),
      ...(authorizedBy.trim() ? { authorized_by: authorizedBy.trim() } : {}),
      ...(authorizationNote.trim()
        ? { authorization_note: authorizationNote.trim() }
        : {}),
    }
  }

  const create = useMutation({
    mutationFn: () => {
      const form = new FormData()
      form.set('effective_from', effectiveFrom)
      for (const [key, value] of Object.entries(scheduleFields()))
        form.set(key, value)
      if (file) form.set('authorization_document', file)
      return api(
        `/api/v1/treatments/${encodeURIComponent(treatmentId)}/dose-schedules`,
        { method: 'POST', body: form },
      )
    },
    onSuccess: async () => {
      // La dosis también cambia el fin de cobertura y lo que muestran las tarjetas de tratamiento, el tablero y el panel.
      await Promise.all(
        ['treatments', 'cycles', 'board', 'dashboard', 'patients'].map((key) =>
          queryClient.invalidateQueries({ queryKey: [key] }),
        ),
      )
      setOpen(false)
      setReason('')
      setAuthorizedBy('')
      setAuthorizedByDoctorId('')
      setAuthorizationNote('')
      setFile(null)
    },
  })

  const columns = active ? frequencyColumns(active) : null

  return (
    <>
      <ModalSection
        icon={<Clock className="size-4" />}
        title="Programación de Dosis"
        className="min-w-0"
        collapsible
        defaultCollapsed={false}
      >
        {active && columns ? (
          <dl className="grid grid-cols-[1fr_1fr_auto] gap-x-4 gap-y-2 text-sm">
            <div>
              <dt className="text-muted">Cantidad</dt>
              <dd className="text-ink mt-0.5 font-medium">
                {active.dosePerIntake}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Unidad</dt>
              <dd className="text-ink mt-0.5 font-medium">
                {doseUnit || 'unidad'}
              </dd>
            </div>
            <div className="justify-self-end">
              {canWrite && showChangeButton && (
                <Button
                  type="button"
                  variant="primary"
                  className="h-7 px-2 text-xs"
                  onClick={() => setOpen(true)}
                >
                  Modificar Dosis
                </Button>
              )}
            </div>
            <div>
              <dt className="text-muted">Frecuencia</dt>
              <dd className="text-ink mt-0.5 font-medium">
                {columns.frequency}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Toma</dt>
              <dd className="text-ink mt-0.5 font-medium">
                {columns.whenToTake}
              </dd>
            </div>
            {active.authorizationDocumentPath && (
              <div className="col-span-3">
                <Button
                  type="button"
                  onClick={() => {
                    setDownloadError(null)
                    openFile(
                      `${API_URL}/api/v1/treatments/${encodeURIComponent(treatmentId)}/dose-schedules/${encodeURIComponent(active.id)}/authorization-document`,
                    ).catch((error: unknown) =>
                      setDownloadError(
                        error instanceof Error
                          ? error.message
                          : 'No se pudo abrir el documento',
                      ),
                    )
                  }}
                >
                  Ver Documento de Autorización
                </Button>
                {downloadError && (
                  <p role="alert" className="mt-1 text-xs text-red-700">
                    {downloadError}
                  </p>
                )}
              </div>
            )}
          </dl>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <p className="text-muted text-sm">
              Este tratamiento todavía no tiene programación de dosis.
            </p>
            {canWrite && showChangeButton && (
              <Button type="button" onClick={() => setOpen(true)}>
                Definir Horario
              </Button>
            )}
          </div>
        )}
        {deferred?.pending && (
          <PendingDoseNotice
            change={deferred.pending}
            doseUnit={doseUnit}
            onDiscard={canWrite ? () => deferred.onChange(null) : undefined}
          />
        )}
      </ModalSection>

      {open && (
        <Dialog
          title={isChange ? 'Modificar Dosis' : 'Definir Programación de Dosis'}
          description={
            deferred
              ? 'El cambio no se aplica ahora: queda pendiente y se aplica al tratamiento cuando marques esta reposición como entregada.'
              : isChange
                ? 'Cierra el horario activo y abre uno nuevo. Requiere autorización médica.'
                : 'Define cuántas unidades y a qué horas se toma este medicamento.'
          }
          icon={<Clock className="size-5" />}
          compactHeader
          bodyClassName="pt-3"
          onClose={() => setOpen(false)}
        >
          <form
            className="grid gap-5"
            onSubmit={(event) => {
              event.preventDefault()
              if (!dosePerIntake) return
              if (!isFrequencyValid) {
                setShowFrequencyError(true)
                return
              }
              if (deferred) {
                // No se toca el tratamiento: el cambio queda pendiente en la reposición.
                deferred.onChange(scheduleFields())
                setOpen(false)
                return
              }
              create.mutate()
            }}
          >
            <ModalSection
              icon={<Clock className="size-4" />}
              title={medicationLabel || 'Medicamento'}
            >
              <DoseFrequencyRow
                alwaysShowToma
                quantity={dosePerIntake}
                onQuantityChange={setDosePerIntake}
                unit={doseUnit ?? ''}
                value={{
                  frequencyMode: mode,
                  hoursPreset,
                  customHours,
                  daysPreset,
                  customDays,
                  startTime,
                  weekdays,
                  monthdays,
                  weekdayTimes,
                }}
                onChange={(next) => {
                  setMode(next.frequencyMode)
                  setHoursPreset(next.hoursPreset)
                  setCustomHours(next.customHours)
                  setDaysPreset(next.daysPreset)
                  setCustomDays(next.customDays)
                  setStartTime(next.startTime)
                  setWeekdays(next.weekdays)
                  setMonthdays(next.monthdays)
                  setWeekdayTimes(next.weekdayTimes)
                }}
              />
              {showFrequencyError && !isFrequencyValid && (
                <p role="alert" className="text-xs text-red-700">
                  Campo requerido. Selecciona los días y al menos una hora de
                  toma.
                </p>
              )}
              {!deferred && (
                <div className="flex items-end gap-3">
                  <TextField
                    label="Vigente desde"
                    hint="Día en que empieza a aplicarse el cambio de dosis. Puede ser hoy o una fecha futura."
                    type="date"
                    required
                    className="w-40"
                    min={minEffectiveFrom}
                    value={effectiveFrom}
                    onChange={(event) => setEffectiveFrom(event.target.value)}
                  />
                </div>
              )}
              <TextAreaField
                label="Motivo (opcional)"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
            </ModalSection>
            {isChange && (
              <ModalSection
                icon={<ShieldCheck className="size-4" />}
                title="Autorización Médica"
              >
                <div className="grid gap-1.5">
                  <label
                    htmlFor="authorized-by-doctor"
                    className="text-ink text-sm font-medium"
                  >
                    Autorizado por
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <Select
                      id="authorized-by-doctor"
                      value={authorizedByDoctorId}
                      onChange={(event) => {
                        const id = event.target.value
                        setAuthorizedByDoctorId(id)
                        const doctor = (doctorOptions.data?.data ?? []).find(
                          (item) => item.id === id,
                        )
                        setAuthorizedBy(
                          doctor
                            ? `${doctor.firstName} ${doctor.lastName}`.trim()
                            : '',
                        )
                      }}
                      disabled={doctorOptions.isPending}
                      className="border-border text-ink focus:border-tealmax focus:ring-tealmax/15 h-10 min-w-0 flex-1 rounded-lg border bg-white px-3 text-sm outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
                    >
                      <option value="">
                        {doctorOptions.isPending
                          ? 'Cargando médicos…'
                          : doctorOptions.isError
                            ? 'No se pudieron cargar los médicos'
                            : 'Selecciona un médico'}
                      </option>
                      {(doctorOptions.data?.data ?? []).map((doctor) => (
                        <option key={doctor.id} value={doctor.id}>
                          {doctor.firstName} {doctor.lastName}
                        </option>
                      ))}
                    </Select>
                    <NewDoctorButton
                      onCreated={(doctor) => {
                        setAuthorizedByDoctorId(doctor.id)
                        setAuthorizedBy(
                          `${doctor.firstName} ${doctor.lastName}`.trim(),
                        )
                      }}
                    />
                  </div>
                  {doctorOptions.isError && (
                    <p role="alert" className="text-xs text-red-700">
                      No pudimos cargar la lista de médicos.
                    </p>
                  )}
                </div>
                <TextAreaField
                  label="Nota de autorización"
                  value={authorizationNote}
                  onChange={(event) => setAuthorizationNote(event.target.value)}
                />
                {!deferred && (
                  <div className="grid gap-1.5">
                    <span className="text-ink text-sm font-medium">
                      Documento de autorización
                    </span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      onChange={(event) =>
                        setFile(event.target.files?.[0] ?? null)
                      }
                      className="hidden"
                    />
                    <Button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-fit"
                    >
                      <Upload className="size-4" />
                      {file ? file.name : 'Subir Documento'}
                    </Button>
                  </div>
                )}
              </ModalSection>
            )}
            {create.isError && (
              <p role="alert" className="text-sm text-red-700">
                {create.error.message}
              </p>
            )}
            <FormActions>
              <Button
                type="button"
                className="w-full sm:w-auto"
                onClick={() => setOpen(false)}
              >
                Cancelar
              </Button>
              <Button
                variant="primary"
                type="submit"
                className="w-full sm:w-auto"
                disabled={create.isPending || unchanged}
                title={unchanged ? 'No hay cambios para guardar' : undefined}
              >
                {create.isPending
                  ? 'Guardando…'
                  : deferred
                    ? 'Guardar Cambio'
                    : 'Guardar'}
              </Button>
            </FormActions>
          </form>
        </Dialog>
      )}
    </>
  )
}
