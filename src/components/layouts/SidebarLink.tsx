import type { ReactNode } from 'react'
import { NavLink } from 'react-router'

interface SidebarLinkProps {
  to: string
  label: string
  icon: ReactNode
  isCollapsed: boolean
  count?: number
  /** Highlights the link only on its exact path, not on nested pages. */
  end?: boolean
}

export function SidebarLink({ to, label, icon, isCollapsed, count, end }: SidebarLinkProps) {
  return (
    <NavLink
      to={to}
      end={end}
      title={isCollapsed ? label : undefined}
      className={({ isActive }) =>
        `group flex h-8 items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 ${
          isCollapsed ? 'justify-center' : ''
        } ${
          isActive
            ? 'bg-slate-200/70 font-medium text-slate-900'
            : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900'
        }`
      }
    >
      <span className="shrink-0 group-aria-[current=page]:text-brand">{icon}</span>
      <span className={isCollapsed ? 'sr-only' : 'truncate'}>{label}</span>
      {!isCollapsed && count !== undefined && count > 0 && (
        <span className="ml-auto text-xs text-slate-400">{count}</span>
      )}
    </NavLink>
  )
}
