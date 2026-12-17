import { useQuery } from '@tanstack/react-query'
import {
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  ShieldX,
  type LucideIcon,
} from 'lucide-react'
import { api } from '@/lib/http'
import { cn } from '@/lib/cn'
import type { components } from '@/lib/api-types'

export type Consent = components['schemas']['PatientConsentListItem']

/** otorgado · rechazado (no se marcó el check) · vencido (pasó el fin del consentimiento) · sin registro */
export type ConsentStatus = 'granted' | 'rejected' | 'expired' | 'none'

export const todayLocal = () => {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

/** Últimos consentimientos del paciente (el más reciente primero); la misma consulta alimenta todas las pantallas. */
export function usePatientConsents(
  patientId: string | null | undefined,
  enabled = true,
) {
  return useQuery({
    queryKey: ['patients', patientId, 'consents'],
    queryFn: () =>
      api<{ data: Consent[] }>(
        `/api/v1/patients/${encodeURIComponent(patientId ?? '')}/consents`,
      ),
    enabled: enabled && Boolean(patientId),
  })
}

export function consentStatusOf(consent: Consent | undefined): ConsentStatus {
  if (!consent) return 'none'
  if (!consent.granted) return 'rejected'
  if (consent.validUntil && consent.validUntil.slice(0, 10) < todayLocal())
    return 'expired'
  return 'granted'
}

/** El consentimiento más reciente de un tratamiento; si no tiene uno propio, el general del paciente (sin tratamiento). */
export function consentForTreatment(
  consents: Consent[] | undefined,
  treatmentId: string | null | undefined,
): Consent | undefined {
  if (!consents) return undefined
  return (
    consents.find((item) => treatmentId && item.treatmentId === treatmentId) ??
    consents.find((item) => item.treatmentId === null)
  )
}

/** Consentimientos de comunicación del paciente (uno por canal); comparte la consulta del panel del paciente. */
function useContactConsentCount(
  patientId: string | null | undefined,
  enabled: boolean,
) {
  return useQuery({
    queryKey: ['patients', patientId, 'contact-consents'],
    queryFn: () =>
      api<{ data: { id: string }[] }>(
        `/api/v1/patients/${encodeURIComponent(patientId ?? '')}/contact-consents`,
      ),
    enabled: enabled && Boolean(patientId),
  })
}

export function useTreatmentConsent(
  patientId: string | null | undefined,
  treatmentId: string | null | undefined,
) {
  const consents = usePatientConsents(patientId, Boolean(treatmentId))
  const contact = useContactConsentCount(patientId, Boolean(treatmentId))
  const consent = consentForTreatment(consents.data?.data, treatmentId)
  const own = consentStatusOf(consent)
  // Sin consentimiento propio del tratamiento, uno de comunicación ya lo deja aprobado.
  const status: ConsentStatus =
    own === 'none' && (contact.data?.data.length ?? 0) > 0 ? 'granted' : own
  return {
    consent,
    status,
    isLoading: consents.isLoading || contact.isLoading,
  }
}

const statusStyle: Record<
  ConsentStatus,
  { label: string; icon: LucideIcon; className: string }
> = {
  granted: {
    label: 'Consentimiento aprobado',
    icon: ShieldCheck,
    className: 'border-emerald-300 bg-emerald-100 text-emerald-800',
  },
  rejected: {
    label: 'Consentimiento rechazado',
    icon: ShieldX,
    className: 'border-red-200 bg-red-50 text-red-800',
  },
  expired: {
    label: 'Consentimiento vencido',
    icon: ShieldAlert,
    className: 'border-amber-200 bg-amber-50 text-amber-900',
  },
  none: {
    label: 'Sin consentimiento',
    icon: ShieldOff,
    className: 'border-slate-300 bg-slate-100 text-slate-700',
  },
}

export const consentStatusLabel = (status: ConsentStatus) =>
  statusStyle[status].label

/** Etiqueta con el estado del consentimiento. */
export function ConsentBadge({
  status,
  className,
}: {
  status: ConsentStatus
  className?: string
}) {
  const { label, icon: Icon, className: tone } = statusStyle[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap',
        tone,
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      {label}
    </span>
  )
}

/** Estado del consentimiento de un tratamiento, listo para poner en cualquier pantalla. */
export function TreatmentConsentBadge({
  patientId,
  treatmentId,
  className,
}: {
  patientId: string | null | undefined
  treatmentId: string | null | undefined
  className?: string
}) {
  const { status, isLoading } = useTreatmentConsent(patientId, treatmentId)
  if (isLoading) return null
  return <ConsentBadge status={status} className={className} />
}
