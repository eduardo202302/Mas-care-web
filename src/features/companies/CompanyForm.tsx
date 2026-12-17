import { Select } from '@/components/ui/Select'
import { useRef, useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { FieldPath } from 'react-hook-form'
import {
  Briefcase,
  Building2,
  ChevronDown,
  Clock,
  KeyRound,
  Landmark,
  Link as LinkIcon,
  MapPin,
  Plus,
  RefreshCw,
  Settings,
  Trash2,
  Upload,
} from 'lucide-react'
import { AddressMapPicker } from '@/components/AddressMapPicker'
import { Button } from '@/components/ui/Button'
import { FormActions } from '@/components/ui/FormActions'
import { InfoHint } from '@/components/ui/MoreBubble'
import { ModalSection } from '@/components/ui/ModalSection'
import { useStatusDraftChanged } from '@/components/ui/StatusDraft'
import { Tabs, type TabItem } from '@/components/ui/Tabs'
import { TextField } from '@/components/ui/TextField'
import { WeeklyScheduleEditor } from '@/components/WeeklyScheduleEditor'
import { emptySchedule } from '@/schemas/schedule'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { ApiError } from '@/lib/http'
import {
  ACCOUNT_NUMBER_MAX_LENGTH,
  HOLDER_ID_MAX_LENGTH,
  maskAccountNumberInput,
  maskHolderIdInput,
} from '@/lib/document'
import { PHONE_INPUT_MAX_LENGTH, maskPhoneInput } from '@/lib/phone'
import {
  companyFormSchema,
  companyIndustries,
  companyLinks,
  companyStatuses,
  companyTypes,
  emptyTransferAccount,
  emptyTransferDetails,
  generateCompanyPin,
  normalizeCompanyDomain,
  type CompanyFormValues,
} from '@/schemas/company'
import { LinkField } from './CopyLink'
import { TransferDetailsActions } from './TransferDetails'

type Props = {
  mode?: 'create' | 'edit'
  initialValues?: CompanyFormValues
  linkToken?: string
  onSave: (values: CompanyFormValues) => Promise<void>
  onCancel: () => void
  submitting?: boolean
}

type CompanyTab = 'datos' | 'horario' | 'configuracion'

const tabs: TabItem<CompanyTab>[] = [
  { value: 'datos', label: 'Datos', icon: <Building2 className="size-4" /> },
  { value: 'horario', label: 'Horario', icon: <Clock className="size-4" /> },
  {
    value: 'configuracion',
    label: 'Configuración',
    icon: <Settings className="size-4" />,
  },
]

const fieldClass =
  'border-border text-ink placeholder:text-muted/70 focus:border-tealmax focus:ring-tealmax/15 w-full rounded-lg border bg-white px-3 text-sm transition outline-none focus:ring-2 aria-[invalid=true]:border-red-400'

const statusLabels = {
  active: 'Activa',
  inactive: 'Inactiva',
} as const

const MAX_LOGO_FILE_BYTES = 5 * 1024 * 1024
const MAX_LOGO_DATA_URL_LENGTH = 400_000
const LOGO_SIZE = 256

async function imageFileToLogo(file: File) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, LOGO_SIZE / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) {
    bitmap.close()
    throw new Error('Canvas no disponible')
  }
  context.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()
  return canvas.toDataURL('image/webp', 0.9)
}

export function CompanyForm({
  mode = 'create',
  initialValues,
  linkToken,
  onSave,
  onCancel,
  submitting = false,
}: Props) {
  const {
    register,
    control,
    handleSubmit,
    setValue,
    getValues,
    setError,
    watch,
    formState: { errors, dirtyFields },
  } = useForm<CompanyFormValues>({
    resolver: zodResolver(companyFormSchema),
    defaultValues: initialValues ?? {
      name: '',
      email: '',
      logo: '',
      status: 'active',
      pin: generateCompanyPin(),
      domain: '',
      phone: '',
      ownerName: '',
      industry: '',
      type: '',
      city: '',
      state: '',
      address: '',
      sector: '',
      latitude: '',
      longitude: '',
      employeeCount: '',
      description: '',
      linkedinUrl: '',
      googleMapsApiKey: '',
      appliesCedula: true,
      requiresCourier: false,
      transferDetails: emptyTransferDetails,
      businessHours: emptySchedule(),
    },
  })
  const {
    fields: accountFields,
    append: appendAccount,
    remove: removeAccount,
  } = useFieldArray({ control, name: 'transferDetails' })
  const [activeTab, setActiveTab] = useState<CompanyTab>('datos')
  const businessHours = watch('businessHours')
  const appliesCedula = watch('appliesCedula')
  const requiresCourier = watch('requiresCourier')

  const logoInput = useRef<HTMLInputElement>(null)
  const [logoError, setLogoError] = useState<string | null>(null)
  const [processingLogo, setProcessingLogo] = useState(false)
  const domain = watch('domain')
  const logo = watch('logo')
  const links = companyLinks(domain, linkToken ?? '')
  const statusChanged = useStatusDraftChanged()
  const unchanged =
    mode === 'edit' &&
    !statusChanged &&
    !Object.values(dirtyFields).some(Boolean)

  async function handleLogoFile(file: File | undefined) {
    if (!file) return
    setLogoError(null)
    if (!file.type.startsWith('image/')) {
      setLogoError('Selecciona una imagen PNG, JPG o WebP.')
      return
    }
    if (file.size > MAX_LOGO_FILE_BYTES) {
      setLogoError('La imagen supera los 5 MB.')
      return
    }
    setProcessingLogo(true)
    try {
      const dataUrl = await imageFileToLogo(file)
      if (dataUrl.length > MAX_LOGO_DATA_URL_LENGTH) {
        setLogoError(
          'La imagen es demasiado grande. Prueba con una más pequeña.',
        )
        return
      }
      setValue('logo', dataUrl, { shouldDirty: true, shouldValidate: true })
    } catch {
      setLogoError('No pudimos procesar la imagen. Prueba con otro archivo.')
    } finally {
      setProcessingLogo(false)
    }
  }

  function handleRemoveLogo() {
    setLogoError(null)
    setValue('logo', '', { shouldDirty: true, shouldValidate: true })
  }

  async function submit(values: CompanyFormValues) {
    try {
      await onSave({
        ...values,
        email: values.email.trim().toLowerCase(),
        logo: values.logo.trim(),
        domain: normalizeCompanyDomain(values.domain) || values.domain,
      })
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.fields &&
        typeof error.fields === 'object'
      ) {
        for (const [key, message] of Object.entries(error.fields)) {
          if (key in companyFormSchema.shape && typeof message === 'string') {
            setError(key as FieldPath<CompanyFormValues>, {
              type: 'server',
              message,
            })
          }
        }
      } else {
        setError('root.server', {
          type: 'server',
          message:
            error instanceof Error
              ? error.message
              : 'No pudimos guardar la compañía.',
        })
      }
    }
  }

  return (
    <form
      noValidate
      className="grid gap-4"
      onSubmit={handleSubmit(submit, (invalid) => {
        if (invalid.businessHours && Object.keys(invalid).length === 1) {
          setActiveTab('horario')
        } else {
          setActiveTab('datos')
        }
      })}
    >
      <Tabs tabs={tabs} value={activeTab} onChange={setActiveTab} />
      {activeTab === 'datos' && (
        <>
          <ModalSection
            icon={<Building2 className="size-4" />}
            title="Información Básica"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <div className="border-border bg-surface grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl border">
                {logo ? (
                  <img
                    src={logo}
                    alt="Logo de la compañía"
                    className="size-full object-cover"
                  />
                ) : (
                  <Building2 className="text-muted size-6" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <input
                  ref={logoInput}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(event) => {
                    void handleLogoFile(event.target.files?.[0])
                    event.target.value = ''
                  }}
                />
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    onClick={() => logoInput.current?.click()}
                    disabled={processingLogo}
                  >
                    <Upload className="size-4" />
                    {processingLogo
                      ? 'Procesando…'
                      : logo
                        ? 'Cambiar Logo'
                        : 'Subir Logo'}
                  </Button>
                  {logo && (
                    <Button
                      type="button"
                      disabled={processingLogo}
                      onClick={handleRemoveLogo}
                    >
                      <Trash2 className="size-4" />
                      Quitar
                    </Button>
                  )}
                </div>
                <p className="text-muted mt-2 text-xs">
                  PNG, JPG o WebP. Máximo 5 MB.{' '}
                  {mode === 'edit'
                    ? 'El logo se guarda al pulsar Guardar Cambios.'
                    : 'El logo se guarda al pulsar Crear Compañía.'}
                </p>
                {(logoError || errors.logo?.message) && (
                  <p role="alert" className="mt-1 text-xs text-red-700">
                    {logoError ?? errors.logo?.message}
                  </p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextField
                label="Nombre"
                required
                placeholder="Farmacia Los Valles"
                {...register('name')}
                error={errors.name?.message}
              />
              <TextField
                label="Correo electrónico"
                type="email"
                required
                placeholder="contacto@farmacia.com"
                {...register('email')}
                error={errors.email?.message}
              />
              <TextField
                label="WhatsApp"
                type="tel"
                inputMode="tel"
                placeholder="(809) 555-1234"
                maxLength={PHONE_INPUT_MAX_LENGTH}
                {...register('phone', {
                  onChange: (e) => {
                    e.target.value = maskPhoneInput(e.target.value)
                  },
                })}
                error={errors.phone?.message}
              />
            </div>
            {mode !== 'edit' && (
              <div className="grid gap-1.5">
                <label
                  htmlFor="company-status"
                  className="text-ink text-sm font-medium after:ml-0.5 after:text-red-600 after:content-['*']"
                >
                  Estado
                </label>
                <div className="relative">
                  <Select
                    id="company-status"
                    {...register('status')}
                    aria-invalid={Boolean(errors.status)}
                    className={`${fieldClass} h-10 appearance-none pr-9`}
                  >
                    {companyStatuses.map((value) => (
                      <option key={value} value={value}>
                        {statusLabels[value]}
                      </option>
                    ))}
                  </Select>
                  <ChevronDown
                    className="text-muted pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
                    aria-hidden="true"
                  />
                </div>
              </div>
            )}
            <div className="grid gap-1.5">
              <label
                htmlFor="company-pin"
                className="text-ink text-sm font-medium after:ml-0.5 after:text-red-600 after:content-['*']"
              >
                PIN
              </label>
              <div className="flex gap-2">
                <input
                  id="company-pin"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={6}
                  {...register('pin')}
                  aria-invalid={Boolean(errors.pin)}
                  aria-describedby={
                    errors.pin ? 'company-pin-error' : 'company-pin-help'
                  }
                  className={`${fieldClass} h-10 min-w-0 flex-1 font-mono tracking-[0.3em]`}
                />
                <Button
                  type="button"
                  className="shrink-0 px-3"
                  onClick={() =>
                    setValue('pin', generateCompanyPin(), {
                      shouldValidate: true,
                    })
                  }
                >
                  <RefreshCw className="size-4" />
                  Generar
                </Button>
              </div>
              {errors.pin?.message ? (
                <p id="company-pin-error" className="text-xs text-red-700">
                  {errors.pin.message}
                </p>
              ) : (
                <p id="company-pin-help" className="text-muted text-xs">
                  Identificador interno de la compañía. También forma parte de
                  los enlaces.
                </p>
              )}
            </div>
          </ModalSection>

          <ModalSection
            icon={<Briefcase className="size-4" />}
            title="Perfil de la Empresa"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextField
                label="Propietario de la empresa"
                placeholder="Nombre completo del propietario"
                {...register('ownerName')}
                error={errors.ownerName?.message}
              />
              <div className="grid gap-1.5">
                <label
                  htmlFor="company-industry"
                  className="text-ink text-sm font-medium"
                >
                  Industria
                </label>
                <div className="relative">
                  <Select
                    id="company-industry"
                    {...register('industry')}
                    aria-invalid={Boolean(errors.industry)}
                    className={`${fieldClass} h-10 appearance-none pr-9`}
                  >
                    <option value="">Selecciona una opción</option>
                    {companyIndustries.map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </Select>
                  <ChevronDown
                    className="text-muted pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
                    aria-hidden="true"
                  />
                </div>
              </div>
              <div className="grid gap-1.5">
                <label
                  htmlFor="company-type"
                  className="text-ink text-sm font-medium"
                >
                  Tipo
                </label>
                <div className="relative">
                  <Select
                    id="company-type"
                    {...register('type')}
                    aria-invalid={Boolean(errors.type)}
                    className={`${fieldClass} h-10 appearance-none pr-9`}
                  >
                    <option value="">Selecciona una opción</option>
                    {companyTypes.map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </Select>
                  <ChevronDown
                    className="text-muted pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
                    aria-hidden="true"
                  />
                </div>
              </div>
              <TextField
                label="Número de empleados"
                type="number"
                min={0}
                {...register('employeeCount')}
                error={errors.employeeCount?.message}
              />
            </div>
            <TextField
              label="Descripción"
              {...register('description')}
              error={errors.description?.message}
            />
            <TextField
              label="Página de empresa en LinkedIn"
              placeholder="https://www.linkedin.com/company/..."
              {...register('linkedinUrl')}
              error={errors.linkedinUrl?.message}
            />
          </ModalSection>

          <ModalSection
            icon={<MapPin className="size-4" />}
            title="Ubicación"
            action={
              <AddressMapPicker
                getValues={() => ({
                  address: getValues('address') ?? '',
                  city: getValues('city') ?? '',
                  state: getValues('state') ?? '',
                  sector: getValues('sector') ?? '',
                  latitude: getValues('latitude') ?? '',
                  longitude: getValues('longitude') ?? '',
                })}
                onApply={(next) => {
                  setValue('address', next.address, { shouldDirty: true })
                  setValue('city', next.city, { shouldDirty: true })
                  setValue('state', next.state, { shouldDirty: true })
                  setValue('sector', next.sector, { shouldDirty: true })
                  setValue('latitude', next.latitude, { shouldDirty: true })
                  setValue('longitude', next.longitude, { shouldDirty: true })
                }}
              />
            }
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <TextAreaField
                  label="Dirección"
                  placeholder="G5CJ+2X Santo Domingo Este"
                  {...register('address')}
                  error={errors.address?.message}
                />
              </div>
              <TextField
                label="Región"
                {...register('state')}
                error={errors.state?.message}
              />
              <TextField
                label="Ciudad"
                {...register('city')}
                error={errors.city?.message}
              />
              <TextField
                label="Sector"
                {...register('sector')}
                error={errors.sector?.message}
              />
              <TextField
                label="Latitud"
                placeholder="14.6349"
                {...register('latitude')}
                error={errors.latitude?.message}
              />
              <TextField
                label="Longitud"
                placeholder="-90.5069"
                {...register('longitude')}
                error={errors.longitude?.message}
              />
            </div>
          </ModalSection>

          <ModalSection
            icon={<KeyRound className="size-4" />}
            title="Integraciones"
          >
            <TextField
              label="Google Maps API Key"
              placeholder="AIza…"
              {...register('googleMapsApiKey')}
              error={errors.googleMapsApiKey?.message}
            />
            <p className="text-muted text-xs">
              Se usa para el mapa de ubicación en Pacientes, Sucursales y
              Centros Médicos de esta compañía.
            </p>
          </ModalSection>

          <ModalSection icon={<LinkIcon className="size-4" />} title="Links">
            <div className="grid gap-1.5">
              <TextField
                label="Dominio"
                required
                placeholder="https://farmacia.com"
                {...register('domain')}
                error={errors.domain?.message}
              />
              <p className="text-muted text-xs">
                Los enlaces se generan automáticamente a partir de este dominio.
              </p>
            </div>
            <LinkField
              label="Link para registrarse"
              value={links.registrationLink}
            />
            <LinkField
              label="Link para iniciar sesión"
              value={links.loginLink}
            />
          </ModalSection>
        </>
      )}

      {activeTab === 'horario' && (
        <ModalSection
          icon={<Clock className="size-4" />}
          title="Horario de la Compañía (obligatorio)"
        >
          <WeeklyScheduleEditor
            value={businessHours}
            error={errors.businessHours?.message}
            onChange={(next) =>
              setValue('businessHours', next, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
          />
        </ModalSection>
      )}

      {activeTab === 'configuracion' && (
        <ModalSection
          icon={<Settings className="size-4" />}
          title="Configuración de Pacientes"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-1.5">
              <p
                id="applies-cedula-label"
                className="text-ink text-sm font-medium"
              >
                Aplica cédula
              </p>
              <InfoHint
                text={
                  'Activado: a los pacientes de 18 años o más se les pide la cédula o el pasaporte.\n' +
                  'Desactivado: la cédula no es obligatoria.'
                }
              />
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={appliesCedula}
              aria-labelledby="applies-cedula-label"
              onClick={() =>
                setValue('appliesCedula', !appliesCedula, {
                  shouldDirty: true,
                })
              }
              className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                appliesCedula ? 'bg-emerald-600' : 'bg-red-500'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform ${
                  appliesCedula ? 'translate-x-5' : ''
                }`}
              />
            </button>
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-1.5">
              <p
                id="requires-courier-label"
                className="text-ink text-sm font-medium"
              >
                Requiere asignar mensajero
              </p>
              <InfoHint
                text={
                  'Activado: el mensajero es obligatorio al crear o editar un paciente, salvo que retire el cliente.\n' +
                  'Desactivado: asignar mensajero es opcional.'
                }
              />
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={requiresCourier}
              aria-labelledby="requires-courier-label"
              onClick={() =>
                setValue('requiresCourier', !requiresCourier, {
                  shouldDirty: true,
                })
              }
              className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                requiresCourier ? 'bg-emerald-600' : 'bg-red-500'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform ${
                  requiresCourier ? 'translate-x-5' : ''
                }`}
              />
            </button>
          </div>
        </ModalSection>
      )}

      {activeTab === 'configuracion' && (
        <ModalSection
          icon={<Landmark className="size-4" />}
          title="Datos de Transferencia"
          defaultCollapsed={false}
          actionRight
          action={
            <Button
              type="button"
              variant="primary"
              className="h-7 px-3 text-xs"
              onClick={() => appendAccount({ ...emptyTransferAccount })}
            >
              <Plus className="size-3.5" />
              Agregar
            </Button>
          }
        >
          <div className="app-scroll grid max-h-[22rem] gap-3 overflow-y-auto pr-1">
            {accountFields.length === 0 && (
              <p className="text-muted text-sm">Sin bancos registrados.</p>
            )}
            {accountFields.map((field, index) => (
              <div
                key={field.id}
                className="border-border grid gap-3 rounded-lg border bg-white/60 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-ink text-sm font-semibold">
                    Cuenta {index + 1}
                  </span>
                  <button
                    type="button"
                    aria-label={`Quitar cuenta ${index + 1}`}
                    title="Quitar cuenta"
                    onClick={() => removeAccount(index)}
                    className="grid size-7 place-items-center rounded-md text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <TextField
                    label="Banco"
                    placeholder="Banco Popular"
                    {...register(`transferDetails.${index}.bank`)}
                    error={errors.transferDetails?.[index]?.bank?.message}
                  />
                  <TextField
                    label="Tipo de Cuenta"
                    placeholder="Ahorros, Corriente"
                    {...register(`transferDetails.${index}.accountType`)}
                    error={
                      errors.transferDetails?.[index]?.accountType?.message
                    }
                  />
                  <TextField
                    label="Número de Cuenta"
                    placeholder="0000 0000 0000"
                    inputMode="numeric"
                    maxLength={ACCOUNT_NUMBER_MAX_LENGTH}
                    {...register(`transferDetails.${index}.accountNumber`, {
                      onChange: (event) => {
                        event.target.value = maskAccountNumberInput(
                          event.target.value,
                        )
                      },
                    })}
                    error={
                      errors.transferDetails?.[index]?.accountNumber?.message
                    }
                  />
                  <TextField
                    label="Titular"
                    placeholder="Nombre del titular"
                    {...register(`transferDetails.${index}.holderName`)}
                    error={errors.transferDetails?.[index]?.holderName?.message}
                  />
                  <TextField
                    label="RNC o Cédula del Titular"
                    placeholder="000-00000-0 o 000-0000000-0"
                    inputMode="numeric"
                    maxLength={HOLDER_ID_MAX_LENGTH}
                    {...register(`transferDetails.${index}.holderId`, {
                      onChange: (event) => {
                        event.target.value = maskHolderIdInput(
                          event.target.value,
                        )
                      },
                    })}
                    error={errors.transferDetails?.[index]?.holderId?.message}
                  />
                </div>
              </div>
            ))}
          </div>
          <TransferDetailsActions
            details={watch('transferDetails')}
            companyName={watch('name')}
          />
        </ModalSection>
      )}

      {errors.root?.server?.message && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800"
        >
          {errors.root.server.message}
        </p>
      )}

      <FormActions>
        <Button type="button" className="w-full sm:w-auto" onClick={onCancel}>
          Cancelar
        </Button>
        <Button
          type="submit"
          variant="primary"
          className="w-full sm:w-auto"
          disabled={submitting || unchanged}
          title={
            unchanged && !submitting ? 'No hay cambios para guardar' : undefined
          }
        >
          {submitting
            ? mode === 'edit'
              ? 'Guardando…'
              : 'Creando…'
            : mode === 'edit'
              ? 'Guardar Cambios'
              : 'Crear Compañía'}
        </Button>
      </FormActions>
    </form>
  )
}
