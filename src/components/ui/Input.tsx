import type { ComponentProps } from 'react'

export function Input({ className = '', ...props }: ComponentProps<'input'>) {
  const stateClasses = props['aria-invalid']
    ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
    : 'border-slate-200 focus:border-brand focus:ring-brand/20'

  return (
    <input
      className={`h-9 w-full rounded-md border bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:opacity-60 ${stateClasses} ${className}`}
      {...props}
    />
  )
}
