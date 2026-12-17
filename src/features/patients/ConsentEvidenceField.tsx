import { useRef, useState } from 'react'
import { Paperclip, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'

const MAX_EVIDENCE_BYTES = 10 * 1024 * 1024
const EVIDENCE_TYPES = 'image/jpeg,image/png,image/webp,application/pdf'

/** Adjunto de evidencia (imagen o PDF de hasta 10 MB), común a los dos consentimientos. */
export function ConsentEvidenceField({
  file,
  onChange,
  savedName,
  onRemoveSaved,
  required = false,
  error,
}: {
  file: File | null
  onChange: (file: File | null) => void
  /** La evidencia es obligatoria: la etiqueta lleva * y se muestra `error` si falta. */
  required?: boolean
  error?: string | null
  /** Archivo ya guardado en el servidor; se muestra mientras no se elija otro. */
  savedName?: string | null
  onRemoveSaved?: () => void
}) {
  const fileInput = useRef<HTMLInputElement>(null)
  const [fileError, setFileError] = useState<string | null>(null)

  function pickFile(next: File | undefined) {
    if (!next) return
    setFileError(null)
    if (next.size > MAX_EVIDENCE_BYTES) {
      setFileError('El archivo supera los 10 MB.')
      return
    }
    onChange(next)
  }

  const shownName = file?.name ?? savedName ?? null

  return (
    <div className="grid gap-1.5">
      <span
        className={
          required
            ? "text-ink text-sm font-medium after:ml-0.5 after:text-red-600 after:content-['*']"
            : 'text-ink text-sm font-medium'
        }
      >
        {required ? 'Evidencia' : 'Evidencia (Opcional)'}
      </span>
      <input
        ref={fileInput}
        type="file"
        accept={EVIDENCE_TYPES}
        aria-label="Adjuntar evidencia"
        className="sr-only"
        onChange={(event) => {
          pickFile(event.target.files?.[0])
          event.target.value = ''
        }}
      />
      {shownName ? (
        <div className="border-border flex items-center justify-between gap-2 rounded-lg border bg-white px-3 py-2 text-sm">
          <span className="text-ink flex min-w-0 items-center gap-2">
            <Paperclip className="text-tealmax size-4 shrink-0" />
            <span className="truncate" title={shownName}>
              {shownName}
            </span>
          </span>
          <button
            type="button"
            aria-label="Quitar evidencia"
            title="Quitar"
            onClick={() => (file ? onChange(null) : onRemoveSaved?.())}
            className="text-muted shrink-0 rounded p-0.5 hover:text-red-600"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <Button
          type="button"
          className="w-full justify-start"
          onClick={() => fileInput.current?.click()}
        >
          <Paperclip className="size-4" />
          Adjuntar imagen o PDF
        </Button>
      )}
      {(fileError ?? error) && (
        <p role="alert" className="text-xs text-red-700">
          {fileError ?? error}
        </p>
      )}
    </div>
  )
}
