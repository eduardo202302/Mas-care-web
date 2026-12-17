import { useState } from 'react'
import { CalendarClock } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { FormActions } from '@/components/ui/FormActions'
import { todayDateOnly } from '@/lib/prescription'

const fieldClass =
  'border-border focus:border-tealmax h-10 w-full min-w-0 truncate rounded-lg border bg-white px-3 text-sm outline-none'

const MAX_MONTHS_AHEAD = 5

/** Hoy más 5 meses (si el día no existe en ese mes, el último día del mes). */
function latestSaleDate(today: string) {
  const [year = 0, month = 1, day = 1] = today.split('-').map(Number)
  const lastDay = new Date(year, month - 1 + MAX_MONTHS_AHEAD + 1, 0).getDate()
  const date = new Date(
    year,
    month - 1 + MAX_MONTHS_AHEAD,
    Math.min(day, lastDay),
  )
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

/** Pide la fecha de venta (cuándo debería entregarse) al crear una reposición; el campo siempre arranca vacío. */
export function SaleDateDialog({
  description,
  submitLabel,
  pending,
  error,
  onConfirm,
  onClose,
}: {
  description: string
  submitLabel: string
  pending: boolean
  error?: string
  onConfirm: (date: string) => void
  onClose: () => void
}) {
  const [date, setDate] = useState('')
  const [showError, setShowError] = useState(false)
  const minDate = todayDateOnly()
  const maxDate = latestSaleDate(minDate)
  const rangeError = !date
    ? ''
    : date < minDate
      ? 'La fecha no puede ser anterior a hoy.'
      : date > maxDate
        ? 'La fecha no puede pasar de 5 meses desde hoy.'
        : ''

  return (
    <Dialog
      title="Fecha de Venta"
      description={description}
      icon={<CalendarClock className="size-5" />}
      compactHeader
      dense
      size="sm"
      bodyClassName="pt-3"
      onClose={() => {
        if (!pending) onClose()
      }}
    >
      <form
        noValidate
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          if (pending) return
          if (!date || rangeError) {
            setShowError(true)
            return
          }
          onConfirm(date)
        }}
      >
        <label className="grid gap-1.5">
          <span className="text-ink text-sm font-medium after:ml-0.5 after:text-red-600 after:content-['*']">
            Fecha de venta
          </span>
          <input
            type="date"
            autoFocus
            min={minDate}
            max={maxDate}
            value={date}
            onChange={(event) => setDate(event.target.value)}
            aria-invalid={(showError && !date) || Boolean(rangeError)}
            className={fieldClass}
          />
          {showError && !date ? (
            <p className="text-xs text-red-700">Campo requerido.</p>
          ) : rangeError ? (
            <p className="text-xs text-red-700">{rangeError}</p>
          ) : (
            <p className="text-muted text-xs">
              Cuándo debería entregarse esta reposición.
            </p>
          )}
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <FormActions>
          <Button type="button" disabled={pending} onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={pending}
            className="hover:bg-emerald-700"
          >
            {pending ? 'Registrando…' : submitLabel}
          </Button>
        </FormActions>
      </form>
    </Dialog>
  )
}
