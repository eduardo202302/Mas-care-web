import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router-dom'
import { StageBadge, renderStageOption } from '@/components/StageBadge'
import { useOriginState } from '@/lib/navigation-origin'
import { Search } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { Pagination } from '@/components/Pagination'
import { Select } from '@/components/ui/Select'
import { api } from '@/lib/http'
import { formatDateTime12h } from '@/lib/operations'
import { PAGE_ROWS, pageQuery } from '@/lib/paging'
import { cn } from '@/lib/cn'
import { formatDate, todayInputValue } from '@/lib/treatments'

type HistoryRow = {
  id: string
  numeric_id: string
  status: string
  stage_name: string | null
  branch_name: string | null
  responsible_name: string | null
  patient_id: string | null
  patient_name: string | null
  treatment_id: string
  medication_name: string | null
  expected_on: string
  expected_quantity: string
  closed_at: string | null
  created_at: string
}

type HistoryResponse = {
  data: HistoryRow[]
  total: number
  page: number
  rows: number
}

const STAGES = ['Cancelado', 'Entregado Cliente', 'Compra Externa'] as const

const fieldClass =
  'border-border text-ink placeholder:text-muted/70 focus:border-tealmax focus:ring-tealmax/15 h-10 rounded-lg border bg-white px-3 text-sm transition outline-none focus:ring-2'

function useDebounced(value: string, delay = 300) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(timer)
  }, [value, delay])
  return debounced
}

/** Reposiciones que pasaron al histórico: Cancelado, Entregado Cliente y Compra Externa. */
export function CycleHistoryTable() {
  // Los filtros viven en la URL: al abrir un paciente y volver atrás se regresa al histórico con los mismos filtros.
  const [searchParams, setSearchParams] = useSearchParams()
  const originState = useOriginState()
  const today = todayInputValue()
  const hasDates = searchParams.has('h_from') || searchParams.has('h_to')
  const stage = searchParams.get('h_stage') ?? ''
  const closedFrom = hasDates ? (searchParams.get('h_from') ?? '') : today
  const closedTo = hasDates ? (searchParams.get('h_to') ?? '') : today
  const page = Number(searchParams.get('h_page')) || 1
  const rows = Number(searchParams.get('h_rows')) || PAGE_ROWS
  const [search, setSearch] = useState(searchParams.get('h_q') ?? '')
  const q = useDebounced(search.trim())

  function setParams(changes: Record<string, string | null>) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const [key, value] of Object.entries(changes)) {
          if (value === null) next.delete(key)
          else next.set(key, value)
        }
        return next
      },
      { replace: true },
    )
  }
  const setDates = (from: string, to: string) =>
    setParams({ h_from: from, h_to: to, h_page: null })

  useEffect(() => {
    if ((searchParams.get('h_q') ?? '') === q) return
    setParams({ h_q: q || null, h_page: null })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q])

  const history = useQuery({
    queryKey: [
      'cycles',
      'history',
      { q, stage, closedFrom, closedTo, page, rows },
    ],
    queryFn: () =>
      api<HistoryResponse>(
        `/api/v1/cycles/history?${pageQuery({
          q,
          stage,
          closed_from: closedFrom,
          closed_to: closedTo,
          page,
          rows,
        })}`,
      ),
    placeholderData: (previous) => previous,
  })

  const items = history.data?.data ?? []

  return (
    <div className="border-border flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border bg-white">
      <div className="border-border flex flex-wrap items-center gap-2 border-b p-3">
        <div className="relative min-w-56 flex-1">
          <Search className="text-muted absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar paciente…"
            aria-label="Buscar paciente en el histórico"
            className={cn(fieldClass, 'w-full pl-9')}
          />
        </div>
        <Select
          value={stage}
          onChange={(event) =>
            setParams({ h_stage: event.target.value || null, h_page: null })
          }
          aria-label="Estado"
          renderOption={renderStageOption}
          className={cn(fieldClass, 'w-48')}
        >
          <option value="">Todos los estados</option>
          {STAGES.map((name) => (
            <option key={name} value={name}>
              {name.replace('Cliente', 'Paciente')}
            </option>
          ))}
        </Select>
        <label className="text-muted flex items-center gap-1.5 text-xs">
          Entrega desde
          <input
            type="date"
            value={closedFrom}
            onChange={(event) => setDates(event.target.value, closedTo)}
            className={fieldClass}
          />
        </label>
        <label className="text-muted flex items-center gap-1.5 text-xs">
          hasta
          <input
            type="date"
            value={closedTo}
            onChange={(event) => setDates(closedFrom, event.target.value)}
            className={fieldClass}
          />
        </label>
      </div>

      {history.isError ? (
        <p role="alert" className="p-5 text-sm text-red-700">
          No pudimos cargar el histórico. {history.error.message}
        </p>
      ) : history.isLoading ? null : items.length === 0 ? (
        <div className="p-5">
          <EmptyState
            title="Sin reposiciones en el histórico"
            description="Cada día a las 12 AM pasan aquí las reposiciones canceladas, entregadas al paciente y de compra externa."
          />
        </div>
      ) : (
        <div className="app-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full min-w-[980px] border-collapse text-left text-sm">
            <thead className="bg-surface text-muted sticky top-0 z-10 text-[11px] tracking-wide uppercase">
              <tr>
                {[
                  'ID',
                  'Sucursal',
                  'Responsable',
                  'Paciente',
                  'Medicamento',
                  'Fecha Prox. Venta',
                  'Cantidad',
                  'Estado',
                  'Fecha de Entrega',
                  'Creada',
                ].map((label) => (
                  <th
                    key={label}
                    className="bg-surface px-4 py-3 font-semibold"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {items.map((item, index) => (
                <tr
                  key={item.id}
                  className={cn(
                    index % 2 === 1 ? 'bg-slate-100' : 'bg-white',
                    'hover:bg-surface/50',
                  )}
                >
                  <td className="px-4 py-3 font-semibold">{item.numeric_id}</td>
                  <td className="px-4 py-3">{item.branch_name ?? '—'}</td>
                  <td className="px-4 py-3">{item.responsible_name ?? '—'}</td>
                  <td className="px-4 py-3">
                    {item.patient_id ? (
                      <Link
                        to={`/pacientes/${item.patient_id}`}
                        state={originState}
                        className="hover:text-tealmax hover:underline"
                      >
                        {item.patient_name}
                      </Link>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-4 py-3">{item.medication_name ?? '—'}</td>
                  <td className="px-4 py-3">{formatDate(item.expected_on)}</td>
                  <td className="px-4 py-3">
                    {Number(item.expected_quantity)}
                  </td>
                  <td className="px-4 py-3">
                    {item.stage_name ? (
                      <StageBadge
                        name={item.stage_name}
                        label={item.stage_name.replace('Cliente', 'Paciente')}
                      />
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {item.closed_at ? formatDateTime12h(item.closed_at) : '—'}
                  </td>
                  <td className="px-4 py-3">
                    {formatDateTime12h(item.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {history.data && history.data.total > 0 && (
        <Pagination
          page={page}
          rows={rows}
          total={history.data.total}
          onChange={(next) => setParams({ h_page: String(next) })}
          onRowsChange={(next) =>
            setParams({ h_rows: String(next), h_page: null })
          }
        />
      )}
    </div>
  )
}
