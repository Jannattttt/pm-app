import { ChevronDown } from 'lucide-react'
import type { ComponentProps } from 'react'

export function Select({ className = '', ...props }: ComponentProps<'select'>) {
  const stateClasses = props['aria-invalid']
    ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
    : 'border-slate-200 focus:border-brand focus:ring-brand/20'

  return (
    <div className="relative">
      <select
        className={`h-9 w-full appearance-none rounded-md border bg-white pr-9 pl-3 text-sm text-slate-900 focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:opacity-60 ${stateClasses} ${className}`}
        {...props}
      />
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400"
        strokeWidth={1.75}
        aria-hidden="true"
      />
    </div>
  )
}
