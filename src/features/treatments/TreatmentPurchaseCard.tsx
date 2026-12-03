import type { ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ShoppingCart } from 'lucide-react'
import { ModalSection } from '@/components/ui/ModalSection'
import { TextField } from '@/components/ui/TextField'
import { todayDateOnly } from '@/lib/prescription'
import { api } from '@/lib/http'
import { formatDate, formatQuantity } from '@/lib/treatments'

type LastPurchase = {
  origin: 'ours' | 'external' | null
  place: string | null
  purchased_on: string | null
  quantity: number | null
}

export function TreatmentPurchaseCard({
  treatmentId,
  unit,
  children,
}: {
  treatmentId: string
  unit?: string
  /** Campo que se muestra dentro de la card (los días de aviso de reposición). */
  children?: ReactNode
}) {
  const purchase = useQuery({
    queryKey: ['treatments', treatmentId, 'last-purchase'],
    queryFn: () =>
      api<LastPurchase>(
        `/api/v1/treatments/${encodeURIComponent(treatmentId)}/last-purchase`,
      ),
  })
  const inventory = useQuery({
    queryKey: ['treatments', treatmentId, 'inventory'],
    queryFn: () =>
      api<{ balance_real: number }>(
        `/api/v1/treatments/${encodeURIComponent(treatmentId)}/inventory`,
      ),
  })
  const data = purchase.data
  if (purchase.isPending) return null
  if (!data?.origin) return <>{children}</>
  const purchaseType =
    data.origin === 'external'
      ? 'Compra externa'
      : data.purchased_on && data.purchased_on.slice(0, 10) === todayDateOnly()
        ? 'Compra actual'
        : 'Compra anterior'
  const locked =
    'field-locked border-emerald-300 bg-emerald-100 text-emerald-700'
  return (
    <ModalSection
      icon={<ShoppingCart className="size-4" />}
      title="¿Dónde la Compró?"
      collapsible
      defaultCollapsed={false}
    >
      <TextField
        label="Tipo de compra"
        required
        disabled
        readOnly
        className={locked}
        value={purchaseType}
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TextField
          label={data.origin === 'external' ? 'Lugar' : 'Sucursal'}
          required
          disabled
          readOnly
          className={locked}
          value={data.place ?? ''}
        />
        <TextField
          label="Cantidad Comprada"
          unit={unit}
          required
          disabled
          readOnly
          className={locked}
          value={data.quantity == null ? '' : formatQuantity(data.quantity)}
        />
        <TextField
          label="Fecha de Compra"
          required
          disabled
          readOnly
          className={locked}
          value={data.purchased_on ? formatDate(data.purchased_on) : ''}
        />
        <TextField
          label="Cantidad que le Queda"
          required
          disabled
          readOnly
          className={locked}
          value={
            inventory.data ? formatQuantity(inventory.data.balance_real) : ''
          }
        />
      </div>
      {children}
    </ModalSection>
  )
}
