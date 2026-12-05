import { useRef, useState, type ReactNode } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  ConsentBadge,
  consentStatusOf,
  todayLocal,
  usePatientConsents,
  type ConsentStatus,
} from './consentStatus'
import {
  CalendarClock,
  FileCheck2,
  MessageCircle,
  Paperclip,
  Pill,
  ShieldCheck,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { FormActions } from '@/components/ui/FormActions'
import { ModalSection } from '@/components/ui/ModalSection'
import { Select } from '@/components/ui/Select'
import { TextField } from '@/components/ui/TextField'
import { openFile } from '@/features/treatments/DoseTracking'
import { api } from '@/lib/http'
import { formatDate } from '@/lib/treatments'
import type { components } from '@/lib/api-types'

const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

type Channel = components['schemas']['ConsentInput']['channel']
type PaymentMethod = NonNullable<
  components['schemas']['ConsentInput']['paymentMethod']
>

const MAX_EVIDENCE_BYTES = 10 * 1024 * 1024
const EVIDENCE_TYPES = 'image/jpeg,image/png,image/webp,application/pdf'

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  cash: 'Efectivo',
  card: 'Tarjeta',
  transfer: 'Transferencia',
}

/** Todos los canales de comunicación del sistema. */
const CHANNELS: { value: Channel; label: string }[] = [
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'call', label: 'Llamada' },
  { value: 'sms', label: 'SMS' },
  { value: 'telegram', label: 'Telegram' },
  { value: 'email', label: 'Gmail' },
]

const channelLabels: Record<string, string> = Object.fromEntries(
  CHANNELS.map((item) => [item.value, item.label]),
)

const controlClass =
  'border-border text-ink focus:border-tealmax focus:ring-tealmax/15 h-10 w-full rounded-lg border bg-white px-3 text-sm outline-none focus:ring-2'

export type ConsentTreatmentOption = { id: string; label: string }

/** Modal para registrar un consentimiento: tratamiento activo, canal, forma de pago, evidencia y fin de la vigencia. */
export function PatientConsentDialog({
  patientId,
  treatments,
  preferredChannel,
  onClose,
}: {
  patientId: string
  /** Tratamientos activos del paciente entre los que se puede elegir. */
  treatments: ConsentTreatmentOption[]
  /** Canal de comunicación del paciente: parte elegido y se marca con ★. */
  preferredChannel?: string | null
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const fileInput = useRef<HTMLInputElement>(null)
  const [granted, setGranted] = useState(true)
  // Con un solo tratamiento activo no hay nada que elegir: parte seleccionado.
  const [treatmentId, setTreatmentId] = useState(
    treatments.length === 1 ? treatments[0]!.id : '',
  )
  const [treatmentError, setTreatmentError] = useState<string | null>(null)
  const [validUntil, setValidUntil] = useState('')
  const [channel, setChannel] = useState<Channel>(
    CHANNELS.find((item) => item.value === preferredChannel)?.value ??
      'whatsapp',
  )
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | ''>('')
  const [evidence, setEvidence] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)

  const save = useMutation({
    mutationFn: () => {
      const body = new FormData()
      body.append('granted', String(granted))
      body.append('channel', channel)
      if (treatmentId) body.append('treatmentId', treatmentId)
      if (validUntil) body.append('validUntil', validUntil)
      if (paymentMethod) body.append('paymentMethod', paymentMethod)
      if (evidence.trim()) body.append('evidence', evidence.trim())
      if (file) body.append('evidence_file', file)
      return api<components['schemas']['PatientConsent']>(
        `/api/v1/patients/${encodeURIComponent(patientId)}/consent`,
        { method: 'POST', body },
      )
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['patients', patientId] })
      onClose()
    },
  })

  function pickFile(next: File | undefined) {
    if (!next) return
    setFileError(null)
    if (next.size > MAX_EVIDENCE_BYTES) {
      setFileError('El archivo supera los 10 MB.')
      return
    }
    setFile(next)
  }

  return (
    <Dialog
      title="Registrar Consentimiento"
      description="Guarda la decisión, el tratamiento y el canal autorizado por el paciente."
      icon={<ShieldCheck className="size-5" />}
      compactHeader
      bodyClassName="pt-3"
      onClose={onClose}
    >
      <form
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault()
          if (!treatmentId) {
            setTreatmentError(
              treatments.length
                ? 'Selecciona un tratamiento.'
                : 'El paciente no tiene tratamientos activos.',
            )
            return
          }
          save.mutate()
        }}
      >
        <ModalSection
          icon={<ShieldCheck className="size-4" />}
          title="Consentimiento"
          defaultCollapsed={false}
        >
          <label className="text-ink flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={granted}
              onChange={(event) => setGranted(event.target.checked)}
            />
            El paciente otorga consentimiento
          </label>
          <div className="grid gap-1.5">
            <label
              htmlFor="consent-treatment"
              className="text-ink text-sm font-medium after:ml-0.5 after:text-red-600 after:content-['*']"
            >
              Tratamiento
            </label>
            <Select
              id="consent-treatment"
              value={treatmentId}
              aria-invalid={Boolean(treatmentError)}
              onChange={(event) => {
                setTreatmentId(event.target.value)
                setTreatmentError(null)
              }}
              className={controlClass}
            >
              <option value="">Selecciona un tratamiento</option>
              {treatments.map((treatment) => (
                <option key={treatment.id} value={treatment.id}>
                  {treatment.label}
                </option>
              ))}
            </Select>
            {treatmentError && (
              <p role="alert" className="text-xs text-red-700">
                {treatmentError}
              </p>
            )}
          </div>
          <TextField
            label="Fin del Consentimiento"
            type="date"
            min={todayLocal()}
            value={validUntil}
            onChange={(event) => setValidUntil(event.target.value)}
          />
        </ModalSection>
        <ModalSection
          icon={<FileCheck2 className="size-4" />}
          title="Canal, Pago y Evidencia"
          defaultCollapsed={false}
        >
          <div className="grid gap-1.5">
            <label
              htmlFor="consent-channel"
              className="text-ink text-sm font-medium after:ml-0.5 after:text-red-600 after:content-['*']"
            >
              Canal
            </label>
            <Select
              id="consent-channel"
              value={channel}
              onChange={(event) => setChannel(event.target.value as Channel)}
              starFirst={false}
              className={controlClass}
            >
              {CHANNELS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.value === preferredChannel ? '★ ' : ''}
                  {item.label}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid gap-1.5">
            <label
              htmlFor="consent-payment"
              className="text-ink text-sm font-medium"
            >
              Forma de Pago
            </label>
            <Select
              id="consent-payment"
              value={paymentMethod}
              onChange={(event) =>
                setPaymentMethod(event.target.value as PaymentMethod | '')
              }
              className={controlClass}
            >
              <option value="">Sin definir</option>
              {(Object.keys(paymentMethodLabels) as PaymentMethod[]).map(
                (method) => (
                  <option key={method} value={method}>
                    {paymentMethodLabels[method]}
                  </option>
                ),
              )}
            </Select>
          </div>
          <div className="grid gap-1.5">
            <span className="text-ink text-sm font-medium">
              Evidencia (Opcional)
            </span>
            <input
              ref={fileInput}
              type="file"
              accept={EVIDENCE_TYPES}
              aria-label="Adjuntar evidencia"
              className="sr-only"
              onChange={(event) => {
                pickFile(event.target.files?.[0])
                event.target.value = ''
              }}
            />
            {file ? (
              <div className="border-border flex items-center justify-between gap-2 rounded-lg border bg-white px-3 py-2 text-sm">
                <span className="text-ink flex min-w-0 items-center gap-2">
                  <Paperclip className="text-tealmax size-4 shrink-0" />
                  <span className="truncate" title={file.name}>
                    {file.name}
                  </span>
                </span>
                <button
                  type="button"
                  aria-label="Quitar evidencia"
                  title="Quitar"
                  onClick={() => setFile(null)}
                  className="text-muted shrink-0 rounded p-0.5 hover:text-red-600"
                >
                  <X className="size-4" />
                </button>
              </div>
            ) : (
              <Button
                type="button"
                className="w-full justify-start"
                onClick={() => fileInput.current?.click()}
              >
                <Paperclip className="size-4" />
                Adjuntar imagen o PDF
              </Button>
            )}
            {fileError && (
              <p role="alert" className="text-xs text-red-700">
                {fileError}
              </p>
            )}
          </div>
          <TextField
            label="Nota de la Evidencia (Opcional)"
            value={evidence}
            onChange={(event) => setEvidence(event.target.value)}
            placeholder="Referencia o detalle del consentimiento"
          />
        </ModalSection>
        {save.isError && (
          <p role="alert" className="text-sm text-red-700">
            {save.error.message}
          </p>
        )}
        <FormActions>
          <Button type="button" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" disabled={save.isPending}>
            {save.isPending ? 'Guardando…' : 'Registrar Consentimiento'}
          </Button>
        </FormActions>
      </form>
    </Dialog>
  )
}

function SummaryRow({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon
  label: string
  children: ReactNode
}) {
  return (
    <div className="pd-field">
      <Icon aria-hidden="true" />
      <div className="min-w-0">
        <dt className="text-muted text-sm">{label}</dt>
        <dd className="mt-0.5 text-[0.95rem] break-words">{children}</dd>
      </div>
    </div>
  )
}

/** Tarjeta de consentimiento del paciente: estado, tratamiento, canal, pago, vigencia y evidencia. */
export function PatientConsentSummary({
  patientId,
  reminderConsent,
  reminderConsentAt,
}: {
  patientId: string
  /** Estado guardado en el paciente; se usa mientras no hay registros detallados. */
  reminderConsent: boolean
  reminderConsentAt?: string | null
}) {
  const consents = usePatientConsents(patientId)
  const latest = consents.data?.data[0]
  const status: ConsentStatus = latest
    ? consentStatusOf(latest)
    : reminderConsent
      ? 'granted'
      : 'none'
  const registered = latest?.recordedAt ?? reminderConsentAt
  const expired = status === 'expired'
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ConsentBadge status={status} className="px-3 py-1 text-sm" />
        {registered && (
          <span className="text-muted text-xs">
            Registrado el {new Date(registered).toLocaleDateString('es')}
            {latest?.recordedByName ? ` · ${latest.recordedByName}` : ''}
          </span>
        )}
      </div>
      {latest && (
        <dl className="pd-fields border-border border-t pt-3">
          <SummaryRow icon={Pill} label="Tratamiento">
            {latest.treatmentName ?? 'Todos los tratamientos'}
          </SummaryRow>
          <SummaryRow icon={MessageCircle} label="Canal">
            {channelLabels[latest.channel] ?? latest.channel}
          </SummaryRow>
          {latest.paymentMethod && (
            <SummaryRow icon={Wallet} label="Forma de pago">
              {paymentMethodLabels[latest.paymentMethod]}
            </SummaryRow>
          )}
          {latest.validUntil && (
            <SummaryRow icon={CalendarClock} label="Fin del consentimiento">
              <span className={expired ? 'text-red-700' : 'text-emerald-700'}>
                {expired ? 'Vencido el ' : 'Hasta el '}
                {formatDate(latest.validUntil.slice(0, 10))}
              </span>
            </SummaryRow>
          )}
          {(latest.hasEvidenceFile || latest.evidence) && (
            <SummaryRow icon={Paperclip} label="Evidencia">
              {latest.hasEvidenceFile && (
                <button
                  type="button"
                  className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                  onClick={() =>
                    void openFile(
                      `${API_URL}/api/v1/patients/${encodeURIComponent(patientId)}/consents/${encodeURIComponent(latest.id)}/evidence`,
                    )
                  }
                >
                  <Paperclip className="size-3.5 shrink-0" />
                  <span className="truncate">
                    Ver evidencia
                    {latest.evidenceFileName
                      ? ` (${latest.evidenceFileName})`
                      : ''}
                  </span>
                </button>
              )}
              {latest.evidence && (
                <p className="text-muted mt-1 text-xs font-normal whitespace-pre-wrap">
                  {latest.evidence}
                </p>
              )}
            </SummaryRow>
          )}
        </dl>
      )}
    </div>
  )
}
