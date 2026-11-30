import { useState, type CSSProperties } from 'react'
import { Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { cn } from '@/lib/cn'
import { partsToTime, timeToParts } from '@/lib/treatments'
import {
  weekDays,
  type DaySchedule,
  type WeekDayKey,
  type WeeklySchedule,
} from '@/schemas/schedule'

const control =
  'border-border text-ink focus:border-tealmax focus:ring-tealmax/15 min-w-0 appearance-none rounded-lg border bg-white px-1 text-center text-sm outline-none focus:ring-2'

const weekdayKeys: WeekDayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri']
const allKeys: WeekDayKey[] = weekDays.map(({ key }) => key)
const MINUTES = Array.from({ length: 12 }, (_, index) => index * 5)

type Period = 'AM' | 'PM'

/** Hora en 12 h (hora, minutos, AM/PM). Guarda "HH:mm" y "" cuando no hay hora. */
function TimeOfDay({
  label,
  value,
  invalid = false,
  defaultPeriod,
  heightClass,
  compact = false,
  onChange,
}: {
  label: string
  value: string
  invalid?: boolean
  defaultPeriod: Period
  heightClass: string
  compact?: boolean
  onChange: (value: string) => void
}) {
  const parts = value ? timeToParts(value) : null
  const minutes =
    parts && !MINUTES.includes(parts.minute)
      ? [...MINUTES, parts.minute].sort((a, b) => a - b)
      : MINUTES
  const field = cn(control, heightClass, invalid && 'border-red-400')

  return (
    <div className="flex min-w-0 items-center gap-1">
      <Select
        aria-label={`${label} (hora)`}
        showAll
        hideArrow
        value={parts ? String(parts.hour12) : ''}
        onChange={(event) => {
          const hour = event.target.value
          if (!hour) return onChange('')
          onChange(
            partsToTime({
              hour12: Number(hour),
              minute: parts?.minute ?? 0,
              period: parts?.period ?? defaultPeriod,
            }),
          )
        }}
        className={cn(field, compact ? 'w-[3.25rem]' : 'w-[3.75rem]')}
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
        hideArrow
        disabled={!parts}
        value={parts ? String(parts.minute) : ''}
        onChange={(event) =>
          parts &&
          onChange(
            partsToTime({ ...parts, minute: Number(event.target.value) }),
          )
        }
        className={cn(field, compact ? 'w-[3.25rem]' : 'w-[3.75rem]')}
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
        hideArrow
        disabled={!parts}
        value={parts?.period ?? ''}
        onChange={(event) =>
          parts &&
          onChange(
            partsToTime({ ...parts, period: event.target.value as Period }),
          )
        }
        className={cn(field, compact ? 'w-[3.5rem]' : 'w-[4.25rem]')}
      >
        {!parts && <option value="">--</option>}
        <option value="AM">AM</option>
        <option value="PM">PM</option>
      </Select>
    </div>
  )
}

function TimeCell({
  label,
  value,
  invalid,
  defaultPeriod,
  onChange,
  onClear,
}: {
  label: string
  value: string
  invalid: boolean
  defaultPeriod: Period
  onChange: (value: string) => void
  onClear: () => void
}) {
  return (
    <div className="flex items-center justify-center gap-1.5">
      <TimeOfDay
        label={label}
        value={value}
        invalid={invalid}
        defaultPeriod={defaultPeriod}
        heightClass="h-[calc(var(--sched-row)-0.5rem)]"
        onChange={onChange}
      />
      <button
        type="button"
        aria-label={`Quitar ${label.toLowerCase()}`}
        onClick={onClear}
        className={cn(
          'text-muted hover:text-ink grid size-6 shrink-0 place-items-center rounded',
          !value && 'invisible',
        )}
      >
        <X className="size-3.5" />
      </button>
    </div>
  )
}

export function WeeklyScheduleEditor({
  value,
  onChange,
  error,
}: {
  value: WeeklySchedule
  onChange: (next: WeeklySchedule) => void
  error?: string
}) {
  const [rangeFrom, setRangeFrom] = useState('')
  const [rangeTo, setRangeTo] = useState('')
  const rangeReady = Boolean(rangeFrom && rangeTo && rangeFrom < rangeTo)

  const setDay = (key: WeekDayKey, patch: Partial<DaySchedule>) =>
    onChange({ ...value, [key]: { ...value[key], ...patch } })

  const applyRange = (keys: readonly WeekDayKey[]) => {
    if (!rangeReady) return
    const next = { ...value }
    for (const key of keys) {
      next[key] = { open: true, from: rangeFrom, to: rangeTo }
    }
    onChange(next)
  }

  const clearAll = () => {
    const next = { ...value }
    for (const key of allKeys) next[key] = { ...next[key], open: false }
    onChange(next)
  }

  return (
    <div
      className="grid gap-2"
      style={
        {
          '--sched-row': 'clamp(2.25rem, calc((100dvh - 30rem) / 7), 3.25rem)',
        } as CSSProperties
      }
    >
      <div className="border-border bg-surface grid gap-1 rounded-lg border px-2 py-1.5">
        <div className="flex flex-nowrap items-center gap-1">
          <span className="text-ink shrink-0 pr-1 text-xs font-semibold">
            Jornada
          </span>
          <TimeOfDay
            label="Jornada: entrada"
            value={rangeFrom}
            defaultPeriod="AM"
            heightClass="h-9"
            compact
            onChange={setRangeFrom}
          />
          <TimeOfDay
            label="Jornada: salida"
            value={rangeTo}
            defaultPeriod="PM"
            heightClass="h-9"
            compact
            onChange={setRangeTo}
          />
          <Button
            type="button"
            className="h-9 shrink-0 px-2 text-sm"
            disabled={!rangeReady}
            onClick={() => applyRange(allKeys)}
          >
            Todos
          </Button>
          <Button
            type="button"
            className="h-9 shrink-0 px-2 text-sm"
            disabled={!rangeReady}
            onClick={() => applyRange(weekdayKeys)}
          >
            Laborables
          </Button>
          <Button
            type="button"
            variant="danger"
            className="size-9 shrink-0 px-0"
            aria-label="Limpiar horario"
            title="Limpiar horario"
            onClick={clearAll}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
        {rangeFrom && rangeTo && !rangeReady && (
          <p className="text-xs text-red-700">
            La salida debe ser posterior a la entrada.
          </p>
        )}
      </div>

      <div className="border-border overflow-hidden rounded-xl border">
        <table className="w-full table-fixed text-sm">
          <thead>
            <tr className="bg-surface text-ink border-border border-b text-center font-semibold">
              <th
                className="w-1/5 px-2 py-1.5 text-sm"
                title="Los días sin entrada y salida se consideran cerrados"
              >
                Días
              </th>
              <th className="px-2 py-1.5 text-sm">Entrada</th>
              <th className="px-2 py-1.5 text-sm">Salida</th>
            </tr>
          </thead>
          <tbody>
            {weekDays.map(({ key, label }, index) => {
              const day = value[key]
              const invalid = day.open && day.from >= day.to
              return (
                <tr
                  key={key}
                  className={cn(index % 2 === 1 && 'bg-surface/70')}
                  style={{ height: 'var(--sched-row)' }}
                >
                  <th
                    scope="row"
                    className="text-ink px-2 py-0.5 text-center text-sm font-medium"
                  >
                    {label}
                  </th>
                  <td className="px-2 py-0.5">
                    <TimeCell
                      defaultPeriod="AM"
                      label={`${label}: entrada`}
                      value={day.open ? day.from : ''}
                      invalid={invalid}
                      onChange={(from) =>
                        from
                          ? setDay(key, { open: true, from })
                          : setDay(key, { open: false })
                      }
                      onClear={() => setDay(key, { open: false })}
                    />
                  </td>
                  <td className="px-2 py-0.5">
                    <TimeCell
                      defaultPeriod="PM"
                      label={`${label}: salida`}
                      value={day.open ? day.to : ''}
                      invalid={invalid}
                      onChange={(to) =>
                        to
                          ? setDay(key, { open: true, to })
                          : setDay(key, { open: false })
                      }
                      onClear={() => setDay(key, { open: false })}
                    />
                    {invalid && (
                      <p className="mt-1 text-center text-xs text-red-700">
                        La salida debe ser posterior a la entrada.
                      </p>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {error && (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
