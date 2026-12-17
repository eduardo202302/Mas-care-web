import {
  type KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/cn'
import { compareValues } from '@/lib/table-sort'
import { useDialogDirty } from './Dialog'

export type MultiSelectOption = { id: string; name: string }

function normalize(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

const PANEL_MAX_HEIGHT = 192
const PANEL_GAP = 4
const VIEWPORT_MARGIN = 8

type PanelPosition = {
  left: number
  width: number
  top?: number
  bottom?: number
  maxHeight: number
}

export function MultiSelect({
  label,
  placeholder,
  emptyText,
  options: unsortedOptions,
  value,
  onChange,
  className,
}: {
  label: string
  placeholder: string
  emptyText: string
  options: MultiSelectOption[]
  value: string[]
  onChange: (ids: string[]) => void
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [position, setPosition] = useState<PanelPosition | null>(null)
  const triggerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const panelRef = useRef<HTMLUListElement>(null)
  const listId = useId()
  const markDirty = useDialogDirty()

  const options = useMemo(
    () => [...unsortedOptions].sort((a, b) => compareValues(a.name, b.name)),
    [unsortedOptions],
  )
  const term = normalize(query.trim())
  const filtered = term
    ? options.filter((option) => normalize(option.name).includes(term))
    : options

  function closeList() {
    setOpen(false)
    setQuery('')
  }

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom - VIEWPORT_MARGIN
    const spaceAbove = rect.top - VIEWPORT_MARGIN
    const openUp = spaceBelow < PANEL_MAX_HEIGHT && spaceAbove > spaceBelow
    const available = (openUp ? spaceAbove : spaceBelow) - PANEL_GAP
    setPosition({
      left: rect.left,
      width: rect.width,
      maxHeight: Math.min(PANEL_MAX_HEIGHT, Math.max(available, 96)),
      ...(openUp
        ? { bottom: window.innerHeight - rect.top + PANEL_GAP }
        : { top: rect.bottom + PANEL_GAP }),
    })
  }, [])

  useLayoutEffect(() => {
    if (open) updatePosition()
  }, [open, updatePosition])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (
        !triggerRef.current?.contains(target) &&
        !panelRef.current?.contains(target)
      )
        closeList()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        closeList()
        inputRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown, true)
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown, true)
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [open, updatePosition])

  function toggle(id: string) {
    markDirty()
    onChange(
      value.includes(id) ? value.filter((item) => item !== id) : [...value, id],
    )
    setQuery('')
    setActive(0)
  }

  function onInputKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) {
        setOpen(true)
        return
      }
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive((current) =>
        Math.min(Math.max(current + step, 0), Math.max(filtered.length - 1, 0)),
      )
    } else if (event.key === 'Enter' && open) {
      event.preventDefault()
      const option = filtered[active]
      if (option) toggle(option.id)
    }
  }

  return (
    <div className={cn('min-w-0 flex-1', className)}>
      <div ref={triggerRef} className="relative">
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          autoComplete="off"
          spellCheck={false}
          aria-label={label}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          value={query}
          placeholder={
            value.length
              ? `${value.length} seleccionado${value.length === 1 ? '' : 's'}`
              : placeholder
          }
          onChange={(event) => {
            setQuery(event.target.value)
            setActive(0)
            if (!open) setOpen(true)
          }}
          onClick={() => setOpen(true)}
          onKeyDown={onInputKeyDown}
          className={cn(
            'border-border text-ink focus:border-tealmax focus:ring-tealmax/15 h-10 w-full truncate rounded-lg border bg-white pr-9 pl-3 text-sm transition outline-none focus:ring-2',
            value.length ? 'placeholder:text-ink' : 'placeholder:text-muted/70',
          )}
        />
        <ChevronDown
          aria-hidden="true"
          className={cn(
            'text-muted pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 transition-transform',
            open && 'rotate-180',
          )}
        />
      </div>
      {open &&
        position &&
        createPortal(
          <ul
            ref={panelRef}
            id={listId}
            role="listbox"
            aria-label={label}
            aria-multiselectable="true"
            style={{
              position: 'fixed',
              left: position.left,
              width: position.width,
              top: position.top,
              bottom: position.bottom,
              maxHeight: position.maxHeight,
            }}
            className="border-border app-scroll z-[60] overflow-y-auto rounded-lg border bg-white p-1 shadow-lg"
          >
            {options.length === 0 && (
              <li className="text-muted px-3 py-2 text-sm">{emptyText}</li>
            )}
            {options.length > 0 && filtered.length === 0 && (
              <li className="text-muted px-3 py-2 text-sm">
                No hay resultados para esa búsqueda.
              </li>
            )}
            {filtered.map((option, index) => {
              const selected = value.includes(option.id)
              return (
                <li
                  key={option.id}
                  role="option"
                  aria-selected={selected}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => toggle(option.id)}
                  className={cn(
                    'flex min-h-9 cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-sm outline-none',
                    index === active ? 'bg-modulos' : 'hover:bg-modulos',
                    selected ? 'text-petroleo font-semibold' : 'text-ink',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-4 shrink-0 items-center justify-center rounded border',
                      selected
                        ? 'border-tealmax bg-tealmax text-white'
                        : 'border-border bg-white',
                    )}
                  >
                    {selected && <Check className="size-3" />}
                  </span>
                  {option.name}
                </li>
              )
            })}
          </ul>,
          document.body,
        )}
    </div>
  )
}
