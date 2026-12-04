import * as React from 'react'
import { cn } from '@/lib/utils'

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  icon?: React.ReactNode
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, error, icon, id, ...props }, ref) => {
    // Hook incondicional (Reglas de Hooks): `id || useId()` corto-circuita
    // el hook cuando id existe y rompe el orden de hooks entre renders
    const generatedId = React.useId()
    const inputId = id ?? generatedId

    return (
      // min-w-0: como item de grid/flex el mínimo automático es el ancho
      // min-content del input, y un input de hora/fecha lo empuja fuera de su
      // columna. Con min-w-0 el campo se queda dentro de su celda.
      <div className="w-full min-w-0">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-semibold text-earthTone mb-1.5"
          >
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-earthTone/60">
              {icon}
            </div>
          )}
          <input
            type={type}
            id={inputId}
            className={cn(
              'flex h-11 w-full rounded-xl border border-line-strong bg-white px-4 py-2 text-sm text-foreground transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-earthTone/50 focus:border-sage-deep focus:outline-none focus:ring-2 focus:ring-sage/30 disabled:cursor-not-allowed disabled:opacity-50',
              icon && 'pl-10',
              error && 'border-[#C17E7E] focus:border-[#93402F] focus:ring-[#C17E7E]/25',
              className
            )}
            ref={ref}
            {...props}
          />
        </div>
        {error && (
          <p className="mt-1.5 text-sm text-[#93402F]">{error}</p>
        )}
      </div>
    )
  }
)
Input.displayName = 'Input'

export { Input }
