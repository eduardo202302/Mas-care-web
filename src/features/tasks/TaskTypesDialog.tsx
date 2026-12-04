import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Check, Pencil, Plus, Tags, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { TextField } from '@/components/ui/TextField'
import { api, ApiError } from '@/lib/http'
import { useCan } from '@/lib/permissions'
import type { TaskCustomType } from '@/lib/operations'

export const TASK_TYPES_KEY = ['tasks', 'custom-types'] as const

function errorText(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback
}

export function TaskTypesDialog({
  types,
  onCreated,
  onDeleted,
  onClose,
}: {
  types: TaskCustomType[]
  onCreated: (id: string) => void
  onDeleted: (id: string) => void
  onClose: () => void
}) {
  const canWrite = useCan('tasks:write')
  const queryClient = useQueryClient()
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['tasks'] })

  const create = useMutation({
    mutationFn: (name: string) =>
      api<TaskCustomType>('/api/v1/tasks/custom-types', {
        method: 'POST',
        body: JSON.stringify({ name }),
      }),
    onSuccess: async (type) => {
      await refresh()
      setNewName('')
      onCreated(type.id)
      onClose()
    },
  })
  const rename = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      api<TaskCustomType>(
        `/api/v1/tasks/custom-types/${encodeURIComponent(id)}`,
        { method: 'PATCH', body: JSON.stringify({ name }) },
      ),
    onSuccess: async () => {
      await refresh()
      setEditingId(null)
    },
  })
  const remove = useMutation({
    mutationFn: (id: string) =>
      api<void>(`/api/v1/tasks/custom-types/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      }),
    onSuccess: async (_, id) => {
      await refresh()
      onDeleted(id)
      setDeletingId(null)
    },
  })

  const trimmedNew = newName.trim()
  const trimmedEdit = editName.trim()
  const busy = create.isPending || rename.isPending || remove.isPending

  function submitCreate() {
    if (!trimmedNew || busy) return
    create.mutate(trimmedNew)
  }
  function submitRename(type: TaskCustomType) {
    if (!trimmedEdit || busy) return
    if (trimmedEdit === type.name) return setEditingId(null)
    rename.mutate({ id: type.id, name: trimmedEdit })
  }

  return (
    <Dialog
      title="Tipos de Tarea"
      description="Crea, renombra o elimina los tipos de tarea de tu compañía."
      icon={<Tags className="size-5" />}
      compactHeader
      bodyClassName="pt-3"
      onClose={onClose}
    >
      <div className="grid gap-4">
        {canWrite && (
          <div className="flex items-end gap-2">
            <div className="min-w-0 flex-1">
              <TextField
                label="Nuevo tipo"
                placeholder="Ej. Seguimiento"
                maxLength={60}
                autoComplete="off"
                value={newName}
                onChange={(event) => {
                  create.reset()
                  setNewName(event.target.value)
                }}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter') return
                  event.preventDefault()
                  submitCreate()
                }}
                error={
                  create.isError
                    ? errorText(create.error, 'No pudimos crear el tipo.')
                    : undefined
                }
              />
            </div>
            <Button
              type="button"
              variant="primary"
              disabled={!trimmedNew || busy}
              onClick={submitCreate}
            >
              <Plus className="size-4" />
              Agregar
            </Button>
          </div>
        )}

        <ul className="border-border divide-border max-h-80 divide-y overflow-y-auto rounded-lg border bg-white">
          {types.length === 0 && (
            <li className="text-muted px-3 py-3 text-sm">
              Aún no hay tipos personalizados.
            </li>
          )}
          {types.map((type) => (
            <li key={type.id} className="grid gap-1 px-3 py-2">
              {editingId === type.id ? (
                <div className="flex items-center gap-2">
                  <input
                    autoFocus
                    aria-label={`Nombre del tipo ${type.name}`}
                    maxLength={60}
                    value={editName}
                    onChange={(event) => {
                      rename.reset()
                      setEditName(event.target.value)
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault()
                        submitRename(type)
                      }
                      if (event.key === 'Escape') {
                        event.stopPropagation()
                        setEditingId(null)
                      }
                    }}
                    className="border-border text-ink focus:border-tealmax h-9 min-w-0 flex-1 rounded-lg border bg-white px-3 text-sm outline-none"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    className="h-9 px-2"
                    aria-label="Guardar nombre"
                    disabled={!trimmedEdit || busy}
                    onClick={() => submitRename(type)}
                  >
                    <Check className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="h-9 px-2"
                    aria-label="Cancelar edición"
                    onClick={() => setEditingId(null)}
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              ) : deletingId === type.id ? (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-ink text-sm">
                    ¿Eliminar «
                    <strong className="font-bold">{type.name}</strong>»?
                  </span>
                  <span className="flex gap-1">
                    <Button
                      type="button"
                      variant="danger"
                      className="h-8 px-3 text-xs"
                      disabled={busy}
                      onClick={() => remove.mutate(type.id)}
                    >
                      Eliminar
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      className="h-8 px-3 text-xs"
                      onClick={() => {
                        remove.reset()
                        setDeletingId(null)
                      }}
                    >
                      No
                    </Button>
                  </span>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-ink text-sm">{type.name}</span>
                  {canWrite && (
                    <span className="flex gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        className="h-8 px-2"
                        aria-label={`Renombrar ${type.name}`}
                        onClick={() => {
                          rename.reset()
                          setDeletingId(null)
                          setEditName(type.name)
                          setEditingId(type.id)
                        }}
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        className="h-8 px-2 text-red-700"
                        aria-label={`Eliminar ${type.name}`}
                        onClick={() => {
                          remove.reset()
                          setEditingId(null)
                          setDeletingId(type.id)
                        }}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </span>
                  )}
                </div>
              )}
              {editingId === type.id && rename.isError && (
                <p className="text-xs text-red-700">
                  {errorText(rename.error, 'No pudimos renombrar el tipo.')}
                </p>
              )}
              {deletingId === type.id && remove.isError && (
                <p className="text-xs text-red-700">
                  {errorText(remove.error, 'No pudimos eliminar el tipo.')}
                </p>
              )}
            </li>
          ))}
        </ul>

        <div className="flex justify-end">
          <Button type="button" onClick={onClose}>
            Cerrar
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
