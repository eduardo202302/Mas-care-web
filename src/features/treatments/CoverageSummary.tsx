import { formatDateValue } from '@/lib/treatments'
import { calendarDaysBetween } from '@/lib/coverage-estimate'

const daysText = (days: number) =>
  `${days} ${Math.abs(days) === 1 ? 'día' : 'días'}`

function Line({
  label,
  date,
  today,
}: {
  label: string
  date: Date
  today: Date
}) {
  const days = calendarDaysBetween(today, date)
  return (
    <div className="flex flex-wrap items-baseline gap-x-2">
      <span className="text-muted text-xs">{label}</span>
      <span className="text-ink text-sm font-medium">
        {formatDateValue(date)}
      </span>
      <span className="text-sm font-semibold text-red-600 tabular-nums">
        {daysText(days)}
      </span>
    </div>
  )
}

/** Última dosis y fecha de aviso de reposición, cada una con los días que faltan (en rojo; negativos si ya pasó). */
export function CoverageSummary({
  lastDose,
  notice,
  className,
}: {
  lastDose: Date | null
  notice: Date | null
  className?: string
}) {
  if (!lastDose) return null
  const today = new Date()
  return (
    <div className={`grid content-start gap-1 ${className ?? ''}`}>
      <Line label="Última dosis" date={lastDose} today={today} />
      {notice && (
        <Line label="Aviso de reposición" date={notice} today={today} />
      )}
    </div>
  )
}
