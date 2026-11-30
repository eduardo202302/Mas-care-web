import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useIsFetching } from '@tanstack/react-query'
import { PrintFrame, printDialog } from '@/components/ui/Dialog'

/**
 * Vista imprimible de la ficha del tratamiento: se monta fuera de pantalla con
 * el mismo contenido de la página, espera a que terminen de cargar sus datos,
 * abre el diálogo de impresión y avisa con `onDone`.
 */
export function TreatmentPrintView({
  title,
  subtitle,
  children,
  onDone,
}: {
  title: string
  subtitle?: string
  children: ReactNode
  onDone: () => void
}) {
  const fetching = useIsFetching()
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  })
  useEffect(() => {
    if (fetching > 0) return
    const timer = window.setTimeout(() => {
      window.addEventListener('afterprint', () => done.current(), {
        once: true,
      })
      printDialog()
    }, 500)
    return () => window.clearTimeout(timer)
  }, [fetching])

  return createPortal(
    <div data-print-dialog="" className="hidden print:block">
      <PrintFrame title={title} subtitle={subtitle}>
        {children}
      </PrintFrame>
    </div>,
    document.body,
  )
}
