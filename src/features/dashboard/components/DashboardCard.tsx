import { ChevronRight, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

const LINK_CLASSES = {
  brand: 'text-brand hover:underline',
  muted: 'text-slate-500 hover:text-brand',
} as const

interface DashboardCardProps {
  title: string
  icon?: LucideIcon
  subtitle?: string
  /** Opens the page with everything the card summarizes. */
  viewAll?: { to: string; label: string; tone?: keyof typeof LINK_CLASSES }
  /** Optional control on the right of the header. */
  action?: ReactNode
  className?: string
  children: ReactNode
}

export function DashboardCard({
  title,
  icon: Icon,
  subtitle,
  viewAll,
  action,
  className = '',
  children,
}: DashboardCardProps) {
  return (
    <section
      aria-label={title}
      className={`min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            {Icon && (
              <Icon className="h-4 w-4 text-slate-500" strokeWidth={1.75} aria-hidden="true" />
            )}
            {title}
          </h2>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
        {action}
        {viewAll && (
          <Link
            to={viewAll.to}
            aria-label={viewAll.label}
            className={`inline-flex shrink-0 items-center gap-0.5 rounded-sm text-xs leading-5 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 ${LINK_CLASSES[viewAll.tone ?? 'muted']}`}
          >
            View all
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}
