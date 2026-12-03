import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { HeartPulse, Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Dialog, createDialogHeader } from '@/components/ui/Dialog'
import { FormActions } from '@/components/ui/FormActions'
import { ModalSection } from '@/components/ui/ModalSection'
import { MultiSelect } from '@/components/ui/MultiSelect'
import { HealthConditionForm } from '@/features/health-conditions/HealthConditionForm'
import type { HealthConditionFormValues } from '@/schemas/healthCondition'
import { ApiError, api } from '@/lib/http'
import { useCan } from '@/lib/permissions'
import {
  PrincipalBadge,
  RelationActions,
  RelationList,
  RelationRow,
} from './RelationParts'
import { useConditionPicker, type PickerCondition } from './relationQueries'
import type { components } from '@/lib/api-types'

type ConditionLink = components['schemas']['PatientConditionLink'] & {
  condition: { id: string; name: string }
}
type ConditionLinkList = { data: ConditionLink[] }

/** Contenido de una fila de condición (compartido por el panel real y el de alta). */
export function ConditionRowContent({
  name,
  isPrimary,
  diagnosedOn,
  notes,
}: {
  name: string
  isPrimary: boolean
  diagnosedOn?: string | null
  notes?: string | null
}) {
  return (
    <>
      <p className="text-ink text-sm font-semibold">
        {name}
        {isPrimary && <PrincipalBadge />}
      </p>
      {diagnosedOn && (
        <p className="text-muted mt-0.5 text-xs">
          Diagnosticada {diagnosedOn.slice(0, 10)}
        </p>
      )}
      {notes && (
        <p className="text-muted mt-1 text-xs whitespace-pre-wrap">{notes}</p>
      )}
    </>
  )
}

/** Alta de una condición de salud; avisa con la creada para seleccionarla. */
export function CreateConditionDialog({
  onCreated,
  onClose,
}: {
  onCreated: (condition: components['schemas']['HealthCondition']) => void
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const createCondition = useMutation({
    mutationFn: (values: HealthConditionFormValues) =>
      api<components['schemas']['HealthCondition']>(
        '/api/v1/health-conditions',
        {
          method: 'POST',
          body: JSON.stringify({
            name: values.name,
            description: values.description || null,
          }),
        },
      ),
    onSuccess: async (condition) => {
      await queryClient.invalidateQueries({ queryKey: ['health-conditions'] })
      onCreated(condition)
      onClose()
    },
  })
  return (
    <Dialog
      {...createDialogHeader()}
      title="Crear Condición de Salud"
      icon={<HeartPulse className="size-5" />}
      compactHeader
      bodyClassName="pt-3"
      onClose={onClose}
    >
      <HealthConditionForm
        onSave={(values) =>
          createCondition.mutateAsync(values).then(() => undefined)
        }
        onCancel={onClose}
        submitting={createCondition.isPending}
      />
    </Dialog>
  )
}

/**
 * Diálogo "Agregar Condición de Salud": permite marcar varias condiciones a la
 * vez. No conoce al paciente ni la API de vínculos: entrega la selección por
 * `onSubmit` (el panel real la envía al servidor; el de alta la guarda en
 * memoria). Se monta solo mientras está abierto.
 */
export function AddConditionDialog({
  excludeIds,
  hasLinks,
  submitting = false,
  error,
  onSubmit,
  onClose,
}: {
  /** Condiciones ya asociadas: no se ofrecen en la lista. */
  excludeIds: Set<string>
  hasLinks: boolean
  submitting?: boolean
  error?: string | null
  onSubmit: (conditions: PickerCondition[]) => void
  onClose: () => void
}) {
  const canWriteConditions = useCan('health-conditions:write')
  const [conditionFormOpen, setConditionFormOpen] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const conditionOptions = useConditionPicker()

  const availableConditions = (conditionOptions.data?.data ?? []).filter(
    (condition) => !excludeIds.has(condition.id),
  )
  const selectedConditions = selectedIds.flatMap((id) =>
    availableConditions.filter((condition) => condition.id === id),
  )

  return (
    <>
      <Dialog
        title="Agregar Condición de Salud"
        description="Registra condiciones de salud para este paciente."
        icon={<HeartPulse className="size-5" />}
        compactHeader
        bodyClassName="pt-3"
        onClose={onClose}
      >
        <form
          className="grid gap-5"
          onSubmit={(event) => {
            event.preventDefault()
            const chosen = availableConditions.filter((item) =>
              selectedIds.includes(item.id),
            )
            if (chosen.length) onSubmit(chosen)
          }}
        >
          <ModalSection
            icon={<HeartPulse className="size-4" />}
            title="Condición de Salud"
            action={
              canWriteConditions && (
                <Button
                  type="button"
                  variant="circle"
                  aria-label="Crear condición"
                  onClick={() => setConditionFormOpen(true)}
                >
                  <Plus className="size-4" />
                </Button>
              )
            }
          >
            <div className="grid gap-1.5">
              <span className="text-ink text-sm font-medium after:ml-0.5 after:text-red-600 after:content-['*']">
                Condiciones
              </span>
              <MultiSelect
                label="Condiciones disponibles"
                placeholder={
                  conditionOptions.isPending
                    ? 'Cargando condiciones…'
                    : 'Selecciona una o varias condiciones'
                }
                emptyText={
                  hasLinks
                    ? 'Todas las condiciones activas ya están asociadas a este paciente.'
                    : 'Todavía no hay condiciones activas. Créalas con el botón +.'
                }
                options={availableConditions}
                value={selectedIds}
                onChange={setSelectedIds}
              />
              {conditionOptions.isError && (
                <p role="alert" className="text-xs text-red-700">
                  No pudimos cargar la lista de condiciones.{' '}
                  {conditionOptions.error instanceof Error
                    ? conditionOptions.error.message
                    : ''}
                </p>
              )}
              {selectedConditions.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {selectedConditions.map((condition) => (
                    <li
                      key={condition.id}
                      className="border-tealmax/40 bg-tealmax/10 text-petroleo flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium"
                    >
                      {condition.name}
                      <button
                        type="button"
                        aria-label={`Quitar ${condition.name}`}
                        onClick={() =>
                          setSelectedIds((current) =>
                            current.filter((id) => id !== condition.id),
                          )
                        }
                        className="text-muted hover:text-red-600"
                      >
                        <X className="size-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </ModalSection>
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <FormActions>
            <Button type="button" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={submitting || selectedIds.length === 0}
            >
              {submitting
                ? 'Guardando…'
                : selectedIds.length > 1
                  ? `Agregar ${selectedIds.length} Condiciones`
                  : 'Agregar Condición'}
            </Button>
          </FormActions>
        </form>
      </Dialog>
      {conditionFormOpen && (
        <CreateConditionDialog
          onCreated={(condition) =>
            setSelectedIds((current) => [...current, condition.id])
          }
          onClose={() => setConditionFormOpen(false)}
        />
      )}
    </>
  )
}

/** Lista de condiciones de un paciente ya guardado. */
export function PatientConditionsPanel({
  patientId,
  addOpen,
  onCloseAdd,
  onChanged,
  inline = false,
}: {
  patientId: string
  /** Selector de condiciones existentes en la card; "Agregar" abre el alta de condición. */
  inline?: boolean
  /** El botón `+` del encabezado de la card controla este estado. */
  addOpen: boolean
  onCloseAdd: () => void
  /** Se llama tras agregar, quitar o cambiar la principal. */
  onChanged?: () => void
}) {
  const canWrite = useCan('patients:write')
  const queryClient = useQueryClient()

  const links = useQuery({
    queryKey: ['patients', patientId, 'conditions'],
    queryFn: () =>
      api<ConditionLinkList>(
        `/api/v1/patients/${encodeURIComponent(patientId)}/conditions`,
      ),
    enabled: Boolean(patientId),
  })

  function invalidate() {
    onChanged?.()
    return queryClient.invalidateQueries({
      queryKey: ['patients', patientId, 'conditions'],
    })
  }
  const add = useMutation({
    mutationFn: async (healthConditionIds: string[]) => {
      for (const [index, healthConditionId] of healthConditionIds.entries()) {
        await api<ConditionLink>(
          `/api/v1/patients/${encodeURIComponent(patientId)}/conditions`,
          {
            method: 'POST',
            body: JSON.stringify({
              healthConditionId,
              diagnosedOn: null,
              notes: null,
              isPrimary: !primaryLink && index === 0,
            }),
          },
        )
      }
    },
    onSuccess: async () => {
      await invalidate()
      onCloseAdd()
    },
    onError: invalidate,
  })
  const setPrimary = useMutation({
    mutationFn: (conditionId: string) =>
      api<ConditionLink>(
        `/api/v1/patients/${encodeURIComponent(patientId)}/conditions/${encodeURIComponent(conditionId)}`,
        { method: 'PATCH', body: JSON.stringify({ isPrimary: true }) },
      ),
    onSuccess: invalidate,
  })
  const remove = useMutation({
    mutationFn: (conditionId: string) =>
      api<ConditionLink>(
        `/api/v1/patients/${encodeURIComponent(patientId)}/conditions/${encodeURIComponent(conditionId)}`,
        { method: 'PATCH', body: JSON.stringify({ isActive: false }) },
      ),
    onSuccess: invalidate,
  })

  const items = links.data?.data ?? []
  const primaryLink = items.find((link) => link.isPrimary)
  return (
    <>
      {links.isLoading ? (
        <p className="text-muted text-sm">Cargando condiciones…</p>
      ) : links.isError ? (
        <p role="alert" className="text-sm text-red-700">
          No pudimos cargar las condiciones del paciente.{' '}
          {links.error instanceof Error ? links.error.message : ''}
        </p>
      ) : items.length ? (
        <RelationList scroll={inline}>
          {items.map((link) => (
            <RelationRow
              key={link.id}
              actions={
                canWrite && (
                  <RelationActions
                    onSetPrimary={
                      link.isPrimary
                        ? undefined
                        : () => setPrimary.mutate(link.healthConditionId)
                    }
                    onRemove={() => remove.mutate(link.healthConditionId)}
                  />
                )
              }
            >
              <ConditionRowContent
                name={link.condition.name}
                isPrimary={link.isPrimary}
                diagnosedOn={link.diagnosedOn}
                notes={link.notes}
              />
            </RelationRow>
          ))}
        </RelationList>
      ) : (
        <p className="text-muted text-sm">Sin condiciones registradas.</p>
      )}
      {addOpen && (
        // El diálogo cuelga del formulario del paciente: su submit no debe subir a él.
        <div onSubmit={(event) => event.stopPropagation()}>
          <AddConditionDialog
            excludeIds={new Set(items.map((link) => link.healthConditionId))}
            hasLinks={items.length > 0}
            submitting={add.isPending}
            error={
              add.isError
                ? add.error instanceof ApiError
                  ? add.error.message
                  : 'No pudimos registrar la condición.'
                : null
            }
            onSubmit={(conditions) =>
              add.mutate(conditions.map((condition) => condition.id))
            }
            onClose={onCloseAdd}
          />
        </div>
      )}
    </>
  )
}
