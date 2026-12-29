import { Link, type LinkProps } from 'react-router'

export function AuthLink({ className = '', ...props }: LinkProps) {
  return (
    <Link
      className={`rounded-sm text-xs font-medium text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 ${className}`}
      {...props}
    />
  )
}
