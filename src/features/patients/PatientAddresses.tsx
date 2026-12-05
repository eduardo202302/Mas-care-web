import { useState } from 'react'
import { ChevronDown, Plus, Star, Trash2 } from 'lucide-react'
import { AddressMapPicker } from '@/components/AddressMapPicker'
import { Button } from '@/components/ui/Button'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { TextField } from '@/components/ui/TextField'
import { cn } from '@/lib/cn'
import {
  emptyPatientAddress,
  type PatientAddressValues,
} from '@/schemas/patient'

/** Máximo de direcciones adicionales (la principal va aparte). */
export const MAX_EXTRA_ADDRESSES = 10

const summaryOf = (item: PatientAddressValues) =>
  [item.address, item.city, item.state, item.sector]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(' · ')

/**
 * Direcciones adicionales del paciente: se editan aquí y cualquiera puede pasar a
 * ser la principal. Cada una se abre y se cierra a mano; nunca se cierra sola.
 */
export function PatientAddresses({
  items,
  onChange,
  onMakePrimary,
}: {
  items: PatientAddressValues[]
  onChange: (next: PatientAddressValues[]) => void
  onMakePrimary: (index: number) => void
}) {
  // Índices cerrados por el usuario; todas parten abiertas.
  const [closed, setClosed] = useState<number[]>([])
  const update = (index: number, patch: Partial<PatientAddressValues>) =>
    onChange(
      items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    )
  const toggle = (index: number) =>
    setClosed((current) =>
      current.includes(index)
        ? current.filter((i) => i !== index)
        : [...current, index],
    )
  const remove = (index: number) => {
    onChange(items.filter((_, i) => i !== index))
    setClosed((current) =>
      current.filter((i) => i !== index).map((i) => (i > index ? i - 1 : i)),
    )
  }

  return (
    <div className="border-border mt-3 grid gap-3 border-t pt-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-ink text-sm font-semibold">
          Otras direcciones{items.length > 0 ? ` (${items.length})` : ''}
        </p>
        <Button
          type="button"
          variant="soft"
          className="h-7 px-2 text-xs"
          disabled={items.length >= MAX_EXTRA_ADDRESSES}
          onClick={() => onChange([...items, emptyPatientAddress()])}
        >
          <Plus className="size-3.5" />
          Agregar dirección
        </Button>
      </div>
      {items.length === 0 && (
        <p className="text-muted text-xs">
          Sin otras direcciones. La de arriba es la principal.
        </p>
      )}
      {items.map((item, index) => {
        const open = !closed.includes(index)
        const summary = summaryOf(item)
        return (
          <fieldset
            key={index}
            className="border-border grid gap-2 rounded-lg border p-3 sm:grid-cols-2"
          >
            <legend className="sr-only">Dirección {index + 2}</legend>
            <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
              <button
                type="button"
                aria-expanded={open}
                aria-label={`Dirección ${index + 2}`}
                onClick={() => toggle(index)}
                className="text-ink flex min-w-0 flex-1 items-center gap-2 text-left text-sm font-semibold"
              >
                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    'text-muted size-4 shrink-0 transition-transform',
                    !open && '-rotate-90',
                  )}
                />
                <span className="shrink-0">Dirección {index + 2}</span>
                {!open && (
                  <span className="text-muted truncate text-xs font-normal">
                    {summary || 'Sin datos'}
                  </span>
                )}
              </button>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Marcar como principal"
                  title="Marcar como principal"
                  onClick={() => onMakePrimary(index)}
                  className="group text-muted hover:text-tealmax grid size-7 place-items-center rounded-md"
                >
                  <Star className="text-cuidado group-hover:fill-cuidado size-4" />
                </button>
                <AddressMapPicker
                  getValues={() => ({ ...item })}
                  onApply={(next) =>
                    update(index, {
                      address: next.address,
                      city: next.city,
                      state: next.state,
                      sector: next.sector,
                      latitude: next.latitude,
                      longitude: next.longitude,
                      ...(next.zone !== undefined ? { zone: next.zone } : {}),
                    })
                  }
                />
                <Button
                  type="button"
                  variant="danger"
                  className="size-7 px-0"
                  aria-label={`Quitar dirección ${index + 2}`}
                  title="Quitar"
                  onClick={() => remove(index)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
            {open && (
              <>
                <div className="sm:col-span-2">
                  <TextAreaField
                    label="Dirección"
                    placeholder="G5CJ+2X Santo Domingo Este"
                    value={item.address}
                    onChange={(event) =>
                      update(index, { address: event.target.value })
                    }
                  />
                </div>
                <TextField
                  label="Provincia"
                  value={item.state}
                  onChange={(event) =>
                    update(index, { state: event.target.value })
                  }
                />
                <TextField
                  label="Ciudad"
                  value={item.city}
                  onChange={(event) =>
                    update(index, { city: event.target.value })
                  }
                />
                <TextField
                  label="Sector"
                  value={item.sector}
                  onChange={(event) =>
                    update(index, { sector: event.target.value })
                  }
                />
                <TextField
                  label="Zona"
                  value={item.zone}
                  onChange={(event) =>
                    update(index, { zone: event.target.value })
                  }
                />
              </>
            )}
          </fieldset>
        )
      })}
    </div>
  )
}
