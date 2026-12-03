import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Tag } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { FormActions } from '@/components/ui/FormActions'
import { useActiveBranch } from '@/lib/active-branch'
import { api } from '@/lib/http'
import type {
  LabelPreviewValues,
  LabelTemplate,
  LabelTemplateList,
} from '@/lib/operations'
import { formatInches, labelDims } from './labelConfig'
import { toDesign } from './LabelPrintDialog'
import { LabelPrint } from './LabelSheet'
import { onLabelPrintRequest } from './label-print-request'

function TemplateChoice({
  templates,
  onChoose,
  onCancel,
}: {
  templates: LabelTemplate[]
  onChoose: (template: LabelTemplate) => void
  onCancel: () => void
}) {
  return (
    <Dialog
      title="¿Qué etiqueta imprimir?"
      icon={<Tag className="size-5" />}
      compactHeader
      onClose={onCancel}
      size="sm"
    >
      <div className="grid gap-2">
        {templates.map((template) => {
          const design = toDesign(template)
          const [w, h] = labelDims(
            design.widthIn,
            design.heightIn,
            design.orientation,
          )
          return (
            <button
              key={template.id}
              type="button"
              onClick={() => onChoose(template)}
              className="border-border hover:bg-surface flex flex-col items-start rounded-lg border bg-white px-3 py-2 text-left"
            >
              <span className="text-ink text-sm font-semibold">
                {template.name}
              </span>
              <span className="text-muted text-xs">
                {formatInches(w)} × {formatInches(h)} in
              </span>
            </button>
          )
        })}
      </div>
      <FormActions>
        <Button type="button" onClick={onCancel}>
          Cancelar
        </Button>
      </FormActions>
    </Dialog>
  )
}

function LabelPrintJob({
  treatmentId,
  onDone,
}: {
  treatmentId: string
  onDone: () => void
}) {
  const { branchId } = useActiveBranch()
  const [chosen, setChosen] = useState<LabelTemplate | null>(null)
  const templates = useQuery({
    queryKey: ['label-templates', 'active'],
    queryFn: () =>
      api<LabelTemplateList>('/api/v1/label-templates?active=true'),
  })
  const available = (templates.data?.data ?? []).filter(
    (template) =>
      template.isActive && (!template.branchId || template.branchId === branchId),
  )
  const template = chosen ?? (available.length === 1 ? available[0]! : null)

  const preview = useQuery({
    queryKey: ['label-templates', template?.id, 'preview', treatmentId],
    queryFn: () =>
      api<LabelPreviewValues>(
        `/api/v1/label-templates/${encodeURIComponent(template!.id)}/preview?treatment_id=${encodeURIComponent(treatmentId)}`,
      ),
    enabled: Boolean(template),
  })

  if (templates.isLoading) return null
  if (!available.length || templates.isError)
    return (
      <Dialog
        title="Imprimir Etiqueta"
        icon={<Tag className="size-5" />}
        compactHeader
        onClose={onDone}
        size="sm"
      >
        <p role="alert" className="text-sm text-amber-800">
          No hay ninguna etiqueta activa configurada. Configúrala en Ajustes →
          Plantillas de aviso → Etiquetas.
        </p>
        <FormActions>
          <Button type="button" onClick={onDone}>
            Cerrar
          </Button>
        </FormActions>
      </Dialog>
    )
  if (!template)
    return (
      <TemplateChoice
        templates={available}
        onChoose={setChosen}
        onCancel={onDone}
      />
    )
  if (preview.isError)
    return (
      <Dialog
        title="Imprimir Etiqueta"
        icon={<Tag className="size-5" />}
        compactHeader
        onClose={onDone}
        size="sm"
      >
        <p role="alert" className="text-sm text-red-700">
          No pudimos cargar los datos para la etiqueta. {preview.error.message}
        </p>
        <FormActions>
          <Button type="button" onClick={onDone}>
            Cerrar
          </Button>
        </FormActions>
      </Dialog>
    )
  if (!preview.data) return null
  return (
    <LabelPrint
      design={toDesign(template)}
      values={preview.data.values}
      onDone={onDone}
    />
  )
}

/** Imprime la etiqueta de un tratamiento recién creado; con varias plantillas pregunta cuál usar. */
export function LabelPrintHost() {
  const [queue, setQueue] = useState<string[]>([])
  useEffect(
    () =>
      onLabelPrintRequest((treatmentId) =>
        setQueue((current) => [...current, treatmentId]),
      ),
    [],
  )
  const current = queue[0]
  if (!current) return null
  return (
    <LabelPrintJob
      key={`${current}-${queue.length}`}
      treatmentId={current}
      onDone={() => setQueue((items) => items.slice(1))}
    />
  )
}
