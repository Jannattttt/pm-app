import type { ReactNode } from 'react'

interface SidebarSectionProps {
  title: string
  isCollapsed: boolean
  /** Optional control shown beside the heading. */
  action?: ReactNode
  children: ReactNode
}

export function SidebarSection({ title, isCollapsed, action, children }: SidebarSectionProps) {
  return (
    <section aria-label={title} className="space-y-1 px-2.5 py-3">
      {(!isCollapsed || action) && (
        <div
          className={`flex h-6 items-center px-2.5 ${isCollapsed ? 'justify-center' : 'justify-between'}`}
        >
          {!isCollapsed && (
            <h2 className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              {title}
            </h2>
          )}
          {action}
        </div>
      )}
      {children}
    </section>
  )
}
