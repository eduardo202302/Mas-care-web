import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ShoppingCart } from 'lucide-react'
import { ModalSection } from '@/components/ui/ModalSection'
import { PurchaseTypeSelect, type PurchaseType } from './PurchaseTypeSelect'
import { Select } from '@/components/ui/Select'
import { TextField } from '@/components/ui/TextField'
import { api } from '@/lib/http'
import { useActiveBranch } from '@/lib/active-branch'
import { useAccessibleBranches, useMe } from '@/lib/permissions'
import { todayDateOnly } from '@/lib/prescription'
import { requestLabelPrint } from '@/features/settings/label-print-request'
import { CoverageSummary } from '@/features/treatments/CoverageSummary'
import {
  addDaysToDate,
  estimateLastDose,
  type CoverageInput,
} from '@/lib/coverage-estimate'
import {
  createTreatmentFromForm,
  dosesPerDayFromFrequency,
  type Treatment,
} from '@/lib/treatments'
import type { paths } from '@/lib/api-types'
import type { TreatmentSaveValues } from '@/schemas/treatment'

type BranchList =
  paths['/api/v1/branches']['get']['responses'][200]['content']['application/json']

type Origin = PurchaseType
type CreatedTreatment = Treatment & { cycle_id?: string | null }

function addDaysTo(date: string, days: number) {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number)
  const next = new Date(year, month - 1, day + days)
  return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`
}

async function applyRemainingStock(
  treatmentId: string,
  remaining: number,
  values: TreatmentSaveValues,
  today: string,
  purchase: { purchasedOn: string; quantity: number },
) {
  const id = encodeURIComponent(treatmentId)
  const inventory = await api<{ balance: number; consumed_unlogged: number }>(
    `/api/v1/treatments/${id}/inventory`,
  )
  const delta =
    remaining + (inventory.consumed_unlogged ?? 0) - (inventory.balance ?? 0)
  if (Math.abs(delta) > 1e-9)
    await api(`/api/v1/treatments/${id}/inventory/adjust`, {
      method: 'POST',
      body: JSON.stringify({
        quantity_delta: Math.round(delta * 1000) / 1000,
        note: `Cantidad que le quedaba al cliente al registrarlo: ${remaining}`,
      }),
    })
  // `intakesPerDay` es un campo legado (1 en un alta nueva): las tomas reales salen de la frecuencia.
  const intakesPerDay = dosesPerDayFromFrequency(values) || values.intakesPerDay
  const doses = Math.floor(remaining / values.dosePerIntake + 1e-9)
  const offset =
    doses < 1 ? 0 : Math.floor((doses - 1) / intakesPerDay + 1e-9)
  // Sin nada que le quede, la cobertura terminó el día real en que se acabó lo comprado;
  // con la fecha ya vencida el servidor crea la reposición al instante.
  const purchasedDoses = Math.floor(
    purchase.quantity / values.dosePerIntake + 1e-9,
  )
  const realEnd = addDaysTo(
    purchase.purchasedOn,
    purchasedDoses < 1
      ? 0
      : Math.floor((purchasedDoses - 1) / intakesPerDay + 1e-9),
  )
  const endedOn = remaining === 0 && realEnd < today ? realEnd : null
  await api(`/api/v1/treatments/${id}/adjust-coverage`, {
    method: 'POST',
    body: JSON.stringify({
      new_end_on: endedOn ?? addDaysTo(today, offset),
      reason: endedOn
        ? `Lo comprado se acabó el ${endedOn}.`
        : `Cobertura según la cantidad que le quedaba al cliente (${remaining}).`,
    }),
  })
}

function SyncSuggestion({
  value,
  onChange,
}: {
  value: number | null
  onChange: (value: number | null) => void
}) {
  useEffect(() => onChange(value), [value, onChange])
  return null
}

export type PurchaseDraft = {
  origin: Origin
  place: string
  branchId: string
  purchaseDate: string
  quantity: number
  remaining: number
}

/** Avance de un registro: un reintento no duplica el tratamiento ni la compra ya hechos. */
export type RegistrationProgress = {
  treatment: CreatedTreatment | null
  delivered: boolean
}

export async function registerPurchase(
  patientId: string,
  values: TreatmentSaveValues,
  draft: PurchaseDraft,
  progress: RegistrationProgress,
  groupId?: string,
): Promise<Treatment> {
  const today = todayDateOnly()
  const isCurrent = draft.origin === 'current'
  const purchasedOn = draft.purchaseDate
  if (!progress.treatment)
    progress.treatment = (await createTreatmentFromForm(
      patientId,
      values,
      groupId,
      today,
    )) as CreatedTreatment
  const treatment = progress.treatment
  if (progress.delivered) {
    // La compra ya quedó registrada en un intento anterior; solo falta el stock actual.
  } else if (draft.origin !== 'external') {
    await api(
      `/api/v1/treatments/${encodeURIComponent(treatment.id)}/deliver`,
      {
        method: 'POST',
        body: JSON.stringify({
          quantity: draft.quantity,
          delivered_on: purchasedOn,
          picked_up_by: 'patient',
          branch_id: draft.branchId,
          ...(isCurrent
            ? {}
            : { notes: `Cantidad restante: ${draft.remaining}` }),
        }),
      },
    )
  } else {
    if (!treatment.cycle_id)
      throw new Error('No se pudo registrar la compra externa.')
    await api(
      `/api/v1/cycles/${encodeURIComponent(treatment.cycle_id)}/close-external`,
      {
        method: 'POST',
        body: JSON.stringify({
          quantity: draft.quantity,
          purchased_on: purchasedOn,
          place: draft.place,
          notes: `Cantidad restante: ${draft.remaining}`,
        }),
      },
    )
  }
  progress.delivered = true
  if (!isCurrent)
    await applyRemainingStock(treatment.id, draft.remaining, values, today, {
      purchasedOn,
      quantity: draft.quantity,
    })
  if (values.printLabel) requestLabelPrint(treatment.id)
  return treatment
}

export function usePurchaseRegistration(
  patient: { id?: string; primaryBranchId?: string | null } | null,
) {
  const [origin, setOrigin] = useState<Origin | null>(null)
  const [place, setPlace] = useState('')
  const [deliveryBranchId, setDeliveryBranchId] = useState('')
  const [purchaseDate, setPurchaseDate] = useState('')
  // null = sin escribir a mano: se sugiere según la dosis y el tratamiento.
  const [quantityOverride, setQuantityOverride] = useState<string | null>(null)
  const [suggestedQuantity, setSuggestedQuantity] = useState<number | null>(
    null,
  )
  const purchaseQuantity =
    quantityOverride ?? (suggestedQuantity ? String(suggestedQuantity) : '')
  // null = sin escribir a mano: se calcula con la dosis y la fecha de compra.
  const [remainingOverride, setRemainingOverride] = useState<string | null>(
    null,
  )
  const unitsPerDayRef = useRef<number | null>(null)

  function computedRemaining() {
    const quantity = Number(purchaseQuantity)
    const unitsPerDay = unitsPerDayRef.current
    if (!(quantity > 0) || !purchaseDate || !unitsPerDay) return ''
    const [year = 0, month = 1, day = 1] = purchaseDate.split('-').map(Number)
    const [ty = 0, tm = 1, td = 1] = todayDateOnly().split('-').map(Number)
    const days = Math.round(
      (Date.UTC(ty, tm - 1, td) - Date.UTC(year, month - 1, day)) / 86_400_000,
    )
    if (days < 0) return ''
    const left = Math.max(0, quantity - unitsPerDay * days)
    return String(Math.round(left * 100) / 100)
  }
  const currentRemaining = () => remainingOverride ?? computedRemaining()
  // Si el tratamiento se creó pero el registro de la compra falló, un reintento no lo duplica.
  const created = useRef<{
    patientId: string
    progress: RegistrationProgress
  } | null>(null)

  const branches = useQuery({
    queryKey: ['branches'],
    queryFn: () => api<BranchList>('/api/v1/branches'),
  })
  const me = useMe()
  const accessibleBranches = useAccessibleBranches(branches.data?.data ?? [])
  const placeBranchId = accessibleBranches.some(
    (branch) => branch.id === deliveryBranchId,
  )
    ? deliveryBranchId
    : ''
  const { branchId: activeBranchId } = useActiveBranch()
  const userBranchId =
    accessibleBranches.find((branch) => branch.id === activeBranchId)?.id ??
    me.data?.branches[0]?.id ??
    accessibleBranches[0]?.id ??
    ''
  const effectiveBranchId = origin === 'current' ? userBranchId : placeBranchId

  function reset() {
    created.current = null
    setOrigin(null)
    setPlace('')
    setDeliveryBranchId('')
    setPurchaseDate('')
    setQuantityOverride(null)
    setRemainingOverride(null)
  }

  function draft(): PurchaseDraft {
    if (!origin) throw new Error('Indica el tipo de compra.')
    const today = todayDateOnly()
    const quantity = Number(purchaseQuantity)
    const remainingQuantity = currentRemaining()
    const remaining = Number(remainingQuantity)
    const isCurrent = origin === 'current'
    const purchasedOn = isCurrent ? today : purchaseDate
    if (origin !== 'external' ? !effectiveBranchId : !place.trim())
      throw new Error(
        origin !== 'external'
          ? 'Indica la sucursal de la entrega.'
          : 'Indica el lugar de la compra.',
      )
    if (!purchasedOn) throw new Error('Indica la fecha de compra.')
    if (purchasedOn > today)
      throw new Error('La fecha de compra no puede ser futura.')
    if (!purchaseQuantity || !(quantity > 0))
      throw new Error('Indica la cantidad comprada.')
    if (!isCurrent && (remainingQuantity === '' || !(remaining >= 0)))
      throw new Error('Indica la cantidad que le queda.')
    return {
      origin,
      place: place.trim(),
      branchId: effectiveBranchId,
      purchaseDate: purchasedOn,
      quantity,
      remaining: isCurrent ? 0 : remaining,
    }
  }

  async function register(values: TreatmentSaveValues): Promise<Treatment> {
    if (!patient?.id) throw new Error('Crea el cliente primero.')
    const purchase = draft()
    if (created.current?.patientId !== patient.id)
      created.current = {
        patientId: patient.id,
        progress: { treatment: null, delivered: false },
      }
    return registerPurchase(
      patient.id,
      values,
      purchase,
      created.current.progress,
    )
  }

  const isCurrentOrigin = origin === 'current'
  const originBlock = (
    noticeField: ReactNode,
    unitsPerDay: number | null = null,
    unit = '',
    suggestedPurchase: number | null = null,
    renderNotice: ((summary: ReactNode) => ReactNode) | null = null,
    coverage: CoverageInput | null = null,
  ) => {
    unitsPerDayRef.current = unitsPerDay
    // Con compra actual cuenta lo comprado; con compra anterior o externa, lo que le queda.
    const remainingText = currentRemaining()
    const amount = isCurrentOrigin
      ? Number(purchaseQuantity)
      : remainingText === ''
        ? NaN
        : Number(remainingText)
    // Sin nada que le quede, la última dosis fue el día real en que se acabó lo comprado.
    const purchaseQty = Number(purchaseQuantity)
    const purchaseStart =
      purchaseDate && purchaseQty > 0
        ? (() => {
            const [y = 0, m = 1, d = 1] = purchaseDate.split('-').map(Number)
            return new Date(y, m - 1, d)
          })()
        : null
    const endedOn =
      coverage && purchaseStart
        ? estimateLastDose({
            amount: purchaseQty,
            dosePerIntake: coverage.dosePerIntake,
            frequency: coverage.frequency,
            from: purchaseStart,
            walkSchedule: false,
          })
        : null
    const lastDose =
      coverage && origin && Number.isFinite(amount)
        ? amount === 0
          ? endedOn && endedOn < addDaysToDate(coverage.from, 0)
            ? endedOn
            : addDaysToDate(coverage.from, 0)
          : estimateLastDose({
              amount,
              dosePerIntake: coverage.dosePerIntake,
              frequency: coverage.frequency,
              from: coverage.from,
              walkSchedule: isCurrentOrigin,
            })
        : null
    const notice =
      lastDose && coverage?.noticeLeadDays != null
        ? addDaysToDate(lastDose, -coverage.noticeLeadDays)
        : null
    const summary = lastDose ? (
      <CoverageSummary lastDose={lastDose} notice={notice} />
    ) : null
    return (
      <ModalSection
        icon={<ShoppingCart className="size-4" />}
        title="¿Dónde la Compró?"
        defaultCollapsed={false}
      >
        <PurchaseTypeSelect value={origin} onChange={setOrigin} />
        {origin && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div
              className={
                isCurrentOrigin ? 'hidden' : 'grid content-start gap-3'
              }
            >
              {origin === 'external' ? (
                <TextField
                  label="Lugar"
                  required
                  value={place}
                  onChange={(event) => setPlace(event.target.value)}
                  maxLength={160}
                  placeholder="Farmacia o comercio"
                />
              ) : origin === 'previous' ? (
                <div className="grid content-start gap-1.5">
                  <label
                    htmlFor="client-registration-branch"
                    className="text-ink text-sm font-medium after:ml-0.5 after:text-red-600 after:content-['*']"
                  >
                    Sucursal
                  </label>
                  <Select
                    id="client-registration-branch"
                    value={placeBranchId}
                    onChange={(event) =>
                      setDeliveryBranchId(event.target.value)
                    }
                    className="border-border focus:border-tealmax h-10 w-full min-w-0 truncate rounded-lg border bg-white px-3 text-sm outline-none"
                  >
                    <option value="">Selecciona</option>
                    {accessibleBranches.map((branch) => (
                      <option key={branch.id} value={branch.id}>
                        {branch.name}
                      </option>
                    ))}
                  </Select>
                </div>
              ) : null}
              {!isCurrentOrigin &&
                (noticeField && renderNotice
                  ? renderNotice(summary)
                  : (noticeField ?? summary))}
            </div>
            <div className="grid content-start gap-3">
              {!isCurrentOrigin && (
                <TextField
                  label="Fecha de Compra"
                  required
                  type="date"
                  max={todayDateOnly()}
                  value={purchaseDate}
                  onChange={(event) => {
                    setPurchaseDate(event.target.value)
                    setRemainingOverride(null)
                  }}
                />
              )}
              <TextField
                label="Cantidad Comprada"
                unit={unit}
                required
                type="number"
                min="0.001"
                step="any"
                value={purchaseQuantity}
                onChange={(event) => {
                  setQuantityOverride(event.target.value)
                  setRemainingOverride(null)
                }}
              />
              <SyncSuggestion
                value={suggestedPurchase}
                onChange={setSuggestedQuantity}
              />
              {!isCurrentOrigin && (
                <TextField
                  label="Cantidad que le Queda"
                  required
                  type="number"
                  min="0"
                  step="any"
                  value={currentRemaining()}
                  onChange={(event) => setRemainingOverride(event.target.value)}
                />
              )}
            </div>
            {isCurrentOrigin && summary && (
              <div className="sm:pt-6">{summary}</div>
            )}
          </div>
        )}
        {(!origin || isCurrentOrigin) && noticeField}
      </ModalSection>
    )
  }

  const purchasedQuantity =
    Number(purchaseQuantity) > 0 ? Number(purchaseQuantity) : null

  return { originBlock, register, draft, reset, purchasedQuantity }
}
