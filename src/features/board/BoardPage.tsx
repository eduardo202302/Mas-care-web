import { useEffect, useMemo, useState } from 'react'
import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  BellRing,
  History,
  LayoutGrid,
  List,
  PackageCheck,
  RefreshCw,
  Truck,
} from 'lucide-react'
import { AlertsTable } from './AlertsTable'
import { CourierDialog } from './CourierDialog'
import { CycleHistoryTable } from './CycleHistoryTable'
import {
  followUpStateOfStage,
  type FollowUpState,
} from '@/features/dashboard/follow-up-fields'
import { Button } from '@/components/ui/Button'
import {
  DateRangeFilter,
  PRESETS as DATE_PRESETS,
  presetRange,
  type Preset,
} from '@/components/ui/DateRangeFilter'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/EmptyState'
import { effectiveStage, usePipeline, type PipelineStage } from '@/lib/pipeline'
import { NewCycleDialog } from './NewCycleDialog'
import { CycleCloseDialog } from './CycleCloseDialog'
import { useToast } from '@/components/ui/Toast'
import { KanbanBoard, type KanbanMove } from '@/components/kanban/KanbanBoard'
import { useActiveBranch } from '@/lib/active-branch'
import { api, ApiError } from '@/lib/http'
import { useCan, useMe } from '@/lib/permissions'
import {
  boardFiltersFromSearch,
  boardFiltersToSearch,
  boardQueryKey,
  isOpenCycle,
  movePromptsNotice,
  statusOfLane,
  type BoardCard,
  type BoardColumnKey,
  type BoardData,
  type BoardFilters,
  type BoardLaneKey,
  type CycleStatus,
} from '@/lib/board'
import { useUiStore, type BoardView } from '@/stores/ui-store'
import {
  appendColumnPage,
  fetchBoard,
  fetchBoardColumn,
  moveCardInBoard,
  moveCycle,
} from './board-api'
import { BoardFilters as BoardFilterBar } from './BoardFilters'
import { StageIcon, stageTone } from '@/components/StageBadge'
import { BoardNoticeDialog, StockOutDialog } from './BoardDialogs'
import { CycleCard } from './CycleCard'
import { CycleTable } from './CycleTable'
import {
  emptyCycleColumnFilters,
  type CycleColumnFilters,
} from './cycleColumnFilters'
import { StockMarkDialog } from '@/features/settings/StockMarkDialog'

/** Carril del servidor del que salen las tarjetas de una etapa. */
const laneOfStage = (
  stage: PipelineStage,
  hasCreated: boolean,
): BoardLaneKey =>
  hasCreated && stage.is_initial && stage.system_status === 'to_notify'
    ? 'created'
    : (stage.system_status as BoardColumnKey)

/** Clave de columna: el carril si la etapa va sola en él, si no su id. */
const columnKeyOfStage = (
  stage: PipelineStage,
  stages: PipelineStage[],
  hasCreated: boolean,
) =>
  stages.filter(
    (other) =>
      laneOfStage(other, hasCreated) === laneOfStage(stage, hasCreated),
  ).length === 1
    ? laneOfStage(stage, hasCreated)
    : stage.id

export default function BoardPage() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: me } = useMe()
  const { data: pipeline } = usePipeline()
  const [columnFilters, setColumnFilters] = useState<CycleColumnFilters>(
    emptyCycleColumnFilters,
  )
  const [newCycleFor, setNewCycleFor] = useState<'top' | null>(null)
  const [courierOpen, setCourierOpen] = useState(false)
  const [toolbarSlot, setToolbarSlot] = useState<HTMLElement | null>(null)
  const canCreateCycle = useCan('treatments:write')
  const boardView = useUiStore((state) => state.boardView)
  const setBoardView = useUiStore((state) => state.setBoardView)

  // El menú y el selector de etapa de la tarjeta no cambian el estado: se cambia arrastrando la tarjeta o con el Seguimiento del paciente.
  const canMove = false
  const canDrag = useCan('cycle:move')
  const canWrite = useCan('treatments:write')
  const { branchId: alertsBranchId, ready: alertsBranchReady } =
    useActiveBranch()
  const activeAlerts = useQuery({
    queryKey: ['tasks', 'alerts', 'count', 'active', alertsBranchId ?? 'all'],
    queryFn: () => {
      const params = new URLSearchParams({
        is_alert: 'true',
        status: 'open,in_progress,paused,rescheduled',
        page: '1',
        rows: '1',
      })
      if (alertsBranchId) params.set('branch_id', alertsBranchId)
      return api<{ total: number }>(`/api/v1/tasks?${params.toString()}`)
    },
    enabled: alertsBranchReady,
  })

  const meBranches = me?.branches
  // Las sucursales del filtro son las que están seleccionadas en el menú lateral.
  const branchOptions = useMemo(() => {
    const all = meBranches ?? []
    return alertsBranchId
      ? all.filter((branch) => branch.id === alertsBranchId)
      : all
  }, [meBranches, alertsBranchId])
  const filters = useMemo<BoardFilters>(() => {
    const fromUrl = boardFiltersFromSearch(searchParams)
    const valid = branchOptions.some(
      (branch) => branch.id === fromUrl.branch_id,
    )
    return {
      ...fromUrl,
      branch_id: valid ? fromUrl.branch_id : alertsBranchId,
    }
  }, [searchParams, branchOptions, alertsBranchId])
  const effectiveFilters = filters
  const branchReady = Boolean(me) && alertsBranchReady

  const isHistory = searchParams.get('view') === 'historico'
  const isAlerts = searchParams.get('view') === 'alertas'
  const isOtherView = isHistory || isAlerts
  const view: BoardView =
    searchParams.get('view') === 'tabla'
      ? 'table'
      : searchParams.get('view') === 'tablero'
        ? 'board'
        : boardView

  // Al entrar al módulo siempre se parte de la tabla y del filtro "Ayer" (por fecha de venta: todas menos hoy).
  const [ready, setReady] = useState(false)
  useEffect(() => {
    // Al volver al histórico (por ejemplo desde un paciente) se conserva esa vista y sus filtros.
    if (
      searchParams.get('view') === 'historico' ||
      searchParams.get('view') === 'alertas'
    ) {
      setReady(true)
      return
    }
    setBoardView('table')
    const yesterday = presetRange('yesterday')
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('view')
        next.delete('expected_from')
        next.delete('expected_to')
        if (yesterday.except) next.set('expected_except', yesterday.except)
        return next
      },
      { replace: true },
    )
    setReady(true)
    // Solo al montar: después el usuario manda.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Conteo por atajo de fecha (Hoy, Ayer, 7 días…): mismos filtros del tablero
  // pero con el rango de cada atajo; solo se pide el total.
  const presetCountQueries = useQueries({
    queries: DATE_PRESETS.map(({ key }) => {
      const range = presetRange(key)
      const search = boardFiltersToSearch({
        ...effectiveFilters,
        expected_from: range.from,
        expected_to: range.to,
        expected_except: range.except,
      })
      search.set('page', '1')
      search.set('rows', '1')
      return {
        queryKey: ['cycles', 'date-preset-count', key, search.toString()],
        queryFn: () =>
          api<{ total: number }>(`/api/v1/cycles?${search.toString()}`),
        enabled: branchReady && ready,
      }
    }),
  })
  const presetCounts: Partial<Record<Preset, number>> = {}
  DATE_PRESETS.forEach(({ key }, index) => {
    const total = presetCountQueries[index]?.data?.total
    if (total !== undefined) presetCounts[key] = total
  })

  const board = useQuery({
    queryKey: boardQueryKey(effectiveFilters),
    queryFn: () => fetchBoard(effectiveFilters),
    enabled: branchReady && ready,
  })

  const [loadingColumn, setLoadingColumn] = useState<BoardLaneKey | null>(null)
  // `afterMove`: el aviso se abre tras pasar la reposición a otro estado, que ya decidió el usuario.
  const [noticeCard, setNoticeCard] = useState<{
    card: BoardCard
    afterMove: boolean
    initialState?: FollowUpState
    initialTab?: 'status' | 'tasks'
  } | null>(null)
  const [editingCycle, setEditingCycle] = useState<BoardCard | null>(null)
  const [closing, setClosing] = useState<BoardCard | null>(null)
  const [stockCard, setStockCard] = useState<BoardCard | null>(null)
  const [stockConflict, setStockConflict] = useState<{
    card: BoardCard
    afterId: string | null
    beforeId: string | null
  } | null>(null)

  const move = useMutation({
    mutationFn: (variables: {
      card: BoardCard
      to: CycleStatus
      /** Carril de destino cuando es "Creado", que comparte estado con "Por avisar". */
      lane?: BoardLaneKey
      /** Etapa de destino: `null` la deja en la por defecto; sin valor, la columna decide. */
      stageId?: string | null
      afterId: string | null
      beforeId: string | null
      confirm?: boolean
      /** No abre el aviso al terminar (lo abre quien llama). */
      silent?: boolean
    }) =>
      moveCycle(variables.card.cycle_id, {
        to_status: variables.to,
        ...(variables.stageId !== undefined
          ? { stage_id: variables.stageId }
          : {}),
        expected_version: variables.card.version,
        after_id: variables.afterId,
        before_id: variables.beforeId,
        ...(variables.confirm ? { confirm_out_of_stock: true } : {}),
      }),
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: ['board'] })
      const key = boardQueryKey(effectiveFilters)
      const previous = queryClient.getQueryData<BoardData>(key)
      if (previous) {
        queryClient.setQueryData(
          key,
          moveCardInBoard(
            previous,
            variables.card,
            variables.lane ?? (variables.to as BoardColumnKey),
            variables.afterId,
            variables.beforeId,
            variables.stageId,
          ),
        )
      }
      return { previous, key }
    },
    onError: (error, variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(context.key, context.previous)
      }
      if (error instanceof ApiError && error.code === 'STOCK_OUT_OF_STOCK') {
        setStockConflict({
          card: variables.card,
          afterId: variables.afterId,
          beforeId: variables.beforeId,
        })
        return
      }
      if (error instanceof ApiError && error.status === 409) {
        toast.push(
          'Alguien movió esta tarjeta. Actualizamos el tablero.',
          'warning',
        )
        void queryClient.invalidateQueries({ queryKey: ['board'] })
        return
      }
      toast.push(error.message, 'error')
    },
    onSuccess: (result, variables) => {
      // Solo Creado → Avisado y Confirmado → Preparado piden registrar el aviso al paciente.
      if (
        !variables.silent &&
        movePromptsNotice(
          variables.card.status,
          statusOfLane(variables.lane ?? (variables.to as BoardColumnKey)),
        )
      )
        setNoticeCard({ card: variables.card, afterMove: true })
      for (const warning of result.warnings ?? []) {
        if (warning.code === 'STOCK_LOW') {
          toast.push('Existencias bajas en esta sucursal.', 'warning')
        }
        if (warning.code === 'STOCK_STALE') {
          toast.push(
            'La marca de existencias tiene más de 7 días. Conviene revisarla.',
            'warning',
          )
        }
      }
    },
    onSettled: (_data, _error, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['board'] })
      void queryClient.invalidateQueries({ queryKey: ['cycles'] })
      void queryClient.invalidateQueries({
        queryKey: ['patients', variables.card.patient.id, 'activities'],
      })
    },
  })

  function updateFilters(next: BoardFilters) {
    const params = new URLSearchParams(searchParams)
    for (const key of [
      'branch_id',
      'responsible_user_id',
      'medication_id',
      'derived_status',
      'q',
      'expected_from',
      'expected_to',
      'expected_except',
      'created_from',
      'created_to',
      'closed_from',
      'closed_to',
    ] as const) {
      if (next[key]) params.set(key, next[key]!)
      else params.delete(key)
    }
    setSearchParams(params, { replace: true })
  }

  function setView(next: BoardView) {
    setBoardView(next)
    const params = new URLSearchParams(searchParams)
    params.set('view', next === 'table' ? 'tabla' : 'tablero')
    setSearchParams(params, { replace: true })
  }

  async function loadMore(status: BoardLaneKey) {
    const column = board.data?.columns[status]
    if (!column) return
    const cursor = column.next_cursor ?? column.cards.at(-1)?.cycle_id
    setLoadingColumn(status)
    try {
      const page = await fetchBoardColumn(status, effectiveFilters, cursor)
      queryClient.setQueryData<BoardData>(
        boardQueryKey(effectiveFilters),
        (previous) =>
          previous ? appendColumnPage(previous, status, page) : previous,
      )
    } catch (error) {
      toast.push(
        error instanceof Error
          ? error.message
          : 'No pudimos cargar más tarjetas.',
        'error',
      )
    } finally {
      setLoadingColumn(null)
    }
  }

  /** Una reposición en «Cancelado» no avanza a Preparado, Compra Externa ni Entregado (el servidor también lo impide). */
  function blockedByCancelled(card: BoardCard, toStatus: string) {
    if (
      !pipeline ||
      !['prepared', 'closed', 'delivered', 'not_picked_up'].includes(toStatus)
    )
      return false
    const stage = effectiveStage(
      pipeline,
      card.status,
      (card as { stage_id?: string | null }).stage_id,
    )
    if (stage?.name.trim().toLowerCase() !== 'cancelado') return false
    toast.push(
      'Una reposición en «Cancelado» no puede pasar a Preparado, Compra Externa ni Entregado.',
      'warning',
    )
    return true
  }

  function handleMove(moveRequest: KanbanMove<BoardCard>) {
    const stages = pipeline?.stages ?? []
    const hasCreated = Boolean(board.data?.columns.created)
    const stage = stages.find(
      (item) => columnKeyOfStage(item, stages, hasCreated) === moveRequest.to,
    )
    if (!stage) return
    // Cambiar de columna se hace con el Seguimiento (mismas reglas y datos por estado); dentro de la misma columna solo se reordena.
    if (moveRequest.from !== moveRequest.to) {
      const state = followUpStateOfStage(stage)
      if (state)
        setNoticeCard({
          card: moveRequest.item,
          afterMove: false,
          initialState: state,
        })
      return
    }
    if (blockedByCancelled(moveRequest.item, stage.system_status)) return
    const lane = laneOfStage(stage, hasCreated)
    move.mutate({
      card: moveRequest.item,
      to: stage.system_status as CycleStatus,
      lane,
      stageId: stage.id,
      afterId: moveRequest.afterId,
      beforeId: moveRequest.beforeId,
    })
  }

  function moveFromMenu(card: BoardCard, to: CycleStatus) {
    if (blockedByCancelled(card, to)) return
    move.mutate({ card, to, afterId: null, beforeId: null })
  }

  /** Estado de la tabla: pasa la reposición a una etapa, moviéndola de columna si la etapa es de otra. */
  async function setStageFromTable(card: BoardCard, stage: PipelineStage) {
    if (blockedByCancelled(card, stage.system_status)) return
    // Entregar pide la fecha y la cantidad en su propio diálogo.
    if (stage.system_status === 'closed') {
      setClosing(card)
      return
    }
    if (stage.system_status !== card.status) {
      try {
        await move.mutateAsync({
          card,
          to: stage.system_status as CycleStatus,
          afterId: null,
          beforeId: null,
          silent: true,
        })
      } catch {
        // `move` ya avisó del error (existencias, conflicto de versión, etc.).
        return
      }
    }
    try {
      await api(`/api/v1/cycles/${encodeURIComponent(card.cycle_id)}/stage`, {
        method: 'PATCH',
        body: JSON.stringify({ stage_id: stage.id }),
      })
      if (movePromptsNotice(card.status, stage.system_status))
        setNoticeCard({ card, afterMove: true })
    } catch (error) {
      toast.push(
        error instanceof Error ? error.message : 'No pudimos cambiar la etapa.',
        'error',
      )
    }
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['board'] }),
      queryClient.invalidateQueries({ queryKey: ['cycles'] }),
      queryClient.invalidateQueries({ queryKey: ['pipeline'] }),
    ])
  }

  // Una columna por etapa del tablero (las mismas del estado de la tabla); las tarjetas se reparten por su etapa.
  const columns = useMemo(() => {
    const data = board.data
    const stages = [...(pipeline?.stages ?? [])].sort(
      (a, b) => a.position - b.position,
    )
    const hasCreated = Boolean(data?.columns.created)
    return stages.map((stage) => {
      const lane = laneOfStage(stage, hasCreated)
      const column = data?.columns[lane]
      const closed = stage.system_status === 'closed'
      const cards = (column?.cards ?? []).filter(
        (card) =>
          lane === 'created' ||
          effectiveStage(
            pipeline!,
            card.status,
            (card as { stage_id?: string | null }).stage_id,
          )?.id === stage.id,
      )
      const alone = columnKeyOfStage(stage, stages, hasCreated) === lane
      const count = alone ? (column?.count ?? 0) : cards.length
      return {
        key: columnKeyOfStage(stage, stages, hasCreated),
        title: stage.name,
        color: stageTone(stage.name, stage.color).fg,
        tint: stageTone(stage.name, stage.color).bg,
        icon: (
          <StageIcon name={stage.name} color={stage.color} className="size-4" />
        ),
        count,
        dueLabel: column
          ? alone
            ? `${column.count} en total · ${column.overdue_count ?? 0} vencidas · ${column.due_soon_count ?? 0} vencen en 3 días`
            : `${count} en total`
          : undefined,
        cards,
        droppable: !closed,
        note: closed
          ? 'Los ciclos cerrados no se mueven: la entrega ya quedó registrada. Para continuar el tratamiento usa «Crear Reposición».'
          : undefined,
        emptyText: closed
          ? 'Aún no hay entregas recientes.'
          : 'Sin tarjetas en esta columna.',
        hasMore: Boolean(column && column.count > column.cards.length),
        loadingMore: loadingColumn === lane,
        onLoadMore: () => void loadMore(lane),
      }
    })
  }, [board.data, loadingColumn, pipeline])

  if (!me || !ready) return null

  return (
    <div className="animate-in -mt-4 flex h-full min-h-0 flex-col">
      <PageHeader
        title="Tablero de Reposiciones"
        actions={
          <DateRangeFilter
            label="Filtrar por fecha de venta"
            chipLabel="Venta"
            counts={presetCounts}
            value={{
              from: filters.expected_from,
              to: filters.expected_to,
              except: filters.expected_except,
            }}
            onChange={(range) =>
              updateFilters({
                ...filters,
                expected_from: range.from,
                expected_to: range.to,
                expected_except: range.except,
              })
            }
          />
        }
      />

      <nav
        role="tablist"
        aria-label="Vista del tablero"
        className="border-border mb-3 flex shrink-0 items-center justify-between gap-2 border-b"
      >
        <div className="flex items-center gap-1">
          <button
            type="button"
            role="tab"
            aria-selected={!isOtherView && view === 'board'}
            onClick={() => setView('board')}
            className={`flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-semibold transition ${
              !isOtherView && view === 'board'
                ? 'border-tealmax text-petroleo'
                : 'text-muted hover:text-ink border-transparent'
            }`}
          >
            <LayoutGrid className="size-3.5" />
            Tablero
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isOtherView && view === 'table'}
            onClick={() => setView('table')}
            className={`flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-semibold transition ${
              !isOtherView && view === 'table'
                ? 'border-tealmax text-petroleo'
                : 'text-muted hover:text-ink border-transparent'
            }`}
          >
            <List className="size-3.5" />
            Tabla
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isHistory}
            onClick={() => {
              const params = new URLSearchParams(searchParams)
              params.set('view', 'historico')
              setSearchParams(params, { replace: true })
            }}
            className={`flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-semibold transition ${
              isHistory
                ? 'border-tealmax text-petroleo'
                : 'text-muted hover:text-ink border-transparent'
            }`}
          >
            <History className="size-3.5" />
            Histórico
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isAlerts}
            onClick={() => {
              const params = new URLSearchParams(searchParams)
              params.set('view', 'alertas')
              setSearchParams(params, { replace: true })
            }}
            className={`flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-semibold transition ${
              isAlerts
                ? 'border-tealmax text-petroleo'
                : 'text-muted hover:text-ink border-transparent'
            }`}
          >
            <BellRing className="size-3.5" />
            Alertas
            {(activeAlerts.data?.total ?? 0) > 0 && (
              <span
                aria-label={`${activeAlerts.data?.total} alertas pendientes`}
                className="bg-tealmax inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] leading-5 font-semibold text-white tabular-nums"
              >
                {activeAlerts.data?.total}
              </span>
            )}
          </button>
        </div>
        {!isOtherView && view === 'table' && (
          <div className="border-border bg-modulos/60 mb-1 flex items-center gap-1 rounded-xl border p-1">
            <div ref={setToolbarSlot} className="flex items-center" />
            <Button
              type="button"
              className="size-9 bg-white px-0 hover:bg-[#c3e9cf]"
              aria-label="Actualizar tablero"
              title="Actualizar tablero"
              onClick={() => {
                void board.refetch()
                void queryClient.invalidateQueries({ queryKey: ['cycles'] })
              }}
              disabled={board.isFetching}
            >
              <RefreshCw
                className={`size-4 ${board.isFetching ? 'animate-spin' : ''}`}
              />
            </Button>
          </div>
        )}
      </nav>

      {!isOtherView && (
        <BoardFilterBar
          filters={filters}
          onChange={updateFilters}
          branchOptions={branchOptions}
          branchLocked={branchOptions.length === 1}
          meId={me?.user.id}
          columnFilters={view === 'table' ? columnFilters : undefined}
          onColumnFiltersChange={
            view === 'table' ? setColumnFilters : undefined
          }
          tableLayout={view === 'table'}
          chipsActions={
            canCreateCycle && (
              <Button
                type="button"
                variant="primary"
                onClick={() => setNewCycleFor('top')}
              >
                <PackageCheck className="size-4" />
                Crear Reposición
              </Button>
            )
          }
          rightActions={
            <div className="flex items-center gap-2">
              {canCreateCycle && (
                <Button
                  type="button"
                  className="border-[#BFE0F0] bg-[#DDEFF8] text-[#1A6B8F] hover:bg-[#CBE6F3]"
                  onClick={() => setCourierOpen(true)}
                >
                  <Truck className="size-4" />
                  Mensajero
                </Button>
              )}
              {view !== 'table' && (
                <Button
                  type="button"
                  className="size-10 px-0"
                  aria-label="Actualizar tablero"
                  onClick={() => {
                    void board.refetch()
                    void queryClient.invalidateQueries({ queryKey: ['cycles'] })
                  }}
                  disabled={board.isFetching}
                >
                  <RefreshCw
                    className={`size-4 ${board.isFetching ? 'animate-spin' : ''}`}
                  />
                </Button>
              )}
            </div>
          }
        />
      )}

      {board.isError && !isOtherView && (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          <span>No pudimos cargar el tablero. {board.error.message}</span>
          <Button type="button" className="h-8" onClick={() => board.refetch()}>
            Reintentar
          </Button>
        </div>
      )}

      {/* El contenedor ocupa el alto restante: el encabezado queda fijo y solo se desplazan las columnas o la tabla. */}
      <div className="flex min-h-0 flex-1 flex-col">
        {isAlerts ? (
          <AlertsTable />
        ) : isHistory ? (
          <CycleHistoryTable />
        ) : view === 'table' ? (
          <CycleTable
            filters={effectiveFilters}
            columnFilters={columnFilters}
            toolbarSlot={toolbarSlot}
            canMove={canMove}
            onSetStage={(card, stage) => void setStageFromTable(card, stage)}
            onOpenCard={(card) => navigate(`/pacientes/${card.patient.id}`)}
            onOpenFollowUp={(card) => setNoticeCard({ card, afterMove: false })}
            onOpenTasks={(card) =>
              setNoticeCard({ card, afterMove: false, initialTab: 'tasks' })
            }
          />
        ) : board.isLoading || !branchReady || !pipeline ? null : board.data &&
          board.data.totals.open + board.data.totals.closed === 0 ? (
          <EmptyState
            title="El tablero está vacío"
            description="Cuando haya ciclos de reposición para esta sucursal, aparecerán aquí."
          />
        ) : (
          <KanbanBoard<BoardCard>
            columns={columns}
            getId={(card) => card.cycle_id}
            getLabel={(card) =>
              `${card.patient.nombre}, ${card.medication.nombre}`
            }
            canDragItem={(card, columnKey) =>
              canDrag && isOpenCycle(card) && columnKey !== 'closed'
            }
            onMove={handleMove}
            testIdPrefix="board"
            ariaLabel="Tablero de Reposiciones"
            fillHeight
            renderCard={(card, options) => (
              <CycleCard
                card={card}
                canMove={canMove}
                canWrite={canWrite}
                dragHandleProps={options.dragHandleProps}
                onEdit={() => setEditingCycle(card)}
                onNotice={() => setNoticeCard({ card, afterMove: false })}
                onMoveTo={(to) => moveFromMenu(card, to)}
              />
            )}
          />
        )}
      </div>

      {editingCycle && canWrite && (
        <NewCycleDialog
          key={`${editingCycle.cycle_id}-${editingCycle.version}`}
          editCard={editingCycle}
          onClose={() => setEditingCycle(null)}
        />
      )}
      {noticeCard && (
        <BoardNoticeDialog
          card={noticeCard.card}
          initialState={noticeCard.initialState}
          initialTab={noticeCard.initialTab}
          onClose={() => {
            setNoticeCard(null)
            void queryClient.invalidateQueries({ queryKey: ['cycles'] })
          }}
        />
      )}
      {closing && (
        <CycleCloseDialog
          card={closing}
          onClose={() => setClosing(null)}
          onCompleted={async () => {
            await Promise.all([
              queryClient.invalidateQueries({ queryKey: ['board'] }),
              queryClient.invalidateQueries({ queryKey: ['cycles'] }),
              queryClient.invalidateQueries({ queryKey: ['patients'] }),
              queryClient.invalidateQueries({ queryKey: ['treatments'] }),
              queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
            ])
            void board.refetch()
          }}
        />
      )}
      {stockCard && (
        <StockMarkDialog
          branchId={stockCard.branch.id}
          branchName={stockCard.branch.nombre}
          medicationId={stockCard.medication.id}
          medicationName={stockCard.medication.nombre}
          initialLevel={stockCard.stock_level}
          onClose={() => setStockCard(null)}
        />
      )}
      {stockConflict && (
        <StockOutDialog
          card={stockConflict.card}
          saving={move.isPending}
          onCancel={() => setStockConflict(null)}
          onUpdateStock={() => setStockCard(stockConflict.card)}
          onConfirm={() => {
            const pending = stockConflict
            setStockConflict(null)
            move.mutate({
              card: pending.card,
              to: 'prepared',
              afterId: pending.afterId,
              beforeId: pending.beforeId,
              confirm: true,
            })
          }}
        />
      )}
      {newCycleFor && <NewCycleDialog onClose={() => setNewCycleFor(null)} />}
      {courierOpen && <CourierDialog onClose={() => setCourierOpen(false)} />}
    </div>
  )
}
