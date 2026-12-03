import {
  forwardRef,
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { InfoHint } from './MoreBubble'

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  /** Nota que se muestra en una nube al pasar el mouse por la «i» junto a la etiqueta. */
  hint?: string
  /** Texto a la derecha de la etiqueta, fuera del campo (p. ej. la edad junto a una fecha). */
  labelEnd?: ReactNode
  /** Unidad en verde, pegada a la etiqueta (p. ej. «Tabletas»). */
  unit?: string
}

export const TextField = forwardRef<HTMLInputElement, Props>(function TextField(
  { id, label, error, hint, labelEnd, unit, className, required, ...props },
  ref,
) {
  const generatedId = useId()
  const inputId = id ?? props.name ?? generatedId
  const innerRef = useRef<HTMLInputElement | null>(null)
  const [hasValue, setHasValue] = useState(false)
  const clearable = props.type === 'date' && !props.disabled && !props.readOnly

  const setRefs = useCallback(
    (node: HTMLInputElement | null) => {
      innerRef.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )

  // react-hook-form puede cambiar el valor sin eventos: se relee tras cada render.
  useLayoutEffect(() => {
    if (clearable) setHasValue(Boolean(innerRef.current?.value))
  })

  function clear() {
    const node = innerRef.current
    if (!node) return
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!.call(node, '')
    node.dispatchEvent(new Event('input', { bubbles: true }))
    setHasValue(false)
    node.focus()
  }

  const input = (
    <input
      id={inputId}
      ref={setRefs}
      required={required}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${inputId}-error` : undefined}
      className={cn(
        'border-border text-ink placeholder:text-muted/70 focus:border-tealmax focus:ring-tealmax/15 h-10 w-full rounded-lg border bg-white px-3 text-sm transition outline-none focus:ring-2 aria-[invalid=true]:border-red-400',
        className,
      )}
      {...props}
      onChange={(event) => {
        props.onChange?.(event)
        if (clearable) setHasValue(Boolean(event.target.value))
      }}
    />
  )
  return (
    <div className="grid content-start gap-1.5">
      <div className="flex items-center gap-1.5">
        <label
          htmlFor={inputId}
          className={cn(
            'text-ink text-sm font-medium',
            required && "after:ml-0.5 after:text-red-600 after:content-['*']",
          )}
        >
          {label}
        </label>
        {unit && (
          <span className="text-sm font-semibold text-emerald-700">{unit}</span>
        )}
        {hint && <InfoHint text={hint} />}
        {labelEnd && (
          <span className="text-muted ml-auto text-xs">{labelEnd}</span>
        )}
      </div>
      {clearable ? (
        <div className="relative">
          {input}
          {hasValue && (
            <button
              type="button"
              tabIndex={-1}
              aria-label={`Borrar ${label}`}
              title="Borrar fecha"
              onClick={clear}
              className="text-muted absolute top-1/2 right-9 -translate-y-1/2 rounded p-0.5 transition hover:text-red-600"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          )}
        </div>
      ) : (
        input
      )}
      {error && (
        <p id={`${inputId}-error`} className="text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  )
})
