import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, History, ShoppingCart, Store } from 'lucide-react'
import { InfoHint } from '@/components/ui/MoreBubble'
import { cn } from '@/lib/cn'

export type PurchaseType = 'current' | 'external' | 'previous'

const options: {
  value: PurchaseType
  label: string
  hint: string
  icon: ReactNode
}[] = [
  {
    value: 'current',
    label: 'Compra actual',
    hint: 'Compra en nuestra farmacia',
    icon: <ShoppingCart className="size-6 text-emerald-600" />,
  },
  {
    value: 'external',
    label: 'Compra externa',
    hint: 'Compra en otra farmacia',
    icon: <Store className="size-6 text-sky-600" />,
  },
  {
    value: 'previous',
    label: 'Compra anterior',
    hint: 'Ya había comprado en nuestra farmacia',
    icon: <History className="size-6 text-orange-500" />,
  },
]

export function PurchaseTypeSelect({
  value,
  onChange,
}: {
  value: PurchaseType | null
  onChange: (value: PurchaseType) => void
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState<{
    left: number
    top: number
    width: number
  } | null>(null)
  const selected = options.find((option) => option.value === value)

  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent) => {
      const target = event.target as Node
      if (
        !rootRef.current?.contains(target) &&
        !listRef.current?.contains(target)
      )
        setOpen(false)
    }
    const hide = () => setOpen(false)
    document.addEventListener('mousedown', close)
    window.addEventListener('resize', hide)
    window.addEventListener('scroll', hide, true)
    return () => {
      document.removeEventListener('mousedown', close)
      window.removeEventListener('resize', hide)
      window.removeEventListener('scroll', hide, true)
    }
  }, [open])

  function toggle() {
    const rect = buttonRef.current?.getBoundingClientRect()
    if (rect && !open)
      setBox({ left: rect.left, top: rect.bottom + 4, width: rect.width })
    setOpen((current) => !current)
  }

  return (
    <div ref={rootRef} className="relative grid gap-1.5">
      <div className="flex items-center gap-1.5">
        <span
          id="purchase-type-label"
          className="text-ink text-sm font-medium after:ml-0.5 after:text-red-600 after:content-['*']"
        >
          Tipo de compra
        </span>
        <InfoHint
          text={
            'Compra actual: Entrega en el momento en nuestra farmacia.\nCompra externa: Compra realizada en otra farmacia.\nCompra Anterior: Compra realizada en días anteriores con nosotros o en otra sucursal nuestra.'
          }
        />
      </div>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby="purchase-type-label"
        onClick={toggle}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setOpen(false)
        }}
        className="border-border focus:border-tealmax flex h-10 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 text-left text-sm outline-none"
      >
        <span
          className={cn(
            'flex min-w-0 items-center gap-2',
            selected ? 'text-ink' : 'text-muted',
          )}
        >
          {selected && <span className="shrink-0">{selected.icon}</span>}
          <span className="truncate">
            {selected?.label ?? 'Seleccione una opción'}
          </span>
        </span>
        <ChevronDown className="text-muted size-4 shrink-0" />
      </button>
      {open &&
        box &&
        createPortal(
          <div
            ref={listRef}
            style={{ left: box.left, top: box.top, width: box.width }}
            role="listbox"
            aria-labelledby="purchase-type-label"
            className="border-border fixed z-[1000] overflow-hidden rounded-lg border bg-white p-1 shadow-lg"
          >
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={option.value === value}
                onClick={() => {
                  onChange(option.value)
                  setOpen(false)
                }}
                className={cn(
                  'hover:bg-surface flex w-full items-center gap-3 rounded-md px-3 py-2 text-left',
                  option.value === value && 'bg-surface',
                )}
              >
                <span className="shrink-0">{option.icon}</span>
                <span className="grid">
                  <span className="text-ink text-sm font-semibold">
                    {option.label}
                  </span>
                  <span className="text-muted text-xs">{option.hint}</span>
                </span>
              </button>
            ))}
          </div>,
          document.body,
        )}
    </div>
  )
}
