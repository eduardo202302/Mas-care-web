import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { FieldPath } from 'react-hook-form'
import { Pill, Plus, Printer } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { FormFields, FormFooter } from '@/components/ui/FormMode'
import { useStatusDraftChanged } from '@/components/ui/StatusDraft'
import { authClient } from '@/lib/auth-client'
import { printTable } from '@/lib/print-table'
import { ModalSection } from '@/components/ui/ModalSection'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { TextField } from '@/components/ui/TextField'
import { ApiError } from '@/lib/http'
import {
  fetchAttachmentBlob,
  listMedicationAttachments,
} from '@/lib/medication-attachments'
import type { components } from '@/lib/api-types'
import type { MedicationOption } from '@/schemas/medication'
import {
  medicationSchema,
  type MedicationFormValues,
} from '@/schemas/medication'
import {
  MedicationAttachments,
  type StagedAttachment,
} from './MedicationAttachments'
import { MedicationPhotoViewer } from './MedicationPhotoViewer'
import {
  MedicationOptionsDialog,
  MedicationOptionTable,
} from './MedicationOptions'
import { medicationOptionRows } from '@/lib/treatments'

export function MedicationForm({
  readOnly = false,
  onEdit,
  medication,
  onSave,
  onCancel,
  submitting = false,
}: {
  medication?: components['schemas']['Medication']
  onSave: (
    values: MedicationFormValues,
    staged: StagedAttachment[],
  ) => Promise<void>
  onCancel: () => void
  submitting?: boolean
  /** Muestra el formulario bloqueado, como visor de la ficha. */
  readOnly?: boolean
  /** Desbloquea los campos desde el botón Editar del modo ver. */
  onEdit?: () => void
}) {
  const [staged, setStaged] = useState<StagedAttachment[]>([])
  const statusChanged = useStatusDraftChanged()
  const activeOrganization = authClient.useActiveOrganization()
  const organizations = authClient.useListOrganizations()
  const sessionUser = authClient.useSession().data?.user
  const attachments = useQuery({
    queryKey: ['medication-attachments', medication?.id],
    queryFn: () => listMedicationAttachments(medication!.id),
    enabled: Boolean(medication),
  })
  const primaryImageId =
    attachments.data?.find((item) => item.isPrimary)?.id ??
    medication?.primaryImageId
  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    watch,
    setError,
    formState: { errors, isDirty },
  } = useForm<MedicationFormValues>({
    resolver: zodResolver(medicationSchema),
    defaultValues: medication
      ? {
          brandName: medication.brandName ?? '',
          genericName: medication.genericName ?? '',
          activeIngredient: medication.activeIngredient ?? '',
          options: medicationOptionRows(medication),
        }
      : {
          brandName: '',
          genericName: '',
          activeIngredient: '',
          options: [],
        },
  })

  const options = watch('options')
  const [optionsDialogOpen, setOptionsDialogOpen] = useState(false)
  const changeOptions = (next: MedicationOption[]) =>
    setValue('options', next, { shouldDirty: true, shouldValidate: true })

  async function printMedication() {
    const values = getValues()
    let imageUrl: string | undefined
    try {
      const stagedImage = staged.find(
        (item) => item.isPrimary && item.file.type.startsWith('image/'),
      )
      const blob = stagedImage
        ? stagedImage.file
        : medication && primaryImageId
          ? await fetchAttachmentBlob(medication.id, primaryImageId)
          : undefined
      if (blob) {
        imageUrl = URL.createObjectURL(blob)
        const objectUrl = imageUrl
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000)
      }
    } catch {
      imageUrl = undefined
    }
    printTable({
      imageUrl,
      company:
        activeOrganization.data?.name ?? organizations.data?.[0]?.name ?? '',
      user: sessionUser?.name || sessionUser?.email,
      title: 'Medicamento',
      headers: [
        'Nombre Comercial',
        'Nombre Genérico',
        'Principio Activo',
        'Presentación',
        'Unidad de Dosis',
        'Unidades por Envase',
      ],
      rows: [
        [
          values.brandName ?? '',
          values.genericName ?? '',
          values.activeIngredient ?? '',
          values.options.map((option) => option.presentation).join(', '),
          values.options.map((option) => option.doseUnit).join(', '),
          values.options.map((option) => option.unitsPerPackage).join(', '),
        ],
      ],
    })
  }

  async function submit(values: MedicationFormValues) {
    try {
      await onSave(values, staged)
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.status === 400 &&
        error.fields &&
        typeof error.fields === 'object'
      ) {
        for (const [key, message] of Object.entries(error.fields)) {
          if (key in medicationSchema.shape && typeof message === 'string')
            setError(key as FieldPath<MedicationFormValues>, {
              type: 'server',
              message,
            })
        }
      } else {
        setError('root.server' as FieldPath<MedicationFormValues>, {
          type: 'server',
          message:
            error instanceof Error
              ? error.message
              : 'No pudimos guardar el medicamento.',
        })
      }
    }
  }

  return (
    <>
      <form noValidate onSubmit={handleSubmit(submit)} className="grid gap-5">
        <FormFields readOnly={readOnly}>
          <ModalSection
            collapsible
            defaultCollapsed={false}
            icon={<Pill className="size-4" />}
            title="Identificación"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField
                label="Nombre Comercial"
                required
                {...register('brandName')}
                error={errors.brandName?.message}
              />
              <TextField
                label="Nombre Genérico"
                {...register('genericName')}
                error={errors.genericName?.message}
              />
              <TextAreaField
                label="Principio Activo"
                {...register('activeIngredient')}
                error={errors.activeIngredient?.message}
              />
              {medication && primaryImageId && (
                <MedicationPhotoViewer
                  medicationId={medication.id}
                  attachmentId={primaryImageId}
                  fileName={
                    attachments.data?.find((item) => item.id === primaryImageId)
                      ?.originalName
                  }
                  title={medication.genericName || medication.brandName || ''}
                />
              )}
            </div>
          </ModalSection>

          <ModalSection
            collapsible
            defaultCollapsed={false}
            icon={<Pill className="size-4" />}
            title="Presentación y Dosis"
            action={
              <Button
                type="button"
                variant="ghost"
                className="h-8 px-2"
                aria-label="Agregar presentaciones y dosis"
                title="Crear o seleccionar presentaciones, unidades de dosis y unidades por envase"
                onClick={() => setOptionsDialogOpen(true)}
              >
                <Plus className="size-4" />
              </Button>
            }
          >
            <MedicationOptionTable
              options={options}
              readOnly={readOnly}
              error={errors.options?.message ?? errors.options?.root?.message}
              onRemove={(index) =>
                changeOptions(options.filter((_, i) => i !== index))
              }
            />
          </ModalSection>

          {errors.root?.server?.message && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
            >
              {errors.root.server.message}
            </p>
          )}
        </FormFields>
        <MedicationAttachments
          medicationId={medication?.id}
          readOnly={readOnly}
          staged={staged}
          onStagedChange={setStaged}
        />
        <FormFooter
          readOnly={readOnly}
          onEdit={onEdit}
          extra={
            <Button
              type="button"
              className="w-full bg-white hover:bg-[#c3e9cf] sm:w-auto"
              onClick={printMedication}
            >
              <Printer className="size-4" />
              Imprimir
            </Button>
          }
          onClose={onCancel}
          submitting={submitting}
          unchanged={Boolean(medication) && !isDirty && !statusChanged}
          submitLabel={medication ? 'Guardar Cambios' : 'Crear Medicamento'}
        />
      </form>
      {optionsDialogOpen && (
        <MedicationOptionsDialog
          options={options}
          medicationName={watch('brandName')}
          onSave={changeOptions}
          onClose={() => setOptionsDialogOpen(false)}
        />
      )}
    </>
  )
}
