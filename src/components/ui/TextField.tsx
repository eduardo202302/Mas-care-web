import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react'
import { cn } from '@/lib/cn'
import { InfoHint } from './MoreBubble'

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  /** Nota que se muestra en una nube al pasar el mouse por la «i» junto a la etiqueta. */
  hint?: string
  /** Texto a la derecha de la etiqueta, fuera del campo (p. ej. la edad junto a una fecha). */
  labelEnd?: ReactNode
}

export const TextField = forwardRef<HTMLInputElement, Props>(function TextField(
  { id, label, error, hint, labelEnd, className, required, ...props },
  ref,
) {
  const generatedId = useId()
  const inputId = id ?? props.name ?? generatedId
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
        {hint && <InfoHint text={hint} />}
        {labelEnd && (
          <span className="text-muted ml-auto text-xs">{labelEnd}</span>
        )}
      </div>
      <input
        id={inputId}
        ref={ref}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputId}-error` : undefined}
        className={cn(
          'border-border text-ink placeholder:text-muted/70 focus:border-tealmax focus:ring-tealmax/15 h-10 w-full rounded-lg border bg-white px-3 text-sm transition outline-none focus:ring-2 aria-[invalid=true]:border-red-400',
          className,
        )}
        {...props}
      />
      {error && (
        <p id={`${inputId}-error`} className="text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  )
})
