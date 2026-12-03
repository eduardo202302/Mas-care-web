/** Tiempo desde `fromIso` como « 1m 5d 1h 5m » (meses, días, horas, minutos), sin las unidades en cero. */
export function elapsedSince(fromIso: string, now: Date) {
  const start = new Date(fromIso)
  const monthsBetween = (months: number) => {
    const anchor = new Date(start)
    anchor.setMonth(anchor.getMonth() + months)
    return anchor
  }
  let months =
    (now.getFullYear() - start.getFullYear()) * 12 +
    now.getMonth() -
    start.getMonth()
  if (monthsBetween(months) > now) months -= 1
  months = Math.max(months, 0)
  const rest = Math.max(now.getTime() - monthsBetween(months).getTime(), 0)
  const parts = [
    [months, 'm'],
    [Math.floor(rest / 86_400_000), 'd'],
    [Math.floor((rest % 86_400_000) / 3_600_000), 'h'],
    [Math.floor((rest % 3_600_000) / 60_000), 'm'],
  ] as const
  const label = parts
    .filter(([value]) => value > 0)
    .map(([value, unit]) => `${value}${unit}`)
    .join(' ')
  return { label: label || '0m', overMonth: months >= 1 }
}

/** Fecha YYYY-MM-DD como « dic 2 » (mes y día). */
export function formatMonthDay(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Intl.DateTimeFormat('es', { month: 'short', day: 'numeric' })
    .format(new Date(year!, month! - 1, day))
    .replace('.', '')
}
