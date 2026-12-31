import { Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { PROJECT_STATUS_DISPLAY } from '../../project/projectStatuses.ts'
import type { ProjectStatusCount } from '../types/dashboard.types.ts'
import { ChartTooltip } from './ChartTooltip.tsx'

/** Loaded separately, so other pages do not download the chart library. */
export function ProjectStatusDonut({ statuses }: { statuses: ProjectStatusCount[] }) {
  const slices = statuses
    .filter(({ count }) => count > 0)
    .map(({ status, count }) => {
      const { label, color } = PROJECT_STATUS_DISPLAY[status]
      return { name: label, value: count, fill: color }
    })

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart accessibilityLayer={false} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
        <Pie
          data={slices}
          dataKey="value"
          innerRadius="72%"
          outerRadius="100%"
          // A single status fills the whole ring.
          paddingAngle={slices.length > 1 ? 3 : 0}
          startAngle={90}
          endAngle={-270}
          stroke="none"
          isAnimationActive={false}
          rootTabIndex={-1}
        />
        <Tooltip
          wrapperStyle={{ zIndex: 10 }}
          content={({ active, payload }) => {
            const slice = payload?.[0]
            if (!active || !slice) return null
            const count = Number(slice.value)
            return (
              <ChartTooltip
                title={String(slice.name)}
                detail={`${count} ${count === 1 ? 'project' : 'projects'}`}
              />
            )
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
