import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { PackageCheck, RotateCcw, Truck } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { Button } from '@/components/ui/Button'
import { DateTime12Field } from '@/components/ui/DateTime12Field'
import { Dialog } from '@/components/ui/Dialog'
import { FormActions } from '@/components/ui/FormActions'
import { MultiSelect } from '@/components/ui/MultiSelect'
import { Select } from '@/components/ui/Select'
import { Tabs } from '@/components/ui/Tabs'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { useToast } from '@/components/ui/Toast'
import { FOLLOW_UP_DELIVERY_TYPES } from '@/features/dashboard/follow-up-fields'
import { useActiveBranch } from '@/lib/active-branch'
import { ApiError, api } from '@/lib/http'
import { formatPhone } from '@/lib/phone'
import { formatDateOnly } from '@/lib/prescription'

type CourierMode = 'prepared' | 'dispatched'

type CourierRow = {
  cycle_id: string
  numeric_id: string
  version: number
  created_on: string | null
  created_order: number | null
  branch_name: string
  patient: {
    id: string
    name: string
    phone: string | null
    address: string
  }
  medication: string
  quantity: number
  delivery_type: 'cliente' | 'mensajero' | null
  courier: string | null
  assigned_courier?: string | null
}

type CourierUser = {
  id: string
  name: string
  roleName: string | null
  isActive: boolean
}

type CourierAction = 'dispatch' | 'deliver' | 'resend'

const TABS = [
  {
    value: 'prepared',
    label: 'Preparados',
    icon: <Truck className="size-4" />,
  },
  {
    value: 'dispatched',
    label: 'Entregar',
    icon: <PackageCheck className="size-4" />,
  },
] as const

const selectClass =
  'border-border text-ink focus:border-tealmax focus:ring-tealmax/15 h-10 w-full rounded-lg border bg-white px-3 text-sm transition outline-none focus:ring-2'

function localDate(now: Date) {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

type CourierRun = {
  action: CourierAction
  /** Solo «No pudo entregar»: motivo y momento del intento. */
  note?: string
  deliveredAt?: string
}

/** Cuerpo del seguimiento de cada acción del mensajero. */
function followUpBody(
  { action, note, deliveredAt }: CourierRun,
  row: CourierRow,
  courier: string,
) {
  if (action === 'dispatch') {
    const now = new Date()
    return {
      to_state: 'entregado_mensajero',
      expected_version: row.version,
      delivery_type: 'mensajero',
      delivered_at: now.toISOString(),
      delivered_on: localDate(now),
      delivered_by: courier,
    }
  }
  return {
    to_state: action === 'deliver' ? 'entregado_cliente' : 'reenviar',
    expected_version: row.version,
    ...(action === 'resend'
      ? {
          note: note?.trim() || 'El mensajero no pudo entregar el pedido.',
          ...(deliveredAt ? { delivered_at: deliveredAt } : {}),
        }
      : {}),
  }
}

function useCourierRows(
  mode: CourierMode,
  branchId: string | null | undefined,
  ready: boolean,
) {
  return useQuery({
    queryKey: ['cycles', 'courier', mode, branchId ?? 'all'],
    enabled: ready,
    queryFn: () => {
      const params = new URLSearchParams({ mode })
      if (branchId) params.set('branch_id', branchId)
      return api<{ data: CourierRow[] }>(
        `/api/v1/cycles/courier?${params.toString()}`,
      )
    },
  })
}

/**
 * Lista del mensajero. «Entregar»: los Preparados en el orden del día, para marcar lo que se
 * lleva. «Entrega»: lo que ya se llevó, para marcarlo entregado al paciente o devolverlo a Preparado.
 */
export function CourierDialog({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient()
  const toast = useToast()
  const { branchId, ready } = useActiveBranch()
  const [mode, setMode] = useState<CourierMode>('prepared')
  const [selected, setSelected] = useState<string[]>([])
  const [orderFilter, setOrderFilter] = useState<string[]>([])
  const [courierFilter, setCourierFilter] = useState<string[]>([])

  const [courier, setCourier] = useState('')
  // Mientras no se elija a mano, se propone el mensajero asignado al paciente.
  const [courierTouched, setCourierTouched] = useState(false)
  const [resendOpen, setResendOpen] = useState(false)

  const preparedList = useCourierRows('prepared', branchId, ready)
  const dispatchedList = useCourierRows('dispatched', branchId, ready)
  const list = mode === 'prepared' ? preparedList : dispatchedList
  const couriers = useQuery({
    queryKey: ['users', 'couriers'],
    queryFn: () =>
      api<{ data: CourierUser[] }>('/api/v1/users?status=active&rows=100'),
    select: (result) =>
      result.data
        .filter(
          (user) => user.isActive && /mensajero/i.test(user.roleName ?? ''),
        )
        .sort((a, b) => a.name.localeCompare(b.name, 'es')),
  })
  const allRows = useMemo(() => list.data?.data ?? [], [list.data])
  const orderOptions = useMemo(
    () =>
      [
        ...new Set(
          (preparedList.data?.data ?? [])
            .map((row) => row.created_order)
            .filter((order): order is number => order !== null),
        ),
      ]
        .sort((a, b) => a - b)
        .map((order) => ({ id: String(order), name: `#${order}` })),
    [preparedList.data],
  )
  const courierOptions = useMemo(
    () =>
      [
        ...new Set([
          ...(couriers.data ?? []).map((user) => user.name),
          ...(dispatchedList.data?.data ?? [])
            .map((row) => row.courier)
            .filter((name): name is string => Boolean(name)),
        ]),
      ].map((name) => ({ id: name, name })),
    [couriers.data, dispatchedList.data],
  )
  const rows = useMemo(() => {
    if (mode === 'prepared' && orderFilter.length > 0)
      return allRows.filter(
        (row) =>
          row.created_order !== null &&
          orderFilter.includes(String(row.created_order)),
      )
    if (mode === 'dispatched' && courierFilter.length > 0)
      return allRows.filter(
        (row) => row.courier !== null && courierFilter.includes(row.courier),
      )
    return allRows
  }, [allRows, mode, orderFilter, courierFilter])
  const chosen = rows.filter((row) => selected.includes(row.cycle_id))
  const allChosen = rows.length > 0 && chosen.length === rows.length
  const assignedNames = new Set(
    (chosen.length > 0 ? chosen : rows)
      .map((row) => row.assigned_courier)
      .filter((name): name is string => Boolean(name)),
  )
  const preferredCourier =
    chosen.find((row) => row.assigned_courier)?.assigned_courier ?? ''
  const courierNames = (couriers.data ?? []).map((user) => user.name).join('|')
  useEffect(() => {
    if (courierTouched || !preferredCourier) return
    if (courierNames.split('|').includes(preferredCourier))
      setCourier(preferredCourier)
  }, [courierTouched, preferredCourier, courierNames])

  const run = useMutation({
    mutationFn: async (job: CourierRun) => {
      const { action } = job
      const failures: string[] = []
      let done = 0
      for (const row of chosen) {
        try {
          await api(
            `/api/v1/cycles/${encodeURIComponent(row.cycle_id)}/follow-up`,
            {
              method: 'POST',
              body: JSON.stringify(followUpBody(job, row, courier)),
            },
          )
          done += 1
        } catch (error) {
          failures.push(
            `${row.patient.name}: ${error instanceof ApiError || error instanceof Error ? error.message : 'error'}`,
          )
        }
      }
      return { action, done, failures }
    },
    onSuccess: async ({ action, done, failures }) => {
      setSelected([])
      setCourierTouched(false)
      setResendOpen(false)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['cycles'] }),
        queryClient.invalidateQueries({ queryKey: ['board'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
        queryClient.invalidateQueries({ queryKey: ['pipeline'] }),
      ])
      const label =
        action === 'dispatch'
          ? 'entregados al mensajero'
          : action === 'deliver'
            ? 'entregados al paciente'
            : 'devueltos a Preparado para reenviar'
      if (done > 0) toast.push(`${done} pedido(s) ${label}.`, 'success')
      if (failures.length > 0)
        toast.push(
          `No se pudieron cambiar ${failures.length}: ${failures.join(' · ')}`,
          'error',
        )
    },
  })

  function toggle(id: string) {
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    )
  }

  return (
    <Dialog
      title="Mensajero"
      description="Gestiona la asignación de pedidos preparados al mensajero y registra los pedidos que han sido entregados al cliente."
      icon={<Truck className="size-5" />}
      compactHeader
      size="xl"
      bodyClassName="min-h-[55vh] pt-3"
      onClose={onClose}
    >
      <Tabs<CourierMode>
        tabs={TABS.map((tab) => ({
          ...tab,
          badge: (tab.value === 'prepared' ? preparedList : dispatchedList).data
            ?.data.length,
        }))}
        value={mode}
        onChange={(next) => {
          setMode(next)
          setSelected([])
        }}
        className="mb-3"
      />
      {mode === 'prepared' && (
        <div className="mb-3 flex flex-wrap items-end gap-x-6 gap-y-2">
          <label className="grid w-full max-w-[22rem] gap-1.5">
            <span className="text-ink text-sm font-medium after:ml-0.5 after:text-red-600 after:content-['*']">
              Mensajero que Recibe
            </span>
            <Select
              value={courier}
              onChange={(event) => {
                setCourierTouched(true)
                setCourier(event.target.value)
              }}
              starFirst={false}
              className={selectClass}
            >
              <option value="">Selecciona el mensajero</option>
              {(couriers.data ?? []).map((user) => (
                <option key={user.id} value={user.name}>
                  {assignedNames.has(user.name) ? '★ ' : ''}
                  {user.name}
                </option>
              ))}
            </Select>
            {couriers.isSuccess && couriers.data.length === 0 && (
              <span className="text-xs text-amber-700">
                No hay usuarios con rol Mensajero. Créalos en Usuarios con ese
                rol.
              </span>
            )}
          </label>
          <div className="grid w-48 gap-1.5">
            <span className="text-ink text-sm font-medium">
              Filtrar por Orden
            </span>
            <MultiSelect
              label="Filtrar por Orden"
              placeholder="Todas las órdenes"
              emptyText="No hay órdenes."
              options={orderOptions}
              value={orderFilter}
              onChange={setOrderFilter}
            />
          </div>
          <h3 className="text-petroleo flex h-10 items-center gap-2 text-base font-semibold">
            <Truck className="text-cuidado size-4" />
            Asignar Pedido Mensajero
          </h3>
        </div>
      )}
      {mode === 'dispatched' && (
        <div className="mb-3 flex flex-wrap items-end gap-x-6 gap-y-2">
          <div className="grid w-56 gap-1.5">
            <span className="text-ink text-sm font-medium">
              Filtrar por Mensajero
            </span>
            <MultiSelect
              label="Filtrar por Mensajero"
              placeholder="Todos los mensajeros"
              emptyText="No hay mensajeros."
              options={courierOptions}
              value={courierFilter}
              onChange={setCourierFilter}
            />
          </div>
          <h3 className="text-petroleo flex h-10 items-center gap-2 text-base font-semibold">
            <Truck className="text-cuidado size-4" />
            Recibir a Mensajero
          </h3>
        </div>
      )}
      {list.isError ? (
        <p role="alert" className="text-sm text-red-700">
          No pudimos cargar la lista. {list.error.message}
        </p>
      ) : list.isLoading || !ready ? (
        <p className="text-muted text-sm">Cargando…</p>
      ) : rows.length === 0 ? (
        <EmptyState
          title={
            mode === 'prepared'
              ? 'No hay pedidos preparados para el mensajero'
              : 'El mensajero no tiene pedidos pendientes de entregar'
          }
          description={
            mode === 'prepared'
              ? 'Los pedidos aparecen aquí cuando se marcan Preparado. Los que retira el cliente no se incluyen.'
              : 'Aquí salen los pedidos marcados «Entregado a Mensajero».'
          }
        />
      ) : (
        <div className="border-border overflow-hidden rounded-lg border bg-white">
          <div className="app-scroll max-h-[55vh] overflow-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead className="bg-surface text-muted sticky top-0 z-10 text-[11px] tracking-wide uppercase">
                <tr>
                  <th className="w-10 px-3 py-2">
                    <input
                      type="checkbox"
                      aria-label="Seleccionar todos"
                      checked={allChosen}
                      onChange={() =>
                        setSelected(
                          allChosen ? [] : rows.map((row) => row.cycle_id),
                        )
                      }
                      className="accent-tealmax size-4"
                    />
                  </th>
                  {mode === 'prepared' && (
                    <th className="px-3 py-2 font-semibold">Orden</th>
                  )}
                  <th className="px-3 py-2 font-semibold">Reposición ID</th>
                  <th className="px-3 py-2 font-semibold">Paciente</th>
                  <th className="px-3 py-2 font-semibold">Dirección</th>
                  <th className="px-3 py-2 font-semibold">Medicamento</th>
                  <th className="px-3 py-2 font-semibold">Entrega</th>
                  {mode === 'dispatched' && (
                    <th className="px-3 py-2 font-semibold">Mensajero</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-border divide-y">
                {rows.map((row) => (
                  <tr
                    key={row.cycle_id}
                    className="hover:bg-surface/50 cursor-pointer"
                    onClick={() => toggle(row.cycle_id)}
                  >
                    <td className="px-3 py-2 align-top">
                      <input
                        type="checkbox"
                        aria-label={`Seleccionar ${row.patient.name}`}
                        checked={selected.includes(row.cycle_id)}
                        onChange={() => toggle(row.cycle_id)}
                        onClick={(event) => event.stopPropagation()}
                        className="accent-tealmax size-4"
                      />
                    </td>
                    {mode === 'prepared' && (
                      <td className="px-3 py-2 align-top font-semibold tabular-nums">
                        {row.created_order !== null
                          ? `#${row.created_order}`
                          : '—'}
                        {row.created_on && (
                          <span className="text-muted block text-[11px] font-normal">
                            {formatDateOnly(row.created_on)}
                          </span>
                        )}
                      </td>
                    )}
                    <td className="px-3 py-2 align-top tabular-nums">
                      {row.numeric_id}
                    </td>
                    <td className="px-3 py-2 align-top">
                      <span className="font-medium">{row.patient.name}</span>
                      {row.patient.phone && (
                        <span className="text-muted block text-xs">
                          {formatPhone(row.patient.phone)}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 align-top">
                      {row.patient.address || '—'}
                    </td>
                    <td className="px-3 py-2 align-top">
                      {row.medication}
                      <span className="text-muted block text-xs">
                        Cantidad: {row.quantity}
                      </span>
                    </td>
                    <td className="px-3 py-2 align-top">
                      {FOLLOW_UP_DELIVERY_TYPES.find(
                        (item) => item.value === row.delivery_type,
                      )?.label ?? 'Sin definir'}
                      <span className="text-muted block text-xs">
                        {row.branch_name}
                      </span>
                    </td>
                    {mode === 'dispatched' && (
                      <td className="px-3 py-2 align-top">
                        {row.courier ?? '—'}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <FormActions className="sm:items-center">
        <span className="text-muted mr-auto text-xs">
          {chosen.length} de {rows.length} seleccionado(s) ·{' '}
          {preparedList.data?.data.length ?? 0} Preparados
        </span>
        <Button type="button" onClick={onClose}>
          Cerrar
        </Button>
        {mode === 'prepared' ? (
          <Button
            type="button"
            variant="primary"
            disabled={chosen.length === 0 || !courier || run.isPending}
            onClick={() => run.mutate({ action: 'dispatch' })}
          >
            <Truck className="size-4" />
            {run.isPending
              ? 'Guardando…'
              : `Recibir a Mensajero (${chosen.length})`}
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant="danger"
              disabled={chosen.length === 0 || run.isPending}
              onClick={() => setResendOpen(true)}
            >
              <RotateCcw className="size-4" />
              No Pudo Entregar: Volver a Enviar
            </Button>
            <Button
              type="button"
              variant="primary"
              disabled={chosen.length === 0 || run.isPending}
              onClick={() => run.mutate({ action: 'deliver' })}
            >
              <PackageCheck className="size-4" />
              {run.isPending
                ? 'Guardando…'
                : `Entregado al Paciente (${chosen.length})`}
            </Button>
          </>
        )}
      </FormActions>
      {resendOpen && (
        <ResendDialog
          count={chosen.length}
          pending={run.isPending}
          onClose={() => setResendOpen(false)}
          onConfirm={(note, deliveredAt) =>
            run.mutate({ action: 'resend', note, deliveredAt })
          }
        />
      )}
    </Dialog>
  )
}

function localDateTimeInput(now: Date) {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${localDate(now)}T${pad(now.getHours())}:${pad(now.getMinutes())}`
}

/** Motivo y momento del intento de entrega fallido; el pedido vuelve a Preparado. */
function ResendDialog({
  count,
  pending,
  onClose,
  onConfirm,
}: {
  count: number
  pending: boolean
  onClose: () => void
  onConfirm: (note: string, deliveredAt: string) => void
}) {
  const [note, setNote] = useState('')
  const [when, setWhen] = useState(() => localDateTimeInput(new Date()))
  const valid =
    when !== '' && !Number.isNaN(new Date(when).getTime()) && note.trim() !== ''
  return (
    <Dialog
      title="No Pudo Entregar"
      description="El pedido vuelve a Preparado para reenviarlo."
      icon={<RotateCcw className="size-5" />}
      compactHeader
      dense
      panelClassName="max-w-md"
      bodyClassName="pt-3"
      onClose={onClose}
    >
      <form
        className="grid gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          if (valid) onConfirm(note, new Date(when).toISOString())
        }}
      >
        <div className="grid gap-1.5">
          <span className="text-ink text-sm font-medium after:ml-0.5 after:text-red-600 after:content-['*']">
            Fecha y hora de entrega
          </span>
          <DateTime12Field
            label="Fecha y hora de entrega"
            required
            max={localDateTimeInput(new Date())}
            value={when}
            onChange={setWhen}
          />
        </div>
        <TextAreaField
          label="Nota"
          required
          rows={2}
          maxLength={500}
          placeholder="Por qué no se pudo entregar…"
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
        <FormActions>
          <Button type="button" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="danger" disabled={!valid || pending}>
            {pending ? 'Guardando…' : `Volver a Enviar (${count})`}
          </Button>
        </FormActions>
      </form>
    </Dialog>
  )
}
