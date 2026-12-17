import { useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, ChevronUp, ChevronsUpDown, Printer } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { BranchTag } from '@/components/BranchTag'
import { EmptyState } from '@/components/EmptyState'
import { Pagination } from '@/components/Pagination'
import { presetRange } from '@/components/ui/DateRangeFilter'
import { api } from '@/lib/http'
import { authClient } from '@/lib/auth-client'
import { printTable } from '@/lib/print-table'
import { useUiStore } from '@/stores/ui-store'
import { type BoardCard, type CycleTableResponse } from '@/lib/board'
import { cn } from '@/lib/cn'
import { formatDateTime12h } from '@/lib/operations'
import { PAGE_ROWS } from '@/lib/paging'
import { Select } from '@/components/ui/Select'
import { useCan, useMe } from '@/lib/permissions'
import { compareValues } from '@/lib/table-sort'
import {
  daysRemainingLabel,
  deliveredQuantityLabel,
  formatDate,
  formatQuantity,
  frequencyColumns,
  frequencyLabel,
  type DoseScheduleFrequency,
} from '@/lib/treatments'

const ALL_STATUSES =
  'to_notify,notified,confirmed,prepared,delivered,not_picked_up,cancelled'

type CardDose = {
  per_intake: string
  unit: string
  intakes_per_day: string
  schedule: DoseScheduleFrequency | null
}

type CardExtra = {
  dose?: CardDose | null
  coverage_end_on?: string | null
  purchased_quantity?: string | null
  purchase_type?: string | null
}

function doseText(dose: CardDose | null | undefined): string {
  if (!dose) return ''
  const amount = `${formatQuantity(dose.per_intake)} ${dose.unit || 'unidad'}`
  if (dose.schedule)
    return `${amount} · ${frequencyLabel(dose.schedule)} · Toma ${frequencyColumns(dose.schedule).whenToTake}`
  const intakes = Number(dose.intakes_per_day)
  return `${amount} · ${formatQuantity(dose.intakes_per_day)} ${intakes === 1 ? 'toma' : 'tomas'}/día`
}

const purchaseTypeLabels: Record<string, string> = {
  current: 'Compra actual',
  previous: 'Compra anterior',
  external: 'Compra externa',
}

const extraOf = (card: BoardCard) => card as BoardCard & CardExtra

const daysLabel = (days: number) =>
  days === 0 ? '-1 día' : `${days} ${Math.abs(days) === 1 ? 'día' : 'días'}`

const printHeaders = [
  'ID',
  'Sucursal',
  'Responsable',
  'Paciente',
  'Medicamento',
  'Dosis y Frecuencia',
  'Última Dosis',
  'Tipo Compra',
  'Fecha Creación',
]

function printRow(card: BoardCard): string[] {
  const extra = extraOf(card)
  const purchased = deliveredQuantityLabel(
    extra.purchased_quantity,
    extra.dose?.unit,
  )
  const coverage = [
    extra.coverage_end_on ? formatDate(extra.coverage_end_on) : '',
    extra.coverage_end_on && card.days_remaining != null
      ? daysLabel(card.days_remaining)
      : '',
    purchased ? `Cantidad comprada: ${purchased}` : '',
  ]
    .filter(Boolean)
    .join(' · ')
  return [
    String(card.numeric_id),
    card.branch.nombre,
    card.responsible?.nombre ?? '',
    card.patient.nombre,
    `${card.medication.nombre} ${card.medication.presentacion ?? ''}`.trim(),
    doseText(extra.dose),
    coverage,
    purchaseTypeLabels[extra.purchase_type ?? ''] ?? '',
    formatDateTime12h(card.created_at),
  ]
}

type Column = {
  key: string
  label: ReactNode
  /** Campo que ordena el servidor; sin él se ordena la página cargada. */
  field?: string
  value: (card: BoardCard) => unknown
}

const columns: Column[] = [
  {
    key: 'numeric_id',
    label: 'ID',
    value: (card) => Number(card.numeric_id),
  },
  {
    key: 'branch',
    label: 'Sucursal',
    value: (card) => card.branch.nombre,
  },
  {
    key: 'responsible',
    label: 'Responsable',
    value: (card) => card.responsible?.nombre ?? '',
  },
  {
    key: 'patient',
    label: 'Paciente',
    field: 'patient',
    value: (card) => card.patient.nombre,
  },
  {
    key: 'medication',
    label: 'Medicamento',
    field: 'medication',
    value: (card) => card.medication.nombre,
  },
  {
    key: 'dose',
    label: (
      <>
        Dosis <span className="lowercase">y</span> Frecuencia
      </>
    ),
    value: (card) => doseText(extraOf(card).dose),
  },
  {
    key: 'coverage',
    label: 'Última Dosis',
    value: (card) => extraOf(card).coverage_end_on ?? '',
  },
  {
    key: 'purchase_type',
    label: 'Tipo Compra',
    value: (card) =>
      purchaseTypeLabels[extraOf(card).purchase_type ?? ''] ?? '',
  },
  {
    key: 'created_at',
    label: 'Fecha Creación',
    field: 'created_at',
    value: (card) => card.created_at,
  },
]

/** Reposiciones creadas hoy por el usuario actual. */
export function MyCreatedCyclesTable({ className }: { className?: string }) {
  const navigate = useNavigate()
  const me = useMe().data
  const canViewAll = useCan('cycles:view-all')
  // null = sin elegir todavía: se sugiere el usuario conectado.
  const [pickedResponsibleId, setResponsibleId] = useState<string | null>(null)
  const responsibleId = pickedResponsibleId ?? me?.user.id ?? ''
  const users = useQuery({
    queryKey: ['users', 'board-filter'],
    queryFn: () =>
      api<{ data: { id: string; name: string }[] }>('/api/v1/users?limit=100'),
    enabled: canViewAll,
  })
  const activeOrganization = authClient.useActiveOrganization()
  const organizations = authClient.useListOrganizations()
  const sessionUser = authClient.useSession().data?.user
  const activeBranchId = useUiStore((state) => state.activeBranchId)
  const branches = useQuery({
    queryKey: ['branches'],
    queryFn: () =>
      api<{ data: { id: string; name: string }[] }>('/api/v1/branches'),
  })
  const range = presetRange('today')
  const [page, setPage] = useState(1)
  const [rows, setRows] = useState(PAGE_ROWS)
  const [sort, setSort] = useState<{ key: string; dir: 'asc' | 'desc' }>({
    key: 'numeric_id',
    dir: 'desc',
  })
  const sortColumn = columns.find((column) => column.key === sort.key)

  const params = new URLSearchParams({
    status: ALL_STATUSES,
    sort: `${sortColumn?.field ?? 'created_at'}:${sortColumn?.field ? sort.dir : 'desc'}`,
    page: String(page),
    rows: String(rows),
  })
  if (!canViewAll) params.set('created_by_user_id', me?.user.id ?? '')
  else if (responsibleId) params.set('responsible_user_id', responsibleId)
  if (range.from) params.set('created_from', range.from)
  if (range.to) params.set('created_to', range.to)
  params.set('tz_offset', String(new Date().getTimezoneOffset()))
  const table = useQuery({
    queryKey: ['cycles', 'mine', params.toString()],
    queryFn: () =>
      api<CycleTableResponse>(`/api/v1/cycles?${params.toString()}`),
    enabled: Boolean(me),
  })
  // Las reposiciones que el sistema abre sola (sin compra) viven en el tablero, no en esta lista.
  const fetched = table.data?.data ?? []
  const loaded = fetched.filter((card) => Boolean(extraOf(card).purchase_type))
  const hidden = fetched.length - loaded.length
  const cards =
    sortColumn && !sortColumn.field
      ? [...loaded].sort(
          (a, b) =>
            (sort.dir === 'asc' ? 1 : -1) *
            compareValues(sortColumn.value(a), sortColumn.value(b)),
        )
      : loaded

  const toggleSort = (key: string) => {
    setSort((current) => ({
      key,
      dir: current.key === key && current.dir === 'asc' ? 'desc' : 'asc',
    }))
    setPage(1)
  }

  const cell = (key: string, card: BoardCard): ReactNode => {
    const extra = extraOf(card)
    switch (key) {
      case 'numeric_id':
        return <span className="tabular-nums">{card.numeric_id}</span>
      case 'branch':
        return (
          <BranchTag
            name={card.branch.nombre}
            labelColor={card.branch.label_color}
          />
        )
      case 'responsible':
        return card.responsible?.nombre ?? ''
      case 'patient':
        return (
          <button
            type="button"
            className="text-petroleo text-left font-semibold hover:underline"
            onClick={() => navigate(`/pacientes/${card.patient.id}`)}
          >
            {card.patient.nombre}
          </button>
        )
      case 'medication':
        return (
          <>
            <p className="text-ink font-medium">{card.medication.nombre}</p>
            <p className="text-muted text-xs">{card.medication.presentacion}</p>
          </>
        )
      case 'dose':
        return <span className="text-muted">{doseText(extra.dose)}</span>
      case 'coverage': {
        const purchased = deliveredQuantityLabel(
          extra.purchased_quantity,
          extra.dose?.unit,
        )
        return (
          <div className="grid gap-0.5">
            <div className="flex items-baseline justify-between gap-4">
              <span>
                {extra.coverage_end_on ? formatDate(extra.coverage_end_on) : ''}
              </span>
              {extra.coverage_end_on && card.days_remaining != null && (
                <span className="text-sm font-semibold whitespace-nowrap text-red-600 tabular-nums">
                  {daysLabel(card.days_remaining)}
                </span>
              )}
            </div>
            {purchased && (
              <span className="text-muted text-xs">
                Cantidad comprada: {purchased}
              </span>
            )}
          </div>
        )
      }
      case 'purchase_type':
        return purchaseTypeLabels[extra.purchase_type ?? ''] ?? ''
      case 'created_at':
        return formatDateTime12h(card.created_at)
      default:
        return null
    }
  }

  return (
    <section
      aria-label="Registros creados del día"
      className={cn('flex min-h-0 flex-col gap-3', className)}
    >
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <h2 className="text-ink text-xl font-bold">
          Registros Creados del Día
        </h2>
        <div className="flex items-center gap-2">
          {!canViewAll && me && (
            <div className="flex items-center gap-2">
              <span className="text-ink text-sm font-medium">Responsable</span>
              <p className="h-9 min-w-48 rounded-lg border border-[#8ad6ae] bg-[#cdeedd] px-3 text-sm leading-9 text-[#0d6b4a]">
                {me.user.name}
              </p>
            </div>
          )}
          {canViewAll && (
            <label className="flex items-center gap-2">
              <span className="text-ink text-sm font-medium">Responsable</span>
              <Select
                aria-label="Responsable"
                value={responsibleId}
                onChange={(event) => {
                  setResponsibleId(event.target.value)
                  setPage(1)
                }}
                className="border-border focus:border-tealmax h-9 min-w-48 rounded-lg border bg-white px-3 text-sm outline-none"
              >
                <option value="">Todos</option>
                {(users.data?.data ?? []).map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </Select>
            </label>
          )}
          <Button
            type="button"
            variant="soft"
            aria-label="Imprimir"
            title="Imprimir"
            className="size-9 px-0"
            disabled={cards.length === 0}
            onClick={() =>
              printTable({
                company:
                  activeOrganization.data?.name ??
                  organizations.data?.[0]?.name ??
                  '',
                branch:
                  activeBranchId && activeBranchId !== 'all'
                    ? (branches.data?.data.find((b) => b.id === activeBranchId)
                        ?.name ?? '')
                    : 'Todas las Sucursales',
                user: sessionUser?.name || sessionUser?.email,
                title: 'Registros Creados del Día',
                headers: printHeaders,
                rows: cards.map(printRow),
              })
            }
          >
            <Printer className="size-4" />
          </Button>
        </div>
      </div>
      <div className="border-border flex min-h-0 flex-col overflow-hidden rounded-xl border bg-white">
        {table.isError ? (
          <p role="alert" className="p-5 text-sm text-red-700">
            No pudimos cargar la tabla. {table.error.message}
          </p>
        ) : !table.isLoading && cards.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title="Sin registros hoy"
              description="Aún no has creado ningún registro hoy."
            />
          </div>
        ) : (
          <div className="app-scroll min-h-0 flex-1 overflow-auto">
            <table className="w-full min-w-[980px] border-collapse text-left text-sm">
              <thead className="bg-surface text-muted sticky top-0 z-10 text-[11px] tracking-wide uppercase">
                <tr>
                  {columns.map((column) => {
                    const active = sort.key === column.key ? sort.dir : null
                    return (
                      <th
                        key={column.key}
                        className="bg-surface px-4 py-3 font-semibold"
                      >
                        <button
                          type="button"
                          onClick={() => toggleSort(column.key)}
                          className="hover:text-petroleo inline-flex items-center gap-1 text-left uppercase"
                        >
                          {column.label}
                          {active === 'asc' ? (
                            <ChevronUp className="size-3.5 shrink-0" />
                          ) : active === 'desc' ? (
                            <ChevronDown className="size-3.5 shrink-0" />
                          ) : (
                            <ChevronsUpDown className="size-3.5 shrink-0" />
                          )}
                        </button>
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody className="divide-border divide-y">
                {cards.map((card, index) => (
                  <tr
                    key={card.cycle_id}
                    className={cn(
                      index % 2 === 1 ? 'bg-slate-100' : 'bg-white',
                      'hover:bg-surface/50',
                    )}
                  >
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={cn(
                          'px-4 py-3',
                          column.key === 'dose' && 'max-w-48',
                          (column.key === 'purchase_type' ||
                            column.key === 'created_at') &&
                            'whitespace-nowrap',
                        )}
                      >
                        {cell(column.key, card)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="shrink-0">
          <Pagination
            page={page}
            rows={rows}
            total={Math.max(0, (table.data?.total ?? 0) - hidden)}
            onChange={setPage}
            onRowsChange={(next) => {
              setRows(next)
              setPage(1)
            }}
            disabled={table.isFetching}
          />
        </div>
      </div>
    </section>
  )
}
