/** Minúsculas y sin acentos: para comparar búsquedas sin que importen mayúsculas ni tildes. */
export function foldText(value: string | null | undefined): string {
  return (value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}
