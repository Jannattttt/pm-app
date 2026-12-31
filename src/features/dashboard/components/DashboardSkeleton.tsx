import type { ReactNode } from 'react'
import { DashboardLayout } from './DashboardLayout.tsx'

const CARD_CLASSES = 'animate-pulse rounded-xl bg-slate-100'

export function DashboardSkeleton({ header }: { header: ReactNode }) {
  return (
    <div role="status">
      <span className="sr-only">Loading dashboard</span>
      <DashboardLayout
        header={header}
        kpis={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((card) => (
              <div key={card} className={`h-39.5 ${CARD_CLASSES}`} />
            ))}
          </div>
        }
        analytics={[1, 2].map((card) => (
          <div key={card} className={`h-69.5 ${CARD_CLASSES}`} />
        ))}
        projects={
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((card) => (
              <div key={card} className={`h-47.5 ${CARD_CLASSES}`} />
            ))}
          </div>
        }
        rail={
          <>
            <div className={`h-85 ${CARD_CLASSES}`} />
            <div className={`h-67.5 ${CARD_CLASSES}`} />
          </>
        }
      />
    </div>
  )
}
