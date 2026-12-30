import type { ReactNode } from 'react'

interface DashboardLayoutProps {
  header: ReactNode
  kpis: ReactNode
  /** Two cards side by side. */
  analytics: ReactNode
  projects: ReactNode
  rail: ReactNode
}

/** The two-zone grid, shared by the loaded dashboard and its skeleton. */
export function DashboardLayout({ header, kpis, analytics, projects, rail }: DashboardLayoutProps) {
  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
      <div className="min-w-0 space-y-6 xl:col-span-8">
        {header}
        {kpis}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">{analytics}</div>
        {projects}
      </div>
      <div className="min-w-0 space-y-6 xl:col-span-4">{rail}</div>
    </div>
  )
}
