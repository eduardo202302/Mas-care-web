import { useState } from 'react'
import { ChevronDown, Star, Trash2 } from 'lucide-react'
import { AddressMapPicker } from '@/components/AddressMapPicker'
import { Button } from '@/components/ui/Button'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { TextField } from '@/components/ui/TextField'
import { cn } from '@/lib/cn'
import { type PatientAddressValues } from '@/schemas/patient'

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
  // Al abrir el modal las ya guardadas parten cerradas (se ve primero la principal); las nuevas se abren.
  const [closed, setClosed] = useState<number[]>(() => items.map((_, i) => i))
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

  if (items.length === 0) return null

  return (
    <div className="grid gap-3">
      <p className="text-ink text-sm font-semibold">
        Otras direcciones ({items.length})
      </p>
      {items.map((item, index) => {
        const open = !closed.includes(index)
        const summary = summaryOf(item)
        return (
          <fieldset
            key={index}
            className="grid gap-2 rounded-lg border border-[#a9d6bd] bg-[#cfe9d9] p-3 sm:grid-cols-2"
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
                <span className="shrink-0 font-bold">
                  {item.title.trim() || `Dirección ${index + 2}`}
                </span>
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
                  trigger={item.latitude && item.longitude ? 'edit' : 'map'}
                  getValues={() => ({ ...item })}
                  onApply={(next) =>
                    update(index, {
                      ...(next.title !== undefined
                        ? { title: next.title }
                        : {}),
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
                  <TextField
                    label="Título"
                    placeholder="Casa, Oficina, etc."
                    maxLength={120}
                    value={item.title}
                    onChange={(event) =>
                      update(index, { title: event.target.value })
                    }
                  />
                </div>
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
