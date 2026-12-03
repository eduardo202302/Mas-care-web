function pad(value: number) {
  return String(value).padStart(2, '0')
}

/** Valor local para <input type="datetime-local"> (YYYY-MM-DDTHH:mm). */
export function toLocalInput(iso: string | null | undefined): string {
  if (!iso) return ''
  const date = new Date(iso)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** Hoy a las 00:00 (hora local): mínimo permitido para el vencimiento. */
export function todayStartInput(): string {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T00:00`
}

/** Mismo control que el resto de la app: ancho completo y anillo de foco. */
export const taskControl =
  'border-border text-ink focus:border-tealmax focus:ring-tealmax/15 h-10 w-full rounded-lg border bg-white px-3 text-sm outline-none focus:ring-2'
