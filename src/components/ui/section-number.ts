import { createContext } from 'react'

/** Número que `ModalSection` muestra en su encabezado; solo lo recibe la sección raíz de cada bloque. */
export const SectionNumberContext = createContext<number | null>(null)
