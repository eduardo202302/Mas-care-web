import { useState } from 'react'
import { Pencil, Pill, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { Select } from '@/components/ui/Select'
import type { MedicationOption } from '@/schemas/medication'
import { DoseUnitsDialog } from './DoseUnitsDialog'
import { useDoseUnits } from './useDoseUnits'

const cellClass = 'px-3 py-2 text-left align-middle'

export function MedicationOptionTable({
  options,
  error,
  readOnly,
  editingIndex,
  onEdit,
  onRemove,
  scrollable,
}: {
  options: MedicationOption[]
  error?: string
  readOnly?: boolean
  scrollable?: boolean
  editingIndex?: number | null
  onEdit?: (index: number) => void
  onRemove: (index: number) => void
}) {
  return (
    <div className="grid gap-1.5">
      {options.length === 0 ? (
        <p className="text-muted text-sm">
          Aún no has agregado ninguna presentación. Usa el + para agregarlas.
        </p>
      ) : (
        <div
          className={`border-border rounded-lg border bg-white ${scrollable ? 'app-scroll max-h-[20rem] overflow-auto' : 'overflow-x-auto'}`}
        >
          <table className="w-full min-w-96 border-collapse text-sm">
            <thead className="bg-modulos text-petroleo sticky top-0 z-10 text-xs font-bold">
              <tr>
                <th scope="col" className={cellClass}>
                  Presentación
                </th>
                <th scope="col" className={cellClass}>
                  Unidades por Envase
                </th>
                <th scope="col" className={cellClass}>
                  Unidad de Dosis
                </th>
                <th scope="col" className={onEdit ? 'w-20 px-2' : 'w-10 px-2'}>
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {options.map((option, index) => (
                <tr
                  key={option.presentation}
                  className={
                    editingIndex === index ? 'bg-modulos/60' : undefined
                  }
                >
                  <td className={`${cellClass} text-ink font-medium`}>
                    {option.presentation}
                  </td>
                  <td className={cellClass}>{option.unitsPerPackage}</td>
                  <td className={cellClass}>{option.doseUnit}</td>
                  <td className="px-2 text-right whitespace-nowrap">
                    {!readOnly && onEdit && (
                      <button
                        type="button"
                        aria-label={`Editar ${option.presentation}`}
                        title="Editar"
                        onClick={() => onEdit(index)}
                        className="text-muted hover:bg-modulos hover:text-petroleo focus-visible:ring-tealmax inline-flex size-7 items-center justify-center rounded-md transition focus-visible:ring-2 focus-visible:outline-none"
                      >
                        <Pencil className="size-4" />
                      </button>
                    )}
                    {!readOnly && (
                      <button
                        type="button"
                        aria-label={`Quitar ${option.presentation}`}
                        title="Quitar"
                        onClick={() => onRemove(index)}
                        className="text-muted focus-visible:ring-tealmax inline-flex size-7 items-center justify-center rounded-md transition hover:bg-red-50 hover:text-red-700 focus-visible:ring-2 focus-visible:outline-none"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {error && <p className="text-xs text-red-700">{error}</p>}
    </div>
  )
}

const inputClass =
  'border-border text-ink focus:border-tealmax focus:ring-tealmax/15 h-10 w-full rounded-lg border bg-white px-3 text-sm outline-none focus:ring-2'

export function MedicationOptionsDialog({
  options: savedOptions,
  medicationName,
  onSave,
  onClose,
}: {
  options: MedicationOption[]
  medicationName?: string
  onSave: (options: MedicationOption[]) => void
  onClose: () => void
}) {
  const [options, setOptions] = useState(savedOptions)
  const [unitsDialogOpen, setUnitsDialogOpen] = useState(false)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [presentation, setPresentation] = useState('')
  const [doseUnit, setDoseUnit] = useState('')
  const [size, setSize] = useState('')
  const doseUnits = useDoseUnits()
  const unitOptions = doseUnits.data ?? []

  const taken = (name: string) =>
    options.some(
      (option, index) => index !== editingIndex && option.presentation === name,
    )
  const amount = Number(size)
  const canAdd =
    presentation.trim() !== '' &&
    doseUnit !== '' &&
    Number.isFinite(amount) &&
    amount > 0 &&
    !taken(presentation.trim())

  const hasPending =
    presentation.trim() !== '' || size !== '' || doseUnit !== ''
  const [showPending, setShowPending] = useState(false)

  function resetForm() {
    setShowPending(false)
    setEditingIndex(null)
    setPresentation('')
    setDoseUnit('')
    setSize('')
  }

  function submit() {
    if (!canAdd) return
    const option = {
      presentation: presentation.trim(),
      doseUnit,
      unitsPerPackage: amount,
    }
    setOptions(
      editingIndex === null
        ? [...options, option]
        : options.map((row, index) => (index === editingIndex ? option : row)),
    )
    resetForm()
  }

  function startEdit(index: number) {
    const option = options[index]
    if (!option) return
    setEditingIndex(index)
    setPresentation(option.presentation)
    setDoseUnit(option.doseUnit)
    setSize(String(option.unitsPerPackage))
  }

  function remove(index: number) {
    if (editingIndex === index) resetForm()
    else if (editingIndex !== null && index < editingIndex)
      setEditingIndex(editingIndex - 1)
    setOptions(options.filter((_, i) => i !== index))
  }

  return (
    <>
      <Dialog
        title="Presentación y Dosis"
        titleStyle={{ color: '#000', fontSize: '0.9rem' }}
        titleAside={medicationName?.trim() || undefined}
        titleAsideSeparator=""
        titleAsideClassName="text-emerald-800"
        description="Agrega las presentaciones del medicamento con sus unidades por envase y su unidad de dosis."
        icon={<Pill className="size-5" />}
        dense
        bodyClassName="min-h-[22.9rem] pt-3"
        onClose={onClose}
        footer={
          <div className="flex items-center justify-end gap-3 px-6 py-4">
            {showPending && hasPending && (
              <p role="alert" className="text-xs text-red-700">
                Hay una presentación pendiente por insertar. Pulsa «
                {editingIndex === null ? '+ Ins' : 'Actualizar'}» o límpiala
                antes de guardar.
              </p>
            )}
            <Button
              type="button"
              variant="primary"
              onClick={() => {
                if (hasPending) {
                  setShowPending(true)
                  return
                }
                onSave(options)
                onClose()
              }}
            >
              Guardar
            </Button>
          </div>
        }
      >
        <div className="grid gap-5">
          <section className="grid gap-3">
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_1.6fr]">
              <label className="text-ink grid content-start gap-1.5 text-sm font-medium">
                <span className="flex h-6 items-center">Presentación</span>
                <input
                  value={presentation}
                  maxLength={160}
                  placeholder="Caja con tabletas"
                  autoComplete="off"
                  onChange={(event) => setPresentation(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key !== 'Enter') return
                    event.preventDefault()
                    submit()
                  }}
                  className={inputClass}
                />
              </label>
              <div className="grid content-start gap-1.5">
                <label
                  htmlFor="option-units-per-package"
                  className="text-ink flex h-6 items-center text-sm font-medium whitespace-nowrap"
                >
                  Unidades por Envase
                </label>
                <input
                  id="option-units-per-package"
                  type="number"
                  min="0.01"
                  step="any"
                  value={size}
                  placeholder="30"
                  onChange={(event) => setSize(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key !== 'Enter') return
                    event.preventDefault()
                    submit()
                  }}
                  className={inputClass}
                />
              </div>
              <div className="grid content-start gap-1.5">
                <div className="flex h-6 items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5">
                    <label
                      htmlFor="option-dose-unit"
                      className="text-ink text-sm font-medium whitespace-nowrap"
                    >
                      Unidad de Dosis
                    </label>
                    <button
                      type="button"
                      aria-label="Administrar unidades de dosis"
                      title="Crear o administrar unidades de dosis"
                      onClick={() => setUnitsDialogOpen(true)}
                      className="text-petroleo hover:bg-modulos focus-visible:ring-tealmax flex size-6 items-center justify-center rounded-md transition focus-visible:ring-2 focus-visible:outline-none"
                    >
                      <Plus className="size-4" />
                    </button>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    {editingIndex !== null && (
                      <Button
                        type="button"
                        variant="secondary"
                        className="h-6 gap-1 rounded-md px-2 text-xs whitespace-nowrap"
                        onClick={resetForm}
                      >
                        Cancelar
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="primary"
                      className="h-6 gap-1 rounded-md px-2 text-xs whitespace-nowrap"
                      disabled={!canAdd}
                      onClick={submit}
                    >
                      {editingIndex === null ? '+ Ins' : 'Actualizar'}
                    </Button>
                  </div>
                </div>
                <Select
                  id="option-dose-unit"
                  value={doseUnit}
                  onChange={(event) => setDoseUnit(event.target.value)}
                  className={inputClass}
                >
                  <option value="">Selecciona</option>
                  {unitOptions.map((unit) => (
                    <option key={unit.id} value={unit.name}>
                      {unit.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            {taken(presentation.trim()) && (
              <p className="text-xs text-red-700">
                Esa presentación ya está en este medicamento.
              </p>
            )}
          </section>

          {options.length > 0 && (
            <MedicationOptionTable
              options={options}
              scrollable
              editingIndex={editingIndex}
              onEdit={startEdit}
              onRemove={remove}
            />
          )}
        </div>
      </Dialog>
      {unitsDialogOpen && (
        <DoseUnitsDialog
          units={unitOptions}
          onCreated={setDoseUnit}
          onRenamed={(from, to) => {
            if (doseUnit === from) setDoseUnit(to)
          }}
          onClose={() => setUnitsDialogOpen(false)}
        />
      )}
    </>
  )
}
