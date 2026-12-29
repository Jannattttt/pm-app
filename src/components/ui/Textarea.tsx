import type { ComponentProps } from 'react'

export function Textarea({ className = '', ...props }: ComponentProps<'textarea'>) {
  const stateClasses = props['aria-invalid']
    ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
    : 'border-slate-200 focus:border-brand focus:ring-brand/20'

  return (
    <textarea
      rows={5}
      className={`block w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:opacity-60 ${stateClasses} ${className}`}
      {...props}
    />
  )
}
