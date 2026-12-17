import { useQuery, useQueryClient } from '@tanstack/react-query'
import { PackageX } from 'lucide-react'
import { Dialog } from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'
import { FormActions } from '@/components/ui/FormActions'
import { api } from '@/lib/http'
import type { components } from '@/lib/api-types'
import type { BoardCard } from '@/lib/board'
import type { NoticeTarget } from '@/lib/operations'
import { NoticeDialog } from '@/features/dashboard/NoticeDialog'
import type { FollowUpState } from '@/features/dashboard/follow-up-fields'

export function StockOutDialog({
  card,
  onConfirm,
  onCancel,
  onUpdateStock,
  saving,
}: {
  card: BoardCard
  onConfirm: () => void
  onCancel: () => void
  onUpdateStock: () => void
  saving?: boolean
}) {
  return (
    <Dialog
      title="No Hay Existencias"
      description={`${card.medication.nombre} · ${card.branch.nombre}`}
      onClose={onCancel}
    >
      <div className="grid gap-4">
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <PackageX className="mt-0.5 size-5 shrink-0" />
          <p>
            No hay existencias de <strong>{card.medication.nombre}</strong> en{' '}
            <strong>{card.branch.nombre}</strong>. Puedes actualizar la marca o
            mover la tarjeta igualmente.
          </p>
        </div>
        <Button type="button" onClick={onUpdateStock}>
          Actualizar Existencias
        </Button>
        <FormActions>
          <Button type="button" className="w-full sm:w-auto" onClick={onCancel}>
            Cancelar
          </Button>
          <Button
            type="button"
            variant="primary"
            className="w-full sm:w-auto"
            onClick={onConfirm}
            disabled={saving}
          >
            {saving ? 'Moviendo…' : 'Mover Igualmente'}
          </Button>
        </FormActions>
      </div>
    </Dialog>
  )
}

export function BoardNoticeDialog({
  card,
  onClose,
  initialState,
  initialTab,
}: {
  card: BoardCard
  onClose: () => void
  initialState?: FollowUpState
  initialTab?: 'status' | 'tasks'
}) {
  const queryClient = useQueryClient()
  const patient = useQuery({
    queryKey: ['patients', card.patient.id, 'notice-board'],
    queryFn: () =>
      api<components['schemas']['Patient']>(
        `/api/v1/patients/${encodeURIComponent(card.patient.id)}`,
      ),
  })

  if (patient.isLoading) return null
  if (patient.isError || !patient.data) {
    return (
      <Dialog title="Seguimiento al Paciente" onClose={onClose}>
        <p role="alert" className="text-sm text-red-700">
          No pudimos cargar los datos de contacto del paciente.
        </p>
      </Dialog>
    )
  }
  const target: NoticeTarget = {
    treatmentId: card.treatment_id,
    patientId: card.patient.id,
    patientName: card.patient.nombre,
    medicationName: card.medication.nombre,
    phone: patient.data.phone,
    phoneHasWhatsapp: patient.data.phoneHasWhatsapp,
    email: patient.data.email,
    preferredChannel: patient.data.preferredChannel,
    reminderConsent: patient.data.reminderConsent,
    deliveryType:
      (patient.data as { deliveryType?: NoticeTarget['deliveryType'] })
        .deliveryType ?? null,
  }
  return (
    <NoticeDialog
      target={target}
      initialState={initialState}
      initialTab={initialTab}
      onClose={onClose}
      onLogged={() => {
        void queryClient.invalidateQueries({ queryKey: ['board'] })
        void queryClient.invalidateQueries({
          queryKey: ['patients', card.patient.id, 'activities'],
        })
        void queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      }}
    />
  )
}
