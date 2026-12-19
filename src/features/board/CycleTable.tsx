import { Select } from '@/components/ui/Select'
import { InfoHint } from '@/components/ui/MoreBubble'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { createPortal } from 'react-dom'
import { ChevronDown, ChevronUp, ChevronsUpDown, Truck } from 'lucide-react'
import { TableToolbarActions } from '@/components/TableToolbarActions'
import { BranchTag } from '@/components/BranchTag'
import {
  StageBadge,
  renderStageOption,
  stageTone,
} from '@/components/StageBadge'
import { StatusChip } from '@/components/StatusChip'
import { EmptyState } from '@/components/EmptyState'
import { Pagination } from '@/components/Pagination'
import { api } from '@/lib/http'
import { PAGE_ROWS } from '@/lib/paging'
import { formatCustomValue, useCustomProperties } from '@/lib/custom-properties'
import { effectiveStage, usePipeline, type PipelineStage } from '@/lib/pipeline'
import {
  boardFiltersToSearch,
  cycleStatusLabels,
  isOpenCycle,
  type BoardCard,
  type BoardFilters,
  type CycleTableResponse,
} from '@/lib/board'
import {
  cycleColumns,
  type ColumnDef,
  emptyTableFilters,
  tableFiltersToSearch,
  type SortPart,
  type TableFilters,
} from '@/lib/cycle-table'
import { derivedStatusLabel, formatDate } from '@/lib/treatments'
import { elapsedSince } from '@/lib/elapsed'
import { formatDateTime12h } from '@/lib/operations'
import { cn } from '@/lib/cn'
import { compareValues } from '@/lib/table-sort'
import {
  emptyCycleColumnFilters,
  matchesCycleColumnFilters,
  type CycleColumnFilters,
} from './cycleColumnFilters'

/** Día local de un instante ISO (closed_at viene en UTC). */
function localDateOnly(iso: string): string {
  const date = new Date(iso)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

type CardCourier = {
  name: string
  assigned_at: string
  delivered_at: string | null
}
const courierOf = (card: BoardCard) =>
  (card as { courier?: CardCourier | null }).courier ?? null

/** Fecha y hora con el tiempo transcurrido desde entonces. */
function courierStamp(
  iso: string | null | undefined,
  now: Date,
  name?: string | null,
) {
  if (!iso) return null
  const elapsed = elapsedSince(iso, now)
  return (
    <div>
      {name && <p className="font-medium">{name}</p>}
      <p>{formatDateTime12h(iso)}</p>
      <p
        className={cn(
          'text-sm font-semibold tabular-nums',
          elapsed.overMonth ? 'text-red-700' : 'text-emerald-700',
        )}
      >
        {elapsed.label}
      </p>
    </div>
  )
}

/** Column keys that map to a backend-sortable field; columns without an entry sort client-side (current page only). */
const columnSortField: Record<string, string> = {
  patient: 'patient',
  medication: 'medication',
  status: 'status',
  created_at: 'created_at',
  expected_on: 'expected_on',
  derived: 'derived_status',
}

const defaultColumnKeys = cycleColumns.map((column) => column.key)

export function CycleTable({
  filters,
  columnFilters = emptyCycleColumnFilters,
  canMove,
  onSetStage,
  onOpenCard,
  onOpenFollowUp,
  onOpenTasks,
  toolbarSlot,
  stageSlot,
}: {
  /** Contenedor de la barra de pestañas donde se dibujan Imprimir y Exportar. */
  toolbarSlot?: HTMLElement | null
  /** Contenedor de la barra de pestañas donde se destaca el estado elegido. */
  stageSlot?: HTMLElement | null
  filters: BoardFilters
  /** Filtros por columna del Filtro Avanzado; se aplican sobre la página cargada. */
  columnFilters?: CycleColumnFilters
  canMove: boolean
  /** Cambia la reposición a otra etapa; si la etapa es de otra columna, también la mueve. */
  onSetStage: (card: BoardCard, stage: PipelineStage) => void
  onOpenCard?: (card: BoardCard) => void
  onOpenFollowUp?: (card: BoardCard) => void
  onOpenTasks?: (card: BoardCard) => void
}) {
  const [tableFilters, setTableFilters] =
    useState<TableFilters>(emptyTableFilters)
  const [sort, setSort] = useState<SortPart[]>([])
  const [clientSort, setClientSort] = useState<{
    key: string
    dir: 'asc' | 'desc'
  } | null>(null)
  const [page, setPage] = useState(1)
  const [rows, setRows] = useState(PAGE_ROWS)
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(timer)
  }, [])
  // Treatment properties defined by the organization can be added as columns (key `custom:<key>`).
  const properties = useCustomProperties('treatment').data?.data ?? []
  const { data: pipeline } = usePipeline()
  // Estados a los que se puede pasar una reposición abierta; "Entregado" abre el cierre con su fecha.
  const openStageOptions = useMemo(
    () => [...(pipeline?.stages ?? [])].sort((a, b) => a.position - b.position),
    [pipeline],
  )
  const allColumns = useMemo<ColumnDef[]>(
    () => [
      ...cycleColumns,
      ...properties.map((property) => ({
        key: `custom:${property.key}`,
        label: property.label,
      })),
    ],
    [properties],
  )

  const params = () => {
    const search = boardFiltersToSearch(filters)
    tableFiltersToSearch(tableFilters, sort, search)
    search.set('page', String(page))
    search.set('rows', String(rows))
    return search
  }
  const table = useQuery({
    queryKey: ['cycles', params().toString()],
    queryFn: () =>
      api<CycleTableResponse>(`/api/v1/cycles?${params().toString()}`),
  })

  const setFiltersAndResetPage = (next: TableFilters) => {
    setTableFilters(next)
    setPage(1)
  }
  const sortedField = sort.length === 1 ? sort[0] : null
  const activeSortKey = sortedField
    ? Object.entries(columnSortField).find(
        ([, field]) => field === sortedField.field,
      )?.[0]
    : clientSort?.key
  const activeSortDir = sortedField
    ? sortedField.dir
    : (clientSort?.dir ?? null)
  const toggleColumnSort = (key: string) => {
    const dir =
      activeSortKey === key && activeSortDir === 'asc' ? 'desc' : 'asc'
    const field = columnSortField[key]
    if (field) {
      setSort([{ field, dir }])
      setClientSort(null)
    } else {
      setSort([])
      setClientSort({ key, dir })
    }
    setPage(1)
  }
  /** Sortable value for columns without a backend field; mirrors `cell()` but returns a comparable primitive. */
  const sortValue = (key: string, card: BoardCard): unknown => {
    switch (key) {
      case 'numeric_id':
        return Number(card.numeric_id)
      case 'created_order':
        return card.created_order ?? 0
      case 'branch':
        return card.branch.nombre
      case 'responsible':
        return card.responsible?.nombre ?? ''
      case 'delivered_on':
        return card.closed_at ?? ''
      case 'created_by':
        return card.created_by?.nombre ?? 'Sistema'
      case 'courier_assigned':
        return courierOf(card)?.assigned_at ?? ''
      case 'courier_delivered':
        return courierOf(card)?.delivered_at ?? ''
      case 'last_delivery':
        return card.last_delivery_on ?? ''
      default: {
        const property = properties.find((item) => `custom:${item.key}` === key)
        if (!property) return ''
        const values =
          (card as { treatment_custom_values?: Record<string, unknown> })
            .treatment_custom_values ?? {}
        return formatCustomValue(property, values[property.key]) || ''
      }
    }
  }
  // The board filters (branch, search, etc.) are controlled by the parent; any change invalidates the current page.
  const boardFiltersKey = boardFiltersToSearch(filters).toString()
  useEffect(() => setPage(1), [boardFiltersKey])

  const columnFiltersKey = JSON.stringify(columnFilters)
  useEffect(() => setPage(1), [columnFiltersKey])

  const loadedCards = table.data?.data ?? []
  const cards = loadedCards.filter((card) =>
    matchesCycleColumnFilters(
      card,
      columnFilters,
      (item) =>
        pipeline
          ? effectiveStage(
              pipeline,
              item.status,
              (item as { stage_id?: string | null }).stage_id,
            )?.id
          : undefined,
      properties,
    ),
  )
  const displayCards = clientSort
    ? [...cards].sort(
        (a, b) =>
          (clientSort.dir === 'asc' ? 1 : -1) *
          compareValues(
            sortValue(clientSort.key, a),
            sortValue(clientSort.key, b),
          ),
      )
    : cards
  const total = table.data?.total ?? 0

  const cell = (key: string, card: BoardCard): ReactNode => {
    const open = isOpenCycle(card)
    const paused =
      (card as { treatment_status?: string }).treatment_status === 'paused'
    const derived = paused ? 'Pausado' : derivedStatusLabel(card.derived_status)
    switch (key) {
      case 'patient': {
        const taskCount = (card as { task_count?: number }).task_count ?? 0
        const courierName = (card.patient as { courier_name?: string | null })
          .courier_name
        return (
          <div>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <button
                type="button"
                className="text-petroleo text-left font-semibold hover:underline"
                onClick={() => onOpenCard?.(card)}
              >
                {card.patient.nombre}
              </button>
              {taskCount > 0 && (
                <button
                  type="button"
                  className="bg-tealmax inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white hover:opacity-80"
                  title={`${taskCount} ${taskCount === 1 ? 'tarea activa' : 'tareas activas'}`}
                  aria-label={`Ver ${taskCount} ${taskCount === 1 ? 'tarea activa' : 'tareas activas'} de ${card.patient.nombre}`}
                  onClick={() => onOpenTasks?.(card)}
                >
                  {taskCount}
                </button>
              )}
            </span>
            {courierName && (
              <p className="text-muted flex items-center gap-1 text-xs">
                <Truck className="size-3" />
                {courierName}
              </p>
            )}
          </div>
        )
      }
      case 'medication':
        return (
          <>
            <p className="text-ink font-medium">{card.medication.nombre}</p>
            <p className="text-muted text-xs">{card.medication.presentacion}</p>
          </>
        )
      case 'status': {
        // El estado de una reposición abierta es su etapa en la configuración
        // del tablero; las cerradas muestran "Entregado Paciente".
        const stage = pipeline
          ? effectiveStage(
              pipeline,
              card.status,
              (card as { stage_id?: string | null }).stage_id,
            )
          : undefined
        if (open && canMove && stage) {
          const tone = stageTone(stage.name, stage.color)
          return (
            <label className="relative inline-flex items-center">
              <span className="sr-only">
                Cambiar estado del ciclo de {card.patient.nombre}
              </span>
              <tone.Icon
                aria-hidden="true"
                className="pointer-events-none absolute left-2 z-10 size-3.5"
                style={{ color: tone.fg }}
              />
              <Select
                value={stage.id}
                onChange={(event) => {
                  const next = openStageOptions.find(
                    (option) => option.id === event.target.value,
                  )
                  if (next) onSetStage(card, next)
                }}
                style={{ backgroundColor: tone.bg, color: tone.fg }}
                renderOption={renderStageOption}
                className="focus:border-tealmax h-8 appearance-none rounded-lg border border-transparent pr-7 pl-7 text-xs font-semibold outline-none"
              >
                {openStageOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </Select>
              <ChevronDown
                className="pointer-events-none absolute right-2 size-3.5"
                style={{ color: tone.fg }}
              />
            </label>
          )
        }
        if (open && stage)
          return <StageBadge name={stage.name} color={stage.color} />
        if (card.status === 'delivered')
          return (
            <StageBadge
              name="Entregado Paciente"
              label={cycleStatusLabels[card.status]}
            />
          )
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-950">
            {cycleStatusLabels[card.status]}
          </span>
        )
      }
      case 'created_at': {
        if (!card.created_at) return ''
        const elapsed = open ? elapsedSince(card.created_at, now) : null
        return (
          <div>
            <p>{formatDateTime12h(card.created_at)}</p>
            {elapsed && (
              <p
                className={cn(
                  'text-sm font-semibold tabular-nums',
                  elapsed.overMonth ? 'text-red-700' : 'text-emerald-700',
                )}
              >
                {elapsed.label}
              </p>
            )}
          </div>
        )
      }
      case 'expected_on':
        return formatDate(card.expected_on)
      case 'delivered_on':
        return (
          <span className="font-medium">
            {card.status === 'delivered' && card.closed_at
              ? formatDate(localDateOnly(card.closed_at))
              : ''}
          </span>
        )
      case 'courier_assigned':
        return courierStamp(
          courierOf(card)?.assigned_at,
          now,
          courierOf(card)?.name,
        )
      case 'courier_delivered':
        return courierStamp(courierOf(card)?.delivered_at, now)
      case 'derived':
        return derived ? <StatusChip status={derived} /> : null
      case 'numeric_id':
        return (
          <button
            type="button"
            className="text-petroleo font-semibold tabular-nums hover:underline"
            onClick={() => onOpenFollowUp?.(card)}
          >
            {card.numeric_id}
          </button>
        )
      case 'created_order':
        return (
          <span className="font-semibold tabular-nums">
            {card.created_order != null ? `#${card.created_order}` : ''}
          </span>
        )
      case 'branch':
        return (
          <BranchTag
            name={card.branch.nombre}
            labelColor={card.branch.label_color}
          />
        )
      case 'responsible':
        return <span>{card.responsible?.nombre ?? ''}</span>
      case 'created_by':
        return <span>{card.created_by?.nombre ?? 'Sistema'}</span>
      case 'last_delivery':
        return card.last_delivery_on ? (
          <div className="whitespace-nowrap tabular-nums">
            <p>{formatDate(card.last_delivery_on)}</p>
            <p className="text-sm font-semibold text-emerald-700">
              {elapsedSince(`${card.last_delivery_on}T00:00:00`, now).label}
            </p>
          </div>
        ) : (
          <span className="text-muted">—</span>
        )
      default: {
        const property = properties.find((item) => `custom:${item.key}` === key)
        if (!property) return null
        const values =
          (card as { treatment_custom_values?: Record<string, unknown> })
            .treatment_custom_values ?? {}
        return (
          <span className="text-muted">
            {formatCustomValue(property, values[property.key]) || ''}
          </span>
        )
      }
    }
  }

  // Los botones salen de las etapas configuradas en el tablero (nombre, color y orden).
  const stageOptions = [...(pipeline?.stages ?? [])].sort(
    (a, b) => a.position - b.position,
  )
  // Al abrir la tabla parte filtrada por "Pendiente"; después el usuario manda.
  const defaultStageApplied = useRef(false)
  useEffect(() => {
    if (defaultStageApplied.current || !pipeline) return
    defaultStageApplied.current = true
    const pending =
      stageOptions.find(
        (stage) => stage.name.trim().toLowerCase() === 'pendiente',
      ) ?? stageOptions.find((stage) => stage.system_status === 'to_notify')
    if (pending)
      setTableFilters((current) => ({ ...current, stage_id: pending.id }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pipeline])
  // Los conteos no dependen del botón elegido: se conservan mientras llega la respuesta nueva.
  const [stageCounts, setStageCounts] = useState<Record<string, number>>({})
  useEffect(() => {
    if (table.data?.stage_counts) setStageCounts(table.data.stage_counts)
  }, [table.data])
  const totalCount = Object.values(stageCounts).reduce(
    (sum, count) => sum + count,
    0,
  )
  const activeStageIds = tableFilters.stage_id
    ? tableFilters.stage_id.split(',')
    : []
  // La fecha de entrega solo tiene sentido al ver ciclos entregados: se muestra al filtrar por "Entregado".
  const closedStageIds = new Set(
    (pipeline?.stages ?? [])
      .filter((stage) => stage.system_status === 'closed')
      .map((stage) => stage.id),
  )
  const showDeliveredOn =
    activeStageIds.length > 0 &&
    activeStageIds.every((id) => closedStageIds.has(id))
  // El estado solo aporta al ver todas las etapas; con una etapa elegida sería la misma en cada fila.
  const showStatus = activeStageIds.length === 0
  const visibleColumnKeys = defaultColumnKeys.filter(
    (key) =>
      (key !== 'delivered_on' || showDeliveredOn) &&
      (key !== 'status' || showStatus),
  )
  // Sin marcar, cada estado se ve por separado; marcado, los estados elegidos se suman.
  const [multiStage, setMultiStage] = useState(false)
  const setStageIds = (ids: string[]) =>
    setFiltersAndResetPage({
      ...tableFilters,
      stage_id: ids.length ? ids.join(',') : undefined,
    })
  const toggleStage = (stageId: string | null) => {
    if (stageId === null) return setStageIds([])
    if (!multiStage)
      return setStageIds(
        activeStageIds.length === 1 && activeStageIds[0] === stageId
          ? []
          : [stageId],
      )
    setStageIds(
      activeStageIds.includes(stageId)
        ? activeStageIds.filter((id) => id !== stageId)
        : [...activeStageIds, stageId],
    )
  }
  const changeMultiStage = (checked: boolean) => {
    setMultiStage(checked)
    if (!checked && activeStageIds.length > 1)
      setStageIds(activeStageIds.slice(0, 1))
  }
  const textCell = (key: string, card: BoardCard): string => {
    const open = isOpenCycle(card)
    switch (key) {
      case 'numeric_id':
        return String(card.numeric_id)
      case 'created_order':
        return card.created_order != null ? `#${card.created_order}` : ''
      case 'branch':
        return card.branch.nombre
      case 'status': {
        const stage = pipeline
          ? effectiveStage(
              pipeline,
              card.status,
              (card as { stage_id?: string | null }).stage_id,
            )
          : undefined
        return open && stage ? stage.name : cycleStatusLabels[card.status]
      }
      case 'responsible':
        return card.responsible?.nombre ?? ''
      case 'patient':
        return card.patient.nombre
      case 'medication':
        return `${card.medication.nombre} ${card.medication.presentacion ?? ''}`.trim()
      case 'expected_on':
        return formatDate(card.expected_on)
      case 'delivered_on':
        return card.status === 'delivered' && card.closed_at
          ? formatDate(localDateOnly(card.closed_at))
          : ''
      case 'derived': {
        const paused =
          (card as { treatment_status?: string }).treatment_status === 'paused'
        return paused
          ? 'Pausado'
          : (derivedStatusLabel(card.derived_status) ?? '')
      }
      case 'last_delivery':
        return card.last_delivery_on
          ? `${formatDate(card.last_delivery_on)} · ${elapsedSince(`${card.last_delivery_on}T00:00:00`, now).label}`
          : ''
      case 'created_at':
        return card.created_at ? formatDateTime12h(card.created_at) : ''
      case 'created_by':
        return card.created_by?.nombre ?? 'Sistema'
      case 'courier_assigned': {
        const courier = courierOf(card)
        const iso = courier?.assigned_at
        return iso
          ? `${courier?.name ?? ''} · ${formatDateTime12h(iso)} · ${elapsedSince(iso, now).label}`
          : ''
      }
      case 'courier_delivered': {
        const iso = courierOf(card)?.delivered_at
        return iso
          ? `${formatDateTime12h(iso)} · ${elapsedSince(iso, now).label}`
          : ''
      }
      default: {
        const property = properties.find((item) => `custom:${item.key}` === key)
        if (!property) return ''
        const values =
          (card as { treatment_custom_values?: Record<string, unknown> })
            .treatment_custom_values ?? {}
        return formatCustomValue(property, values[property.key]) || ''
      }
    }
  }
  const printHeaders = visibleColumnKeys.map(
    (key) => allColumns.find((column) => column.key === key)?.label ?? key,
  )
  const printRows = displayCards.map((card) =>
    visibleColumnKeys.map((key) => textCell(key, card)),
  )

  const stagePill = (selectedOption: boolean) =>
    cn(
      'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold whitespace-nowrap transition',
      selectedOption
        ? 'border-tealmax bg-tealmax text-white'
        : 'border-border text-ink hover:bg-surface bg-white',
    )

  return (
    <div className="flex h-full min-h-0 flex-col">
      {toolbarSlot &&
        createPortal(
          <TableToolbarActions
            compact
            branchScoped
            title="Tablero de Reposiciones"
            headers={printHeaders}
            rows={printRows}
            filename="tablero-de-reposiciones"
            exportEntity="cycles"
            exportFilters={{ branchId: filters.branch_id }}
          />,
          toolbarSlot,
        )}
      {stageSlot &&
        createPortal(
          <div className="flex flex-wrap items-center justify-center gap-2">
            {activeStageIds.length === 0 ? (
              <span className="bg-tealmax inline-flex h-9 items-center rounded-full px-5 text-base font-bold text-white shadow-sm">
                Todos
              </span>
            ) : (
              stageOptions
                .filter((stage) => activeStageIds.includes(stage.id))
                .map((stage) => (
                  <StageBadge
                    key={stage.id}
                    name={stage.name}
                    color={stage.color}
                    strong
                    className="h-9 gap-2 px-5 text-base font-bold shadow-sm [&>svg]:size-4"
                  />
                ))
            )}
          </div>,
          stageSlot,
        )}
      <div
        role="group"
        aria-label="Filtrar por estado"
        className="app-scroll mb-3 flex shrink-0 flex-nowrap items-center gap-1.5 overflow-x-auto"
      >
        <label className="text-ink mr-1 inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-xs font-semibold whitespace-nowrap">
          <input
            type="checkbox"
            checked={multiStage}
            onChange={(event) => changeMultiStage(event.target.checked)}
            className="accent-tealmax size-4 cursor-pointer"
          />
          Múltiple
        </label>
        <button
          type="button"
          aria-pressed={activeStageIds.length === 0}
          onClick={() => toggleStage(null)}
          className={stagePill(activeStageIds.length === 0)}
        >
          Todos
          {totalCount > 0 && (
            <span className="font-normal tabular-nums opacity-80">
              {totalCount}
            </span>
          )}
        </button>
        {stageOptions.map((stage) => {
          const tone = stageTone(stage.name, stage.color)
          const selected = activeStageIds.includes(stage.id)
          return (
            <button
              key={stage.id}
              type="button"
              aria-pressed={selected}
              onClick={() => toggleStage(stage.id)}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold whitespace-nowrap transition hover:brightness-95"
              style={
                selected
                  ? {
                      backgroundColor: tone.fg,
                      borderColor: tone.fg,
                      color: '#fff',
                    }
                  : {
                      backgroundColor: tone.bg,
                      borderColor: 'transparent',
                      color: tone.fg,
                    }
              }
            >
              <tone.Icon aria-hidden="true" className="size-3.5 shrink-0" />
              {stage.name}
              {(stageCounts[stage.id] ?? 0) > 0 && (
                <span className="font-normal tabular-nums opacity-80">
                  {stageCounts[stage.id]}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <section
        aria-label="Vista tabla de ciclos"
        className="border-border flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border bg-white"
      >
        {table.isLoading ? null : table.isError ? (
          <p role="alert" className="min-h-0 flex-1 p-5 text-sm text-red-700">
            No pudimos cargar la tabla. {table.error.message}
          </p>
        ) : cards.length === 0 ? (
          <div className="min-h-0 flex-1 p-5">
            <EmptyState
              title="Sin ciclos para estos filtros"
              description="Prueba con otra sucursal, fecha o estado."
            />
          </div>
        ) : (
          <div className="app-scroll min-h-0 flex-1 overflow-auto">
            <table className="w-full min-w-[980px] border-collapse text-left text-sm">
              <thead className="bg-surface text-muted sticky top-0 z-10 text-[11px] tracking-wide uppercase">
                <tr>
                  {visibleColumnKeys.map((key) => {
                    const active = activeSortKey === key ? activeSortDir : null
                    return (
                      <th
                        key={key}
                        className="bg-surface px-4 py-3 font-semibold"
                      >
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => toggleColumnSort(key)}
                            className="hover:text-petroleo inline-flex items-center gap-1"
                          >
                            {
                              allColumns.find((column) => column.key === key)
                                ?.label
                            }
                            {active === 'asc' ? (
                              <ChevronUp className="size-3.5" />
                            ) : active === 'desc' ? (
                              <ChevronDown className="size-3.5" />
                            ) : (
                              <ChevronsUpDown className="size-3.5" />
                            )}
                          </button>
                          {key === 'numeric_id' && (
                            <InfoHint
                              plain
                              text="Haz clic en el ID para abrir el seguimiento al paciente: contactarlo, registrar el estado del aviso y gestionar tareas."
                            />
                          )}
                        </div>
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody className="divide-border divide-y">
                {displayCards.map((card, index) => (
                  <tr
                    key={card.cycle_id}
                    data-testid={`table-row-${card.cycle_id}`}
                    className={cn(
                      index % 2 === 1 ? 'bg-slate-100' : 'bg-white',
                      'hover:bg-surface/50',
                    )}
                  >
                    {visibleColumnKeys.map((key) => (
                      <td key={key} className="px-4 py-3">
                        {cell(key, card)}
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
            total={total}
            onChange={setPage}
            onRowsChange={(next) => {
              setRows(next)
              setPage(1)
            }}
            disabled={table.isFetching}
          />
        </div>
      </section>
    </div>
  )
}
