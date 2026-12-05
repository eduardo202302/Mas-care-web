import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Repeat, Search, UserCheck, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ModalSection } from '@/components/ui/ModalSection'
import { cn } from '@/lib/cn'
import { api } from '@/lib/http'
import { foldText } from '@/lib/text'
import { compareValues } from '@/lib/table-sort'

type BranchUser = {
  id: string
  numericId: string
  name: string
  roleName?: string | null
  allBranches?: boolean
  branches: { id: string; name: string }[]
}

const fieldClass =
  'border-border text-ink placeholder:text-muted/70 focus:border-tealmax focus:ring-tealmax/15 h-10 w-full rounded-lg border bg-white px-3 text-sm transition outline-none focus:ring-2'

/** Sección "Responsable": usuarios de la sucursal del tratamiento, con el mismo diseño que el selector de paciente. */
export function ResponsiblePicker({
  value,
  onChange,
  branchId,
  suggestedUserIds = [],
  autoSuggest = true,
  readOnly = false,
  error,
  embedded = false,
}: {
  embedded?: boolean
  value: string
  onChange: (userId: string) => void
  branchId: string
  /** Candidatos en orden de preferencia; se elige el primero que pertenezca a la sucursal. */
  suggestedUserIds?: (string | null | undefined)[]
  autoSuggest?: boolean
  /** Sin permiso para cambiar el responsable: se muestra pero no se edita. */
  readOnly?: boolean
  error?: string
}) {
  const [search, setSearch] = useState('')
  const [listOpen, setListOpen] = useState(false)
  const users = useQuery({
    queryKey: ['users', 'responsible-picker'],
    queryFn: () =>
      api<{ data: BranchUser[] }>('/api/v1/users?status=active&limit=100'),
  })
  const inBranch = (users.data?.data ?? []).filter(
    (user) =>
      user.allBranches ||
      user.branches.some((branch) => branch.id === branchId),
  )
  const selected = inBranch.find((user) => user.id === value)
  const term = foldText(search.trim())
  const items = (
    term
      ? inBranch.filter((user) => foldText(user.name).includes(term))
      : [...inBranch]
  ).sort((a, b) => compareValues(a.name, b.name))

  const suggestionKey = suggestedUserIds.join('|')
  useEffect(() => {
    if (!autoSuggest || !users.data) return
    if (inBranch.some((user) => user.id === value)) return
    const suggested = suggestedUserIds.find(
      (id) => id && inBranch.some((user) => user.id === id),
    )
    onChange(suggested ?? '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [users.data, branchId, suggestionKey])

  const body = (
    <div className="grid gap-1.5">
      <label
        htmlFor="treatment-responsible"
        className="text-ink text-sm font-medium"
      >
        Responsable {!readOnly && <span className="text-red-700">*</span>}
      </label>
      {selected ? (
        <div className="border-border flex items-center justify-between gap-3 rounded-lg border bg-white px-3 py-2">
          <div className="min-w-0">
            <p className="text-ink truncate text-sm font-semibold">
              {selected.name}
            </p>
            <p className="text-muted truncate text-xs">
              ID: <span className="font-semibold">{selected.numericId}</span>
              {selected.roleName ? ` · ${selected.roleName}` : ''}
            </p>
          </div>
          {!readOnly && (
            <Button
              type="button"
              variant="soft"
              className="h-7 shrink-0 px-2 text-xs"
              onClick={() => {
                onChange('')
                setSearch('')
              }}
            >
              <Repeat className="size-3.5" />
              Cambiar
            </Button>
          )}
        </div>
      ) : readOnly ? (
        <p className="text-muted text-xs">Sin responsable asignado.</p>
      ) : (
        <>
          <div className="relative">
            <Search className="text-muted absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <input
              id="treatment-responsible"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setListOpen(true)
              }}
              onFocus={() => setListOpen(true)}
              onBlur={() => window.setTimeout(() => setListOpen(false), 120)}
              placeholder="Buscar usuario de la sucursal…"
              autoComplete="off"
              role="combobox"
              aria-expanded={listOpen}
              aria-controls="treatment-responsible-options"
              aria-autocomplete="list"
              className={cn(fieldClass, 'pr-9 pl-9')}
            />
            {search && (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => setSearch('')}
                className="text-muted hover:text-ink absolute top-1/2 right-2 -translate-y-1/2 rounded p-1"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
          {listOpen && (
            <div
              id="treatment-responsible-options"
              role="listbox"
              aria-label="Usuarios"
              className="app-scroll border-border mt-1 max-h-56 overflow-y-auto rounded-lg border bg-white p-1 shadow-lg"
            >
              {users.isLoading ? (
                <p className="text-muted px-3 py-2 text-sm">Buscando…</p>
              ) : items.length ? (
                items.map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    role="option"
                    aria-selected={false}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      onChange(user.id)
                      setListOpen(false)
                    }}
                    className="hover:bg-surface flex w-full flex-col items-start gap-0.5 rounded-md px-3 py-2 text-left"
                  >
                    <span className="text-ink text-sm font-medium">
                      {user.name}
                    </span>
                    <span className="text-muted text-xs">
                      ID: {user.numericId}
                      {user.roleName ? ` · ${user.roleName}` : ''}
                    </span>
                  </button>
                ))
              ) : (
                <p className="text-muted px-3 py-2 text-sm">
                  No hay usuarios en esta sucursal.
                </p>
              )}
            </div>
          )}
          {error && (
            <p role="alert" className="text-xs text-red-700">
              {error}
            </p>
          )}
          {users.isError && (
            <p role="alert" className="text-xs text-red-700">
              No pudimos cargar los usuarios.
            </p>
          )}
        </>
      )}
    </div>
  )

  if (embedded) return body
  return (
    <ModalSection
      icon={<UserCheck className="size-4" />}
      title="Responsable"
      defaultCollapsed={false}
    >
      {body}
    </ModalSection>
  )
}
