import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { importLibrary, setOptions } from '@googlemaps/js-api-loader'
import {
  Building2,
  Hash,
  Info,
  Map as MapIcon,
  MapPin,
  Pencil,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { FormActions } from '@/components/ui/FormActions'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { cn } from '@/lib/cn'
import { useMe } from '@/lib/permissions'

export type AddressMapValue = {
  address: string
  city: string
  state: string
  sector: string
  latitude: string
  longitude: string
  /** Si viene, el formulario guarda la zona aparte y `address` no se recompone. */
  zone?: string
  /** Nombre de la dirección (por ejemplo «Casa» u «Oficina»); solo se devuelve junto con `zone`. */
  title?: string
}

/** Centro de República Dominicana, usado cuando aún no hay coordenadas. */
const DEFAULT_CENTER = { lat: 18.4861, lng: -69.9312 }

let optionsSet = false
let librariesPromise: Promise<{
  Map: typeof google.maps.Map
  Marker: typeof google.maps.Marker
  Geocoder: typeof google.maps.Geocoder
  Autocomplete: typeof google.maps.places.Autocomplete
}> | null = null

function loadGoogleMapsLibraries(apiKey: string) {
  if (!optionsSet) {
    setOptions({ key: apiKey })
    optionsSet = true
  }
  librariesPromise ??= Promise.all([
    importLibrary('maps'),
    importLibrary('marker'),
    importLibrary('geocoding'),
    importLibrary('places'),
  ]).then(([{ Map }, { Marker }, { Geocoder }, { Autocomplete }]) => ({
    Map,
    Marker,
    Geocoder,
    Autocomplete,
  }))
  return librariesPromise
}

function componentValue(
  components: google.maps.GeocoderAddressComponent[] | undefined,
  type: string,
) {
  return components?.find((item) => item.types.includes(type))?.long_name ?? ''
}

type Draft = Omit<AddressMapValue, 'zone'> & {
  formatted: string
  title: string
  zone: string
  street: string
  number: string
  building: string
  apartment: string
  references: string
}

function fillFromGeocoderResult(
  place: Pick<
    google.maps.GeocoderResult | google.maps.places.PlaceResult,
    'address_components' | 'formatted_address'
  >,
  current: Draft,
): Draft {
  const components = place.address_components
  const route = componentValue(components, 'route')
  return {
    ...current,
    formatted: place.formatted_address || current.formatted,
    street: route || current.street,
    number: route
      ? componentValue(components, 'street_number')
      : current.number,
    zone:
      componentValue(components, 'sublocality_level_1') ||
      componentValue(components, 'neighborhood') ||
      current.zone,
    city: componentValue(components, 'locality') || current.city,
    state:
      componentValue(components, 'administrative_area_level_1') ||
      current.state,
    sector:
      componentValue(components, 'administrative_area_level_2') ||
      current.sector,
  }
}

/** Los campos de la ubicación se guardan como una sola línea de dirección. */
function composeAddress(draft: Draft) {
  const street = [
    draft.street.trim(),
    draft.number.trim() && `#${draft.number.trim()}`,
  ]
    .filter(Boolean)
    .join(' ')
  return [
    draft.title.trim(),
    street,
    draft.building.trim(),
    draft.apartment.trim() && `Apto. ${draft.apartment.trim()}`,
    draft.zone.trim(),
    draft.references.trim() && `Ref.: ${draft.references.trim()}`,
  ]
    .filter(Boolean)
    .join(', ')
}

function PinField({
  label,
  icon,
  value,
  onChange,
  placeholder,
  required,
  readOnly,
  onClear,
  className,
}: {
  label: string
  icon: ReactNode
  value: string
  onChange?: (value: string) => void
  placeholder?: string
  required?: boolean
  readOnly?: boolean
  onClear?: () => void
  className?: string
}) {
  const id = useId()
  return (
    <div className={cn('grid content-start gap-0.5', className)}>
      <label
        htmlFor={id}
        className={cn(
          'text-ink text-[15px] font-medium',
          required && "after:ml-0.5 after:text-red-600 after:content-['*']",
        )}
      >
        {label}
      </label>
      <div className="relative">
        <span className="text-muted pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2">
          {icon}
        </span>
        <input
          id={id}
          type="text"
          value={value}
          readOnly={readOnly}
          placeholder={placeholder ?? label}
          onChange={(event) => onChange?.(event.target.value)}
          className={cn(
            'border-border text-ink placeholder:text-muted/70 focus:border-tealmax focus:ring-tealmax/15 h-[2.375rem] w-full rounded-lg border bg-white pr-8 pl-8 text-sm transition outline-none focus:ring-2',
            readOnly && 'bg-surface text-muted',
          )}
        />
        {onClear && value && (
          <button
            type="button"
            aria-label={`Borrar ${label.toLowerCase()}`}
            onClick={onClear}
            className="text-muted absolute top-1/2 right-2 -translate-y-1/2 hover:text-red-600"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
    </div>
  )
}

/**
 * Botón pequeño que abre un diálogo con mapa interactivo (buscar dirección o
 * arrastrar el marcador) y aplica dirección/ciudad/región/sector/lat/lng al
 * formulario que lo use. Un único componente comparten Paciente, Sucursal y
 * Centro Médico porque los seis campos de dirección son idénticos en los tres.
 */
export function AddressMapPicker({
  getValues,
  onApply,
  trigger = 'map',
}: {
  getValues: () => AddressMapValue
  onApply: (next: AddressMapValue) => void
  /** `edit` muestra un lápiz en lugar del botón «Ubicar en Mapa». */
  trigger?: 'map' | 'edit'
}) {
  const { data: me } = useMe()
  const apiKey =
    me?.organization.googleMapsApiKey ||
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY ||
    ''
  const [initialValue, setInitialValue] = useState<AddressMapValue | null>(null)
  return (
    <>
      {trigger === 'edit' ? (
        <Button
          type="button"
          variant="soft"
          className="size-7 shrink-0 px-0"
          aria-label="Editar dirección"
          title="Editar dirección"
          onClick={() => setInitialValue(getValues())}
        >
          <Pencil className="size-3.5" />
        </Button>
      ) : (
        <Button
          type="button"
          variant="soft"
          className="h-7 shrink-0 px-2 text-xs"
          onClick={() => setInitialValue(getValues())}
        >
          <MapPin className="size-3.5" />
          Ubicar en Mapa
        </Button>
      )}
      {initialValue && (
        <AddressMapDialog
          initialValue={initialValue}
          apiKey={apiKey}
          onClose={() => setInitialValue(null)}
          onApply={(next) => {
            onApply(next)
            setInitialValue(null)
          }}
        />
      )}
    </>
  )
}

function AddressMapDialog({
  initialValue,
  apiKey,
  onClose,
  onApply,
}: {
  initialValue: AddressMapValue
  apiKey: string
  onClose: () => void
  onApply: (next: AddressMapValue) => void
}) {
  const mapNodeRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const zoneMode = initialValue.zone !== undefined
  const [draft, setDraft] = useState<Draft>({
    ...initialValue,
    formatted: initialValue.address,
    title: initialValue.title ?? '',
    zone: initialValue.zone ?? '',
    street: zoneMode ? '' : initialValue.address,
    number: '',
    building: '',
    apartment: '',
    references: '',
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!apiKey) {
      setError(
        'No hay una clave de Google Maps configurada para esta compañía.',
      )
      setLoading(false)
      return
    }
    let cancelled = false
    loadGoogleMapsLibraries(apiKey)
      .then(({ Map, Marker, Geocoder, Autocomplete }) => {
        if (cancelled || !mapNodeRef.current) return
        const hasPosition = Boolean(
          initialValue.latitude && initialValue.longitude,
        )
        const center = hasPosition
          ? {
              lat: Number(initialValue.latitude),
              lng: Number(initialValue.longitude),
            }
          : DEFAULT_CENTER

        const map = new Map(mapNodeRef.current, {
          center,
          zoom: hasPosition ? 16 : 12,
          disableDefaultUI: true,
          zoomControl: true,
        })
        const marker = new Marker({
          map,
          position: center,
          draggable: true,
        })
        const geocoder = new Geocoder()

        marker.addListener('dragend', () => {
          const position = marker.getPosition()
          if (position) applyCoordinates(position.lat(), position.lng())
        })
        map.addListener('click', (event: google.maps.MapMouseEvent) => {
          if (!event.latLng) return
          marker.setPosition(event.latLng)
          applyCoordinates(event.latLng.lat(), event.latLng.lng())
        })

        if (inputRef.current) {
          const autocomplete = new Autocomplete(inputRef.current, {
            componentRestrictions: { country: 'do' },
            fields: ['formatted_address', 'address_components', 'geometry'],
          })
          autocomplete.addListener('place_changed', () => {
            const place = autocomplete.getPlace()
            const location = place.geometry?.location
            if (!location) return
            map.panTo(location)
            map.setZoom(16)
            marker.setPosition(location)
            setDraft((current) => ({
              ...fillFromGeocoderResult(place, current),
              latitude: location.lat().toFixed(6),
              longitude: location.lng().toFixed(6),
            }))
          })
        }
        setLoading(false)

        function applyCoordinates(lat: number, lng: number) {
          setDraft((current) => ({
            ...current,
            latitude: lat.toFixed(6),
            longitude: lng.toFixed(6),
          }))
          geocoder.geocode({ location: { lat, lng } }, (results, status) => {
            const top = results?.[0]
            if (status === 'OK' && top) {
              setDraft((current) => fillFromGeocoderResult(top, current))
            }
          })
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('No pudimos cargar Google Maps. Verifica la clave de API.')
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
    // Solo se ejecuta una vez al montar el diálogo; initialValue es la posición de arranque.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const set = (key: keyof Draft) => (value: string) =>
    setDraft((current) => ({ ...current, [key]: value }))
  const complete = [
    draft.state,
    draft.city,
    draft.sector,
    draft.street,
    draft.number,
  ].every((value) => value.trim())

  return (
    <Dialog
      title="Ubicar en Mapa"
      description="Busca una dirección o arrastra el marcador para ajustar el punto exacto."
      icon={<MapPin className="size-5" />}
      compactHeader
      size="xl"
      bodyClassName="pt-3"
      onClose={onClose}
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="grid content-start gap-3">
          <div className="relative">
            <MapIcon className="text-muted pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Buscar dirección…"
              defaultValue={initialValue.address}
              className="border-border text-ink placeholder:text-muted/70 focus:border-tealmax focus:ring-tealmax/15 h-10 w-full rounded-lg border bg-white pr-3 pl-9 text-sm transition outline-none focus:ring-2"
            />
          </div>
          <div
            ref={mapNodeRef}
            className="border-border bg-surface h-72 w-full overflow-hidden rounded-lg border lg:h-80"
          />
          {loading && <p className="text-muted text-xs">Cargando mapa…</p>}
          {error && <p className="text-sm text-red-700">{error}</p>}
          <div className="bg-modulos/60 border-border flex items-start gap-2 rounded-lg border px-3 py-2.5">
            <Info className="text-cuidado mt-0.5 size-4 shrink-0" />
            <p className="text-ink text-xs">
              Arrastra el marcador rojo para ajustar la ubicación exacta. Luego
              se actualizarán los campos de dirección automáticamente.
            </p>
          </div>
        </div>

        <div className="flex flex-col">
          <div className="mb-2 flex items-start gap-3">
            <div className="bg-modulos text-cuidado flex size-10 shrink-0 items-center justify-center rounded-xl">
              <MapPin className="size-5" />
            </div>
            <div>
              <h3 className="font-display text-petroleo text-sm font-bold">
                Información de la ubicación
              </h3>
              <p className="text-muted text-xs">
                Completa los datos de la dirección o selecciona una ubicación en
                el mapa.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-2">
            <PinField
              className="col-span-2"
              label="Título"
              icon={<MapIcon className="size-4" />}
              value={draft.title}
              onChange={set('title')}
            />
            <PinField
              label="Provincia"
              required
              icon={<MapIcon className="size-4" />}
              value={draft.state}
              onChange={set('state')}
            />
            <PinField
              label="Ciudad"
              required
              icon={<MapIcon className="size-4" />}
              value={draft.city}
              onChange={set('city')}
            />
            <PinField
              label="Sector"
              required
              icon={<MapIcon className="size-4" />}
              value={draft.sector}
              onChange={set('sector')}
            />
            <PinField
              label="Zona"
              icon={<MapIcon className="size-4" />}
              value={draft.zone}
              onChange={set('zone')}
            />
            <PinField
              label="Calle"
              required
              icon={<MapIcon className="size-4" />}
              value={draft.street}
              onChange={set('street')}
            />
            <PinField
              label="Número"
              required
              placeholder="Ej: 123, 123A, 123B, etc."
              icon={<MapIcon className="size-4" />}
              value={draft.number}
              onChange={set('number')}
            />
            <PinField
              label="Edificio"
              placeholder="Edificio, Casa, etc."
              icon={<Building2 className="size-4" />}
              value={draft.building}
              onChange={set('building')}
            />
            <PinField
              label="N° de Apartamento"
              placeholder="A-3, 201, B-5, etc."
              icon={<Hash className="size-4" />}
              value={draft.apartment}
              onChange={set('apartment')}
            />
            <PinField
              label="Latitud"
              readOnly
              icon={<MapPin className="size-4" />}
              value={draft.latitude}
              onClear={() => set('latitude')('')}
            />
            <PinField
              label="Longitud"
              readOnly
              icon={<MapPin className="size-4" />}
              value={draft.longitude}
              onClear={() => set('longitude')('')}
            />
            <div className="col-span-2">
              <TextAreaField
                label="Referencias para llegar"
                placeholder="Puedes agregar cualquier información adicional que nos pueda servir para llegar a la ubicación."
                value={draft.references}
                onChange={(event) => set('references')(event.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      <FormActions>
        <Button type="button" className="w-full sm:w-auto" onClick={onClose}>
          Cancelar
        </Button>
        <Button
          type="button"
          variant="primary"
          className="w-full sm:w-auto"
          disabled={loading || !complete}
          onClick={() =>
            onApply({
              address: zoneMode ? draft.formatted : composeAddress(draft),
              city: draft.city.trim(),
              state: draft.state.trim(),
              sector: draft.sector.trim(),
              latitude: draft.latitude,
              longitude: draft.longitude,
              ...(zoneMode && {
                zone: draft.zone.trim(),
                title: draft.title.trim(),
              }),
            })
          }
        >
          Usar Esta Ubicación
        </Button>
      </FormActions>
    </Dialog>
  )
}
