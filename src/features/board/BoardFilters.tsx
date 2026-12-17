import { Select } from '@/components/ui/Select'
import { renderStageOption } from '@/components/StageBadge'
import { useEffect, useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Boxes,
  Building2,
  CalendarDays,
  Check,
  Clock,
  Filter,
  Flag,
  ListChecks,
  Pill,
  SlidersHorizontal,
  Tag,
  Trash2,
  User,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { SearchField } from '@/components/ui/SearchField'
import { api } from '@/lib/http'
import type { paths } from '@/lib/api-types'
import { useCustomProperties } from '@/lib/custom-properties'
import { usePipeline } from '@/lib/pipeline'
import { useCan, useMe } from '@/lib/permissions'
import {
  cycleStatusLabels,
  derivedStatusOptions,
  stockLevelLabels,
  type BoardFilters as Filters,
  type DerivedStatus,
} from '@/lib/board'
import {
  cycleColumnFilterCount,
  emptyCycleColumnFilters,
  nextActionLabels,
  type CycleColumnFilters,
} from './cycleColumnFilters'

type UserList =
  paths['/api/v1/users']['get']['responses'][200]['content']['application/json']
type MedicationList =
  paths['/api/v1/medications']['get']['responses'][200]['content']['application/json']

const controlClass =
  'border-border focus:border-tealmax h-10 w-full min-w-0 truncate rounded-lg border bg-white px-3 text-sm outline-none'

function FieldIcon({ children }: { children: ReactNode }) {
  return (
    <span className="bg-modulos text-cuidado pointer-events-none absolute top-1/2 left-1.5 z-10 flex size-7 -translate-y-1/2 items-center justify-center rounded-md">
      {children}
    </span>
  )
}

function ColumnField({
  label,
  icon,
  children,
}: {
  label: string
  icon: ReactNode
  children: ReactNode
}) {
  return (
    <label className="grid gap-1.5">
      <span className="text-ink text-sm font-medium">{label}</span>
      <span className="relative block">
        <FieldIcon>
          <span className="[&>svg]:size-4">{icon}</span>
        </FieldIcon>
        {children}
      </span>
    </label>
  )
}

const filterChipLabel: Partial<Record<keyof Filters, string>> = {
  branch_id: 'Sucursal',
  responsible_user_id: 'Responsable',
  medication_id: 'Medicamento',
  derived_status: 'Estado Vigencia',
  created_from: 'Creación desde',
  created_to: 'Creación hasta',
  closed_from: 'Entrega/No retiro desde',
  closed_to: 'Entrega/No retiro hasta',
}

export function BoardFilters({
  filters,
  onChange,
  branchOptions,
  branchLocked,
  meId,
  rightActions,
  chipsActions,
  columnFilters,
  onColumnFiltersChange,
  tableLayout = false,
}: {
  /** Diseño de la pestaña Tabla: embudo solo con icono y «Asignados a Mí» como interruptor. */
  tableLayout?: boolean
  filters: Filters
  onChange: (next: Filters) => void
  branchOptions: { id: string; name: string }[]
  branchLocked: boolean
  meId?: string
  rightActions?: ReactNode
  /** Acciones que van en la fila de filtros activos, a continuación de «Sucursal». */
  chipsActions?: ReactNode
  /** Filtros extra de la vista tabla; sin ellos solo se muestran los del tablero. */
  columnFilters?: CycleColumnFilters
  onColumnFiltersChange?: (next: CycleColumnFilters) => void
}) {
  const [query, setQuery] = useState(filters.q ?? '')
  const [panelOpen, setPanelOpen] = useState(false)
  const [draft, setDraft] = useState<Filters>(filters)
  const showColumns = Boolean(columnFilters && onColumnFiltersChange)
  const appliedColumns = columnFilters ?? emptyCycleColumnFilters
  const [columnDraft, setColumnDraft] =
    useState<CycleColumnFilters>(appliedColumns)
  const { data: pipeline } = usePipeline()
  // Estados del tablero tal como los configura la organización (los cerrados se eligen aparte).
  const openStages = [...(pipeline?.stages ?? [])]
    .filter((stage) => stage.system_status !== 'closed')
    .sort((a, b) => a.position - b.position)
  const properties = useCustomProperties('treatment').data?.data ?? []
  const users = useQuery({
    queryKey: ['users', 'board-filter'],
    queryFn: () => api<UserList>('/api/v1/users?limit=100'),
  })
  const medications = useQuery({
    queryKey: ['medications', 'board-filter'],
    queryFn: () =>
      api<MedicationList>('/api/v1/medications?archived=false&limit=100'),
  })

  useEffect(() => {
    setQuery(filters.q ?? '')
  }, [filters.q])

  useEffect(() => {
    const current = filters.q ?? ''
    if (query === current) return
    const timer = window.setTimeout(() => {
      onChange({ ...filters, q: query.trim() || undefined })
    }, 350)
    return () => window.clearTimeout(timer)
  }, [filters, onChange, query])

  function set<K extends keyof Filters>(key: K, value: Filters[K]) {
    onChange({ ...filters, [key]: value || undefined })
  }

  function setDraftField<K extends keyof Filters>(key: K, value: Filters[K]) {
    setDraft((prev) => ({ ...prev, [key]: value || undefined }))
  }

  function setColumnDraftField(patch: Partial<CycleColumnFilters>) {
    setColumnDraft((prev) => ({ ...prev, ...patch }))
  }

  function openPanel() {
    setDraft(filters)
    setColumnDraft(appliedColumns)
    setPanelOpen(true)
  }

  function applyDraft() {
    onChange(draft)
    onColumnFiltersChange?.(columnDraft)
    setPanelOpen(false)
  }

  function clearDraft() {
    setDraft({})
    setColumnDraft(emptyCycleColumnFilters)
    onChange({})
    onColumnFiltersChange?.(emptyCycleColumnFilters)
  }

  function removeFilter(key: keyof Filters) {
    onChange({ ...filters, [key]: undefined })
  }

  function removeColumnChip(key: string) {
    if (key.startsWith('custom:'))
      onColumnFiltersChange?.({
        ...appliedColumns,
        custom: { ...appliedColumns.custom, [key.slice(7)]: '' },
      })
    else onColumnFiltersChange?.({ ...appliedColumns, [key]: '' })
  }

  const canViewAll = useCan('cycles:view-all')
  const meName = useMe().data?.user.name
  const activeEntries = (
    Object.keys(filterChipLabel) as (keyof Filters)[]
  ).filter(
    (key) =>
      Boolean(filters[key]) &&
      (canViewAll || key !== 'responsible_user_id') &&
      (!branchLocked || key !== 'branch_id'),
  )
  const columnChips: { key: string; label: string; value: string }[] = []
  if (showColumns) {
    if (appliedColumns.status)
      columnChips.push({
        key: 'status',
        label: 'Estado',
        value:
          cycleStatusLabels[
            appliedColumns.status as keyof typeof cycleStatusLabels
          ] ?? appliedColumns.status,
      })
    if (appliedColumns.stage)
      columnChips.push({
        key: 'stage',
        label: 'Estado',
        value:
          pipeline?.stages.find((stage) => stage.id === appliedColumns.stage)
            ?.name ?? appliedColumns.stage,
      })
    if (appliedColumns.daysMin)
      columnChips.push({
        key: 'daysMin',
        label: 'Días mín.',
        value: appliedColumns.daysMin,
      })
    if (appliedColumns.daysMax)
      columnChips.push({
        key: 'daysMax',
        label: 'Días máx.',
        value: appliedColumns.daysMax,
      })
    if (appliedColumns.nextAction)
      columnChips.push({
        key: 'nextAction',
        label: 'Próxima acción',
        value: nextActionLabels[appliedColumns.nextAction],
      })
    if (appliedColumns.stock)
      columnChips.push({
        key: 'stock',
        label: 'Existencias',
        value:
          appliedColumns.stock === 'none'
            ? 'Sin marca'
            : stockLevelLabels[appliedColumns.stock],
      })
    for (const [key, value] of Object.entries(appliedColumns.custom)) {
      if (value)
        columnChips.push({
          key: `custom:${key}`,
          label: properties.find((item) => item.key === key)?.label ?? key,
          value,
        })
    }
  }
  const filterCount = activeEntries.length + columnChips.length
  const withoutLockedBranch = (values: Filters) =>
    Object.entries(values).some(
      ([key, value]) =>
        Boolean(value) && !(branchLocked && key === 'branch_id'),
    )
  const hasFilters = withoutLockedBranch(filters) || columnChips.length > 0
  const draftHasFilters =
    withoutLockedBranch(draft) ||
    (showColumns && cycleColumnFilterCount(columnDraft) > 0)
  const mine =
    !canViewAll || (Boolean(meId) && filters.responsible_user_id === meId)

  function userLabel(id: string) {
    return users.data?.data.find((user) => user.id === id)?.name ?? id
  }
  function medicationLabel(id: string) {
    const medication = medications.data?.data.find((item) => item.id === id)
    return (
      medication?.brandName ||
      medication?.genericName ||
      medication?.activeIngredient ||
      id
    )
  }
  function branchLabel(id: string) {
    return branchOptions.find((branch) => branch.id === id)?.name ?? id
  }
  function derivedLabel(value: string) {
    return (
      derivedStatusOptions.find((option) => option.value === value)?.label ??
      value
    )
  }
  function chipValue(key: keyof Filters): string {
    const value = filters[key]
    if (!value) return ''
    if (key === 'branch_id') return branchLabel(value)
    if (key === 'responsible_user_id') return userLabel(value)
    if (key === 'medication_id') return medicationLabel(value)
    if (key === 'derived_status') return derivedLabel(value)
    return value
  }

  return (
    <section aria-label="Filtros del tablero" className="mb-4">
      <div className="flex flex-wrap items-center gap-2">
        <SearchField
          wrapperClassName={
            tableLayout
              ? 'min-w-[220px] max-w-md flex-1'
              : 'min-w-[220px] flex-1'
          }
          aria-label="Buscar paciente"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar paciente…"
          className={`${controlClass} pl-9`}
        />
        {tableLayout && (
          <Button
            type="button"
            variant={hasFilters ? 'primary' : 'secondary'}
            aria-haspopup="dialog"
            aria-expanded={panelOpen}
            aria-label={`Filtro Avanzado${filterCount > 0 ? ` (${filterCount})` : ''}`}
            title="Filtro Avanzado"
            className="relative size-10 px-0"
            onClick={openPanel}
          >
            <Filter className="size-4" />
            {filterCount > 0 && (
              <span className="bg-petroleo absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full text-[10px] font-semibold text-white">
                {filterCount}
              </span>
            )}
          </Button>
        )}
        {tableLayout && <span className="ml-auto" />}
        {tableLayout && meId && canViewAll && (
          <Button
            type="button"
            variant={mine ? 'primary' : 'secondary'}
            aria-pressed={mine}
            onClick={() =>
              mine
                ? removeFilter('responsible_user_id')
                : set('responsible_user_id', meId)
            }
          >
            Asignados a Mí
          </Button>
        )}
        {!tableLayout && meId && canViewAll && (
          <div role="tablist" aria-label="Alcance" className="flex gap-1">
            <button
              type="button"
              role="tab"
              aria-selected={!mine}
              onClick={() => removeFilter('responsible_user_id')}
              className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                !mine
                  ? 'bg-surface text-petroleo border-tealmax border'
                  : 'border-border text-muted hover:text-ink bg-modulos border hover:bg-[#c3e9cf]'
              }`}
            >
              Todos Los Ciclos
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mine}
              onClick={() => set('responsible_user_id', meId)}
              className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                mine
                  ? 'bg-surface text-petroleo border-tealmax border'
                  : 'border-border text-muted hover:text-ink bg-modulos border hover:bg-[#c3e9cf]'
              }`}
            >
              Asignados a Mí
            </button>
          </div>
        )}
        {!tableLayout && (
          <Button
            type="button"
            variant={hasFilters ? 'primary' : 'secondary'}
            aria-haspopup="dialog"
            aria-expanded={panelOpen}
            className="h-10 gap-1.5"
            onClick={openPanel}
          >
            <SlidersHorizontal className="size-3.5" />
            Filtro Avanzado
            {filterCount > 0 ? ` (${filterCount})` : ''}
          </Button>
        )}
        {rightActions}
      </div>
      {(filterCount > 0 || chipsActions) && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {activeEntries.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => removeFilter(key)}
              className="border-border text-ink bg-modulos flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium hover:bg-[#c3e9cf]"
            >
              {filterChipLabel[key]}: {chipValue(key)}
              <X className="size-3" />
            </button>
          ))}
          {columnChips.map((chip) => (
            <button
              key={`col:${chip.key}`}
              type="button"
              onClick={() => removeColumnChip(chip.key)}
              className="border-border text-ink bg-modulos flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium hover:bg-[#c3e9cf]"
            >
              {chip.label}: {chip.value}
              <X className="size-3" />
            </button>
          ))}
          {chipsActions}
        </div>
      )}
      {panelOpen && (
        <Dialog
          title="Filtro Avanzado"
          description="Combina estos criterios para acotar el tablero."
          icon={<Filter className="size-6" />}
          onClose={() => setPanelOpen(false)}
          size="lg"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1.5">
              <span className="text-ink text-sm font-medium">Sucursal</span>
              <span className="relative block">
                <FieldIcon>
                  <Building2 className="size-4" />
                </FieldIcon>
                <Select
                  aria-label="Sucursal"
                  value={draft.branch_id ?? ''}
                  disabled={branchLocked}
                  onChange={(event) =>
                    setDraftField('branch_id', event.target.value)
                  }
                  className={`${controlClass} pl-11`}
                >
                  {!branchLocked && (
                    <option value="">Todas las sucursales</option>
                  )}
                  {branchOptions.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.name}
                    </option>
                  ))}
                </Select>
              </span>
            </label>
            {!canViewAll && meName && (
              <div className="grid gap-1.5">
                <span className="text-ink text-sm font-medium">
                  Responsable
                </span>
                <p className="h-10 w-full truncate rounded-lg border border-[#8ad6ae] bg-[#cdeedd] px-3 text-sm leading-10 text-[#0d6b4a]">
                  {meName}
                </p>
              </div>
            )}
            {canViewAll && (
              <label className="grid gap-1.5">
                <span className="text-ink text-sm font-medium">
                  Responsable
                </span>
                <span className="relative block">
                  <FieldIcon>
                    <User className="size-4" />
                  </FieldIcon>
                  <Select
                    aria-label="Responsable"
                    value={draft.responsible_user_id ?? ''}
                    onChange={(event) =>
                      setDraftField('responsible_user_id', event.target.value)
                    }
                    className={`${controlClass} pl-11`}
                  >
                    <option value="">Todos</option>
                    {(users.data?.data ?? []).map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.name}
                      </option>
                    ))}
                  </Select>
                </span>
              </label>
            )}
            <label className="grid gap-1.5">
              <span className="text-ink text-sm font-medium">Medicamento</span>
              <span className="relative block">
                <FieldIcon>
                  <Pill className="size-4" />
                </FieldIcon>
                <Select
                  aria-label="Medicamento"
                  value={draft.medication_id ?? ''}
                  onChange={(event) =>
                    setDraftField('medication_id', event.target.value)
                  }
                  className={`${controlClass} pl-11`}
                >
                  <option value="">Todos</option>
                  {(medications.data?.data ?? []).map((medication) => (
                    <option key={medication.id} value={medication.id}>
                      {medication.brandName ||
                        medication.genericName ||
                        medication.activeIngredient ||
                        'Medicamento'}
                    </option>
                  ))}
                </Select>
              </span>
            </label>
            <label className="grid gap-1.5">
              <span className="text-ink text-sm font-medium">
                Estado Vigencia
              </span>
              <span className="relative block">
                <FieldIcon>
                  <Tag className="size-4" />
                </FieldIcon>
                <Select
                  aria-label="Estado Vigencia"
                  value={draft.derived_status ?? ''}
                  onChange={(event) => {
                    const value = event.target.value as DerivedStatus | ''
                    setDraftField('derived_status', value || undefined)
                  }}
                  className={`${controlClass} pl-11`}
                >
                  <option value="">Todos</option>
                  {derivedStatusOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </span>
            </label>
            {showColumns && (
              <>
                <ColumnField label="Estado" icon={<Flag />}>
                  <Select
                    aria-label="Estado"
                    renderOption={renderStageOption}
                    value={columnDraft.stage || columnDraft.status}
                    onChange={(event) => {
                      const value = event.target.value
                      const isStage = openStages.some(
                        (stage) => stage.id === value,
                      )
                      setColumnDraftField(
                        isStage
                          ? { stage: value, status: '' }
                          : { stage: '', status: value },
                      )
                    }}
                    className={`${controlClass} pl-11`}
                  >
                    <option value="">Todos</option>
                    {openStages.map((stage) => (
                      <option key={stage.id} value={stage.id}>
                        {stage.name}
                      </option>
                    ))}
                    <option value="delivered">Entregado Paciente</option>
                  </Select>
                </ColumnField>
                <ColumnField label="Días mín." icon={<Clock />}>
                  <input
                    type="number"
                    aria-label="Días mínimo"
                    value={columnDraft.daysMin}
                    onChange={(event) =>
                      setColumnDraftField({ daysMin: event.target.value })
                    }
                    className={`${controlClass} pl-11`}
                  />
                </ColumnField>
                <ColumnField label="Días máx." icon={<Clock />}>
                  <input
                    type="number"
                    aria-label="Días máximo"
                    value={columnDraft.daysMax}
                    onChange={(event) =>
                      setColumnDraftField({ daysMax: event.target.value })
                    }
                    className={`${controlClass} pl-11`}
                  />
                </ColumnField>
                <ColumnField label="Próxima acción" icon={<ListChecks />}>
                  <Select
                    aria-label="Próxima acción"
                    value={columnDraft.nextAction}
                    onChange={(event) =>
                      setColumnDraftField({
                        nextAction: event.target
                          .value as CycleColumnFilters['nextAction'],
                      })
                    }
                    className={`${controlClass} pl-11`}
                  >
                    <option value="">Todas</option>
                    {Object.entries(nextActionLabels).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </Select>
                </ColumnField>
                <ColumnField label="Existencias" icon={<Boxes />}>
                  <Select
                    aria-label="Existencias"
                    value={columnDraft.stock}
                    onChange={(event) =>
                      setColumnDraftField({
                        stock: event.target
                          .value as CycleColumnFilters['stock'],
                      })
                    }
                    className={`${controlClass} pl-11`}
                  >
                    <option value="">Todas</option>
                    {Object.entries(stockLevelLabels).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                    <option value="none">Sin marca</option>
                  </Select>
                </ColumnField>
                {properties.map((property) => (
                  <ColumnField
                    key={property.key}
                    label={property.label}
                    icon={<Tag />}
                  >
                    {property.options.length > 0 ? (
                      <Select
                        aria-label={property.label}
                        value={columnDraft.custom[property.key] ?? ''}
                        onChange={(event) =>
                          setColumnDraftField({
                            custom: {
                              ...columnDraft.custom,
                              [property.key]: event.target.value,
                            },
                          })
                        }
                        className={`${controlClass} pl-11`}
                      >
                        <option value="">Todos</option>
                        {property.options.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </Select>
                    ) : (
                      <input
                        aria-label={property.label}
                        value={columnDraft.custom[property.key] ?? ''}
                        onChange={(event) =>
                          setColumnDraftField({
                            custom: {
                              ...columnDraft.custom,
                              [property.key]: event.target.value,
                            },
                          })
                        }
                        placeholder="Contiene…"
                        className={`${controlClass} pl-11`}
                      />
                    )}
                  </ColumnField>
                ))}
              </>
            )}
            <label className="grid gap-1.5">
              <span className="text-ink text-sm font-medium">
                Fecha de creación desde
              </span>
              <span className="relative block">
                <FieldIcon>
                  <CalendarDays className="size-4" />
                </FieldIcon>
                <input
                  aria-label="Fecha de creación desde"
                  type="date"
                  value={draft.created_from ?? ''}
                  onChange={(event) =>
                    setDraftField('created_from', event.target.value)
                  }
                  className={`${controlClass} pl-11`}
                />
              </span>
            </label>
            <label className="grid gap-1.5">
              <span className="text-ink text-sm font-medium">
                Fecha de creación hasta
              </span>
              <span className="relative block">
                <FieldIcon>
                  <CalendarDays className="size-4" />
                </FieldIcon>
                <input
                  aria-label="Fecha de creación hasta"
                  type="date"
                  value={draft.created_to ?? ''}
                  onChange={(event) =>
                    setDraftField('created_to', event.target.value)
                  }
                  className={`${controlClass} pl-11`}
                />
              </span>
            </label>
            <label className="grid gap-1.5">
              <span className="text-ink text-sm font-medium">
                Fecha de entrega o no retiro desde
              </span>
              <span className="relative block">
                <FieldIcon>
                  <CalendarDays className="size-4" />
                </FieldIcon>
                <input
                  aria-label="Fecha de entrega o no retiro desde"
                  type="date"
                  value={draft.closed_from ?? ''}
                  onChange={(event) =>
                    setDraftField('closed_from', event.target.value)
                  }
                  className={`${controlClass} pl-11`}
                />
              </span>
            </label>
            <label className="grid gap-1.5">
              <span className="text-ink text-sm font-medium">
                Fecha de entrega o no retiro hasta
              </span>
              <span className="relative block">
                <FieldIcon>
                  <CalendarDays className="size-4" />
                </FieldIcon>
                <input
                  aria-label="Fecha de entrega o no retiro hasta"
                  type="date"
                  value={draft.closed_to ?? ''}
                  onChange={(event) =>
                    setDraftField('closed_to', event.target.value)
                  }
                  className={`${controlClass} pl-11`}
                />
              </span>
            </label>
          </div>
          <div className="border-border mt-5 flex flex-col-reverse items-stretch justify-between gap-3 border-t pt-4 sm:flex-row sm:items-center">
            <Button
              type="button"
              className="gap-1.5 hover:border-red-200 hover:bg-red-50 hover:text-red-800"
              disabled={!hasFilters && !draftHasFilters}
              onClick={clearDraft}
            >
              <Trash2 className="size-3.5" />
              Limpiar Filtros
            </Button>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                className="hover:border-red-200 hover:bg-red-50 hover:text-red-800"
                onClick={() => setPanelOpen(false)}
              >
                Cancelar
              </Button>
              <Button
                type="button"
                variant="primary"
                className="gap-1.5 hover:bg-emerald-700"
                onClick={applyDraft}
              >
                <Check className="size-3.5" />
                Aplicar Filtros
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </section>
  )
}
