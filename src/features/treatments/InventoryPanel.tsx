import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Package, SlidersHorizontal } from 'lucide-react'
import { api } from '@/lib/http'
import { useCan } from '@/lib/permissions'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { FormActions } from '@/components/ui/FormActions'
import { ModalSection } from '@/components/ui/ModalSection'
import { TextField } from '@/components/ui/TextField'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { EmptyState } from '@/components/EmptyState'

export type ProjectionRow = {
  /** Fecha local (YYYY-MM-DD) del día en que toca tomar. */
  date: string
  /** Unidades que se consumen ese día. */
  units: number
  /** Saldo después de las tomas de ese día. */
  remaining: number
}

export type InventorySummary = {
  /** Saldo del libro (entregas y compras). */
  balance: number
  /** Lo que queda físicamente: el libro menos lo ya tomado sin registrar. */
  balance_real?: number
  /** Unidades compradas o entregadas (sin los ajustes del libro). */
  purchased?: number
  /** Unidades de tomas cuya hora pasó y nadie registró. */
  consumed_unlogged?: number
  rate_per_day: number
  rate_source: 'actual' | 'scheduled'
  days_remaining_real: number | null
  low_inventory_threshold: string | null
  is_low: boolean
  /** Fecha en la que la programación real agota el saldo (null si no se agota). */
  exhausted_on?: string | null
  /** Sólo los días con toma programada (el backend materializa el horario). */
  projection?: ProjectionRow[]
}

type InventoryEntry = {
  id: string
  type:
    | 'initial'
    | 'external_purchase'
    | 'pharmacy_delivery'
    | 'manual_adjustment'
    | 'dose_consumption'
    | 'reversal'
  quantityDelta: string
  note: string | null
  createdAt: string
}

const entryTypeLabels: Record<InventoryEntry['type'], string> = {
  initial: 'Saldo inicial',
  external_purchase: 'Compra Externa',
  pharmacy_delivery: 'Entrega de farmacia',
  manual_adjustment: 'Ajuste manual',
  dose_consumption: 'Toma registrada',
  reversal: 'Reversión',
}

/** Balance, consumption rate and ledger history for one treatment - parallel to the refill-cycle pipeline, not a replacement for it. */
export function InventoryPanel({
  treatmentId,
  onReplenish,
}: {
  treatmentId: string
  /** Si se pasa, el encabezado muestra el botón «Reposición». */
  onReplenish?: () => void
}) {
  const queryClient = useQueryClient()
  const canAdjust = useCan('inventory:adjust')
  const [adjustOpen, setAdjustOpen] = useState(false)

  const summary = useQuery({
    queryKey: ['treatments', treatmentId, 'inventory'],
    queryFn: () =>
      api<InventorySummary>(
        `/api/v1/treatments/${encodeURIComponent(treatmentId)}/inventory`,
      ),
  })
  const available = summary.data?.balance_real ?? summary.data?.balance ?? 0
  const purchased = summary.data?.purchased ?? 0
  const used = Math.max(0, Math.round((purchased - available) * 1000) / 1000)
  const entries = useQuery({
    queryKey: ['treatments', treatmentId, 'inventory', 'entries'],
    queryFn: () =>
      api<{ data: InventoryEntry[]; next_cursor: string | null }>(
        `/api/v1/treatments/${encodeURIComponent(treatmentId)}/inventory/entries?limit=20`,
      ),
  })

  const invalidate = () =>
    Promise.all([
      queryClient.invalidateQueries({
        queryKey: ['treatments', treatmentId, 'inventory'],
      }),
    ])

  const [adjustQuantity, setAdjustQuantity] = useState('')
  const [adjustNote, setAdjustNote] = useState('')
  // La cantidad escrita es lo que tiene el paciente: el ajuste enviado es la
  // diferencia contra su saldo actual (se lee de nuevo para no usar un dato viejo).
  const adjust = useMutation({
    mutationFn: async () => {
      const id = encodeURIComponent(treatmentId)
      const current = await api<InventorySummary>(
        `/api/v1/treatments/${id}/inventory`,
      )
      const delta =
        Number(adjustQuantity) +
        (current.consumed_unlogged ?? 0) -
        current.balance
      if (Math.abs(delta) < 1e-9) return
      await api(`/api/v1/treatments/${id}/inventory/adjust`, {
        method: 'POST',
        body: JSON.stringify({
          quantity_delta: Math.round(delta * 1000) / 1000,
          note: adjustNote.trim(),
        }),
      })
    },
    onSuccess: async () => {
      await invalidate()
      setAdjustOpen(false)
      setAdjustQuantity('')
      setAdjustNote('')
    },
  })

  return (
    <>
      <ModalSection
        icon={<Package className="size-4" />}
        title="Inventario"
        action={
          onReplenish || canAdjust ? (
            <div className="flex gap-1.5">
              {onReplenish && (
                <Button
                  type="button"
                  variant="primary"
                  className="h-7 px-2 text-xs"
                  onClick={onReplenish}
                >
                  Reposición
                </Button>
              )}
              {canAdjust && (
                <Button
                  type="button"
                  variant="primary"
                  className="h-7 px-2 text-xs"
                  onClick={() => setAdjustOpen(true)}
                >
                  Ajustar
                </Button>
              )}
            </div>
          ) : undefined
        }
      >
        {summary.data && (
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <div>
              <dt className="text-muted">Disponible</dt>
              <dd className="text-ink mt-0.5 font-medium">
                {available} unidades
                {purchased > 0 && purchased !== available ? (
                  <span className="text-muted mt-0.5 block text-xs font-normal">
                    de {purchased} {purchased === 1 ? 'comprada' : 'compradas'}
                    {used > 0
                      ? ` · ${used} ya ${used === 1 ? 'tomada' : 'tomadas'}`
                      : ''}
                  </span>
                ) : null}
              </dd>
            </div>
          </dl>
        )}

        <div className="mt-3">
          <h3 className="text-muted mb-2 text-xs font-semibold tracking-wide uppercase">
            Historial
          </h3>
          {entries.data?.data.length ? (
            <ul className="grid gap-2">
              {entries.data.data.map((entry) => (
                <li
                  key={entry.id}
                  className="border-border flex items-center justify-between gap-2 border-b pb-2 text-sm last:border-0 last:pb-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-ink font-medium">
                      {entryTypeLabels[entry.type]}
                    </p>
                    {entry.note && (
                      <p className="text-muted truncate text-xs">
                        {entry.note}
                      </p>
                    )}
                  </div>
                  <div className="shrink-0 text-right">
                    <p
                      className={
                        Number(entry.quantityDelta) < 0
                          ? 'font-semibold text-red-700'
                          : 'font-semibold text-emerald-700'
                      }
                    >
                      {Number(entry.quantityDelta) > 0 ? '+' : ''}
                      {entry.quantityDelta}
                    </p>
                    <p className="text-muted text-xs">
                      {new Date(entry.createdAt).toLocaleDateString('es')}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="Sin movimientos"
              description="Las compras, entregas y ajustes de inventario aparecerán aquí."
            />
          )}
        </div>
      </ModalSection>

      {adjustOpen && (
        <Dialog
          title="Ajustar Inventario"
          description="Indica cuántas unidades tiene ahora el paciente; el saldo se ajusta a esa cantidad."
          icon={<SlidersHorizontal className="size-5" />}
          compactHeader
          bodyClassName="pt-3"
          onClose={() => setAdjustOpen(false)}
        >
          <form
            className="grid gap-5"
            onSubmit={(event) => {
              event.preventDefault()
              if (adjustQuantity === '' || !adjustNote.trim()) return
              adjust.mutate()
            }}
          >
            <ModalSection
              icon={<SlidersHorizontal className="size-4" />}
              title="Ajuste de Medicamento"
            >
              <TextField
                label="Cantidad disponible"
                type="number"
                step="0.001"
                min="0"
                required
                value={adjustQuantity}
                onChange={(event) => setAdjustQuantity(event.target.value)}
              />
              <TextAreaField
                label="Motivo"
                required
                value={adjustNote}
                onChange={(event) => setAdjustNote(event.target.value)}
              />
            </ModalSection>
            {adjust.isError && (
              <p role="alert" className="text-sm text-red-700">
                {adjust.error.message}
              </p>
            )}
            <FormActions>
              <Button
                type="button"
                className="w-full sm:w-auto"
                onClick={() => setAdjustOpen(false)}
              >
                Cancelar
              </Button>
              <Button
                variant="primary"
                type="submit"
                className="w-full sm:w-auto"
                disabled={adjust.isPending}
              >
                {adjust.isPending ? 'Guardando…' : 'Guardar'}
              </Button>
            </FormActions>
          </form>
        </Dialog>
      )}
    </>
  )
}
