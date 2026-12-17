import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  MessagesSquare,
  Paperclip,
  Pencil,
  Star,
  Trash2,
  Wallet,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Dialog } from '@/components/ui/Dialog'
import { FormActions } from '@/components/ui/FormActions'
import { Select } from '@/components/ui/Select'
import { TextField } from '@/components/ui/TextField'
import { openFile } from '@/features/treatments/DoseTracking'
import { api } from '@/lib/http'
import { formatPhone } from '@/lib/phone'
import { CHANNELS, type ConsentChannel } from './consentChannels'
import { ConsentEvidenceField } from './ConsentEvidenceField'
import { SummaryRow, paymentMethodLabels } from './PatientConsentDialog'

const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

type PaymentMethod = keyof typeof paymentMethodLabels

type ContactConsent = {
  id: string
  channel: ConsentChannel
  paymentMethod: PaymentMethod | null
  evidence: string | null
  evidenceFileName: string | null
  hasEvidenceFile: boolean
  recordedAt: string
  recordedByName: string
}

type Draft = {
  channel: ConsentChannel | ''
  paymentMethod: PaymentMethod | ''
  evidence: string
  file: File | null
  removeSavedFile: boolean
}

const controlClass =
  'border-border text-ink focus:border-tealmax focus:ring-tealmax/15 h-10 w-full rounded-lg border bg-white px-3 text-sm outline-none focus:ring-2'

const channelLabel = (value: string) =>
  CHANNELS.find((item) => item.value === value)?.label ?? value

const iconButton =
  'border-border text-ink hover:bg-surface inline-flex size-7 items-center justify-center rounded-lg border bg-white transition disabled:opacity-50'

function useContactConsents(patientId: string) {
  return useQuery({
    queryKey: ['patients', patientId, 'contact-consents'],
    queryFn: () =>
      api<{ data: ContactConsent[] }>(
        `/api/v1/patients/${encodeURIComponent(patientId)}/contact-consents`,
      ),
  })
}

/** Consentimientos de comunicación del paciente: uno por canal, con su forma de pago y evidencia. */
export function PatientContactConsents({
  patientId,
  preferredChannel,
  phone,
  email,
  canEdit,
  addOpen,
  onCloseAdd,
}: {
  patientId: string
  /** Canal predeterminado del paciente: se marca con ★. */
  preferredChannel?: string | null
  phone?: string | null
  email?: string | null
  canEdit: boolean
  addOpen: boolean
  onCloseAdd: () => void
}) {
  const queryClient = useQueryClient()
  const consents = useContactConsents(patientId)
  const [editing, setEditing] = useState<ContactConsent | null>(null)
  const [removing, setRemoving] = useState<ContactConsent | null>(null)
  const [registerOpen, setRegisterOpen] = useState(false)
  const items = consents.data?.data ?? []
  // Canal elegido al crear al paciente que todavía no tiene consentimiento registrado.
  const pendingChannel =
    preferredChannel &&
    CHANNELS.some((item) => item.value === preferredChannel) &&
    !items.some((item) => item.channel === preferredChannel)
      ? (preferredChannel as ConsentChannel)
      : null

  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({
        queryKey: ['patients', patientId, 'contact-consents'],
      }),
      queryClient.invalidateQueries({
        queryKey: ['patients', patientId, 'activities'],
      }),
    ])

  const makeDefault = useMutation({
    mutationFn: (channel: ConsentChannel) =>
      api(`/api/v1/patients/${encodeURIComponent(patientId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ preferredChannel: channel }),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['patients', patientId] }),
  })

  const remove = useMutation({
    mutationFn: (consent: ContactConsent) =>
      api(
        `/api/v1/patients/${encodeURIComponent(patientId)}/contact-consents/${encodeURIComponent(consent.id)}`,
        { method: 'DELETE' },
      ),
    onSuccess: async () => {
      setRemoving(null)
      await refresh()
    },
  })

  return (
    <>
      {consents.isLoading ? null : consents.isError ? (
        <p role="alert" className="text-sm text-red-700">
          No pudimos cargar el consentimiento de comunicación.
        </p>
      ) : items.length === 0 && !pendingChannel ? (
        <p className="text-muted text-sm">
          Sin canales autorizados para contactar al paciente.
        </p>
      ) : (
        <div className="grid gap-3">
          <span className="text-muted text-sm">
            {items.length + (pendingChannel ? 1 : 0) === 1
              ? 'Canal'
              : 'Canales'}
          </span>
          <ul className="-mt-1.5 grid gap-3">
            {pendingChannel && (
              <li className="border-border grid gap-2 rounded-lg border bg-white/60 p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-800">
                    <Star
                      aria-hidden="true"
                      className="size-3.5 fill-amber-400 text-amber-500"
                    />
                    {channelLabel(pendingChannel)}
                  </span>
                  <span className="text-muted text-xs">
                    Canal predeterminado
                  </span>
                  {canEdit && (
                    <button
                      type="button"
                      className="text-tealmax text-xs font-semibold hover:underline"
                      onClick={() => setRegisterOpen(true)}
                    >
                      Registrar consentimiento
                    </button>
                  )}
                </div>
                <span className="text-muted text-xs">
                  Elegido al crear al paciente · sin evidencia registrada
                </span>
              </li>
            )}
            {items.map((item) => (
              <li
                key={item.id}
                className="border-border grid gap-2 rounded-lg border bg-white/60 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-800">
                      {item.channel === preferredChannel && (
                        <Star
                          aria-hidden="true"
                          className="size-3.5 fill-amber-400 text-amber-500"
                        />
                      )}
                      {channelLabel(item.channel)}
                    </span>
                    {item.channel === preferredChannel ? (
                      <span className="text-muted text-xs">
                        Canal predeterminado
                      </span>
                    ) : (
                      canEdit && (
                        <button
                          type="button"
                          className="text-muted hover:text-tealmax inline-flex items-center gap-1 text-xs"
                          disabled={makeDefault.isPending}
                          onClick={() => makeDefault.mutate(item.channel)}
                          title="Marcar como canal predeterminado"
                        >
                          <Star aria-hidden="true" className="size-3.5" />
                          Marcar predeterminado
                        </button>
                      )
                    )}
                  </div>
                  {canEdit && (
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        className={iconButton}
                        onClick={() => setEditing(item)}
                        aria-label={`Editar consentimiento de ${channelLabel(item.channel)}`}
                        title="Editar"
                      >
                        <Pencil className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        className={`${iconButton} text-red-700 hover:bg-red-50`}
                        onClick={() => {
                          remove.reset()
                          setRemoving(item)
                        }}
                        aria-label={`Retirar consentimiento de ${channelLabel(item.channel)}`}
                        title="Retirar"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  )}
                </div>
                <span className="text-muted text-xs">
                  Registrado el{' '}
                  {new Date(item.recordedAt).toLocaleDateString('es')} ·{' '}
                  {item.recordedByName}
                </span>
                {(item.paymentMethod ||
                  item.hasEvidenceFile ||
                  item.evidence) && (
                  <dl className="pd-fields border-border border-t pt-2">
                    {item.paymentMethod && (
                      <SummaryRow icon={Wallet} label="Forma de pago">
                        {paymentMethodLabels[item.paymentMethod]}
                      </SummaryRow>
                    )}
                    {(item.hasEvidenceFile || item.evidence) && (
                      <SummaryRow icon={Paperclip} label="Evidencia">
                        {item.hasEvidenceFile && (
                          <button
                            type="button"
                            className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                            onClick={() =>
                              void openFile(
                                `${API_URL}/api/v1/patients/${encodeURIComponent(patientId)}/contact-consents/${encodeURIComponent(item.id)}/evidence`,
                              )
                            }
                          >
                            <Paperclip className="size-3.5 shrink-0" />
                            <span className="truncate">
                              Ver evidencia
                              {item.evidenceFileName
                                ? ` (${item.evidenceFileName})`
                                : ''}
                            </span>
                          </button>
                        )}
                        {item.evidence && (
                          <p className="text-muted mt-1 text-xs font-normal whitespace-pre-wrap">
                            {item.evidence}
                          </p>
                        )}
                      </SummaryRow>
                    )}
                  </dl>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      {canEdit && (addOpen || registerOpen || editing) && (
        <PatientContactConsentDialog
          key={editing?.id ?? 'new'}
          patientId={patientId}
          preferredChannel={preferredChannel}
          phone={phone}
          email={email}
          takenChannels={items.map((item) => item.channel)}
          consent={editing}
          onSaved={refresh}
          onClose={() => {
            setEditing(null)
            setRegisterOpen(false)
            onCloseAdd()
          }}
        />
      )}
      {removing && (
        <ConfirmDialog
          title="Retirar Consentimiento"
          confirmLabel="Retirar"
          confirming={remove.isPending}
          description={
            <div className="grid gap-2">
              <p>
                ¿Retirar el consentimiento de comunicación por{' '}
                <strong>{channelLabel(removing.channel)}</strong>? Se borran
                también su evidencia y su nota.
              </p>
              {remove.isError && (
                <p role="alert" className="text-red-700">
                  {remove.error.message}
                </p>
              )}
            </div>
          }
          onConfirm={() => remove.mutate(removing)}
          onClose={() => setRemoving(null)}
        />
      )}
    </>
  )
}

/** Modal de un consentimiento de comunicación: un solo canal, con forma de pago y evidencia. */
function PatientContactConsentDialog({
  patientId,
  preferredChannel,
  phone,
  email,
  takenChannels,
  consent,
  onSaved,
  onClose,
}: {
  patientId: string
  /** Canal de comunicación del paciente: se marca con ★. */
  preferredChannel?: string | null
  phone?: string | null
  email?: string | null
  /** Canales que ya tienen consentimiento: no se pueden elegir al crear uno nuevo. */
  takenChannels: ConsentChannel[]
  /** Consentimiento que se edita; sin él se crea uno nuevo. */
  consent: ContactConsent | null
  onSaved: () => Promise<unknown>
  onClose: () => void
}) {
  const available = CHANNELS.filter(
    (item) =>
      consent?.channel === item.value || !takenChannels.includes(item.value),
  )
  const [draft, setDraft] = useState<Draft>(() => ({
    channel:
      consent?.channel ??
      (available.length === 1
        ? available[0]!.value
        : (available.find((item) => item.value === preferredChannel)?.value ??
          '')),
    paymentMethod: consent?.paymentMethod ?? '',
    evidence: consent?.evidence ?? '',
    file: null,
    removeSavedFile: false,
  }))
  const [channelError, setChannelError] = useState(false)
  const [evidenceError, setEvidenceError] = useState(false)
  const telegram = useQuery({
    queryKey: ['patients', patientId, 'telegram'],
    queryFn: () =>
      api<{ linked: boolean }>(
        `/api/v1/patients/${encodeURIComponent(patientId)}/telegram`,
      ),
    enabled: draft.channel === 'telegram',
  })
  const contactDetail =
    draft.channel === 'email'
      ? email || 'Sin correo registrado'
      : draft.channel === 'telegram'
        ? telegram.data
          ? telegram.data.linked
            ? 'Telegram vinculado'
            : 'Sin Telegram vinculado'
          : null
        : draft.channel
          ? phone
            ? formatPhone(phone)
            : 'Sin número registrado'
          : null
  const update = (patch: Partial<Draft>) =>
    setDraft((current) => ({ ...current, ...patch }))
  const savedName =
    consent?.hasEvidenceFile && !draft.removeSavedFile
      ? (consent.evidenceFileName ?? 'Evidencia guardada')
      : null

  const save = useMutation({
    mutationFn: () => {
      const body = new FormData()
      body.append('channel', draft.channel)
      if (draft.paymentMethod) body.append('paymentMethod', draft.paymentMethod)
      if (draft.evidence.trim()) body.append('evidence', draft.evidence.trim())
      if (draft.file) body.append('evidence_file', draft.file)
      else if (draft.removeSavedFile) body.append('removeEvidenceFile', 'true')
      return api<ContactConsent>(
        `/api/v1/patients/${encodeURIComponent(patientId)}/contact-consents`,
        { method: 'POST', body },
      )
    },
    onSuccess: async () => {
      await onSaved()
      onClose()
    },
  })

  return (
    <Dialog
      title="Consentimiento Comunicación"
      description="Registra el canal por el que el paciente aceptó que lo contacten."
      icon={<MessagesSquare className="size-5" />}
      compactHeader
      bodyClassName="pt-3"
      onClose={onClose}
    >
      <form
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault()
          if (!draft.channel) {
            setChannelError(true)
            return
          }
          if (!draft.file && !savedName) {
            setEvidenceError(true)
            return
          }
          if (!save.isPending) save.mutate()
        }}
      >
        <div className="grid gap-1.5">
          <label
            htmlFor="contact-consent-channel"
            className="text-ink text-sm font-medium after:ml-0.5 after:text-red-600 after:content-['*']"
          >
            Canal
          </label>
          <Select
            id="contact-consent-channel"
            value={draft.channel}
            disabled={Boolean(consent)}
            aria-invalid={channelError}
            onChange={(event) => {
              update({ channel: event.target.value as ConsentChannel | '' })
              setChannelError(false)
            }}
            starFirst={false}
            className={controlClass}
          >
            <option value="">
              {available.length
                ? 'Selecciona un canal'
                : 'Todos los canales ya tienen consentimiento'}
            </option>
            {available.map((item) => (
              <option key={item.value} value={item.value}>
                {item.value === preferredChannel ? '★ ' : ''}
                {item.label}
              </option>
            ))}
          </Select>
          {contactDetail && (
            <p className="text-ink text-sm font-medium">{contactDetail}</p>
          )}
          {channelError && (
            <p role="alert" className="text-xs text-red-700">
              Selecciona un canal.
            </p>
          )}
        </div>
        <div className="grid gap-1.5">
          <label
            htmlFor="contact-consent-payment"
            className="text-ink text-sm font-medium"
          >
            Forma de Pago
          </label>
          <Select
            id="contact-consent-payment"
            value={draft.paymentMethod}
            onChange={(event) =>
              update({
                paymentMethod: event.target.value as PaymentMethod | '',
              })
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
        <ConsentEvidenceField
          required
          error={
            evidenceError && !draft.file && !savedName
              ? 'Adjunta la evidencia del consentimiento.'
              : null
          }
          file={draft.file}
          onChange={(file) => update({ file })}
          savedName={savedName}
          onRemoveSaved={() => update({ removeSavedFile: true })}
        />
        <TextField
          label="Nota de la Evidencia (Opcional)"
          value={draft.evidence}
          onChange={(event) => update({ evidence: event.target.value })}
          placeholder="Referencia o detalle del consentimiento"
        />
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
            {save.isPending ? 'Guardando…' : 'Guardar Consentimiento'}
          </Button>
        </FormActions>
      </form>
    </Dialog>
  )
}
