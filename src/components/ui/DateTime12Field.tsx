import { X } from 'lucide-react'
import { Select } from '@/components/ui/Select'
import { cn } from '@/lib/cn'
import { partsToTime, timeToParts } from '@/lib/treatments'

const MINUTES = Array.from({ length: 12 }, (_, index) => index * 5)

const control =
  'border-border text-ink focus:border-tealmax focus:ring-tealmax/15 h-10 shrink-0 appearance-none rounded-lg border bg-white text-sm transition outline-none focus:ring-2'

/** Fecha y hora en 12 h (AM/PM). El valor es `YYYY-MM-DDTHH:mm`, igual que `datetime-local`. */
export function DateTime12Field({
  value,
  min,
  max,
  label,
  required,
  disabled = false,
  onChange,
}: {
  value: string
  /** Fecha mínima en `YYYY-MM-DDTHH:mm`; solo se usa su parte de fecha. */
  min?: string
  /** Fecha máxima en `YYYY-MM-DDTHH:mm`; solo se usa su parte de fecha. */
  max?: string
  label: string
  required?: boolean
  disabled?: boolean
  onChange: (value: string) => void
}) {
  const [date = '', clock = ''] = value.split('T')
  const parts = clock ? timeToParts(clock) : null
  const minutes =
    parts && !MINUTES.includes(parts.minute)
      ? [...MINUTES, parts.minute].sort((a, b) => a - b)
      : MINUTES
  const setTime = (nextDate: string, time: string) =>
    onChange(nextDate && time ? `${nextDate}T${time}` : nextDate)
  const today = () => (min ?? '').split('T')[0] || date

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
      <div className="relative min-w-36 flex-1">
        <input
          type="date"
          aria-label={`${label} (fecha)`}
          required={required}
          disabled={disabled}
          min={min?.split('T')[0]}
          max={max?.split('T')[0]}
          value={date}
          onChange={(event) => setTime(event.target.value, clock)}
          className={cn(
            control,
            'w-full px-3 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500',
          )}
        />
        {date && !disabled && (
          <button
            type="button"
            tabIndex={-1}
            aria-label={`Borrar ${label}`}
            title="Borrar fecha"
            onClick={() => onChange('')}
            className="text-muted absolute top-1/2 right-9 -translate-y-1/2 rounded p-0.5 transition hover:text-red-600"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        )}
      </div>
      <div className="flex items-center gap-1">
        <Select
          aria-label={`${label} (hora)`}
          showAll
          required={required}
          disabled={disabled}
          value={parts ? String(parts.hour12) : ''}
          onChange={(event) => {
            const hour = event.target.value
            setTime(
              date || today(),
              hour
                ? partsToTime({
                    hour12: Number(hour),
                    minute: parts?.minute ?? 0,
                    period: parts?.period ?? 'AM',
                  })
                : '',
            )
          }}
          className={cn(control, 'w-[3.75rem] pr-6 pl-2')}
        >
          <option value="">--</option>
          {Array.from({ length: 12 }, (_, index) => index + 1).map((hour) => (
            <option key={hour} value={hour}>
              {hour}
            </option>
          ))}
        </Select>
        <span className="text-muted">:</span>
        <Select
          aria-label={`${label} (minutos)`}
          showAll
          disabled={disabled || !parts}
          value={parts ? String(parts.minute) : ''}
          onChange={(event) =>
            parts &&
            setTime(
              date,
              partsToTime({ ...parts, minute: Number(event.target.value) }),
            )
          }
          className={cn(control, 'w-[3.75rem] pr-6 pl-2')}
        >
          {!parts && <option value="">--</option>}
          {minutes.map((minute) => (
            <option key={minute} value={minute}>
              {String(minute).padStart(2, '0')}
            </option>
          ))}
        </Select>
        <Select
          aria-label={`${label} (AM o PM)`}
          showAll
          disabled={disabled || !parts}
          value={parts?.period ?? ''}
          onChange={(event) =>
            parts &&
            setTime(
              date,
              partsToTime({
                ...parts,
                period: event.target.value as 'AM' | 'PM',
              }),
            )
          }
          className={cn(control, 'w-[4.25rem] pr-6 pl-2')}
        >
          {!parts && <option value="">--</option>}
          <option value="AM">AM</option>
          <option value="PM">PM</option>
        </Select>
      </div>
    </div>
  )
}
