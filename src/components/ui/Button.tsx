import { Loader2 } from 'lucide-react'
import type { ComponentProps } from 'react'

const VARIANT_CLASSES = {
  primary: 'bg-brand text-white hover:bg-brand-hover active:bg-brand-active',
  outline: 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
  destructive: 'bg-rose-600 text-white hover:bg-rose-700',
} as const

const SIZE_CLASSES = {
  form: 'h-9 px-3',
  toolbar: 'h-8 px-2.5',
} as const

interface ButtonProps extends ComponentProps<'button'> {
  variant?: keyof typeof VARIANT_CLASSES
  size?: keyof typeof SIZE_CLASSES
  isLoading?: boolean
  loadingLabel?: string
}

export function Button({
  variant = 'primary',
  size = 'form',
  isLoading = false,
  loadingLabel = 'Loading...',
  type = 'button',
  disabled,
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-1.5 rounded-md text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 disabled:pointer-events-none disabled:opacity-50 ${SIZE_CLASSES[size]} ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
          {loadingLabel}
        </>
      ) : (
        children
      )}
    </button>
  )
}
