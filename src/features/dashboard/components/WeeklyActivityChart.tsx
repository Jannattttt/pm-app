import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTooltip } from './ChartTooltip.tsx'

const AXIS_TICK = { fontSize: 11.5, fill: '#64748b' }

export interface ActivityBar {
  day: string
  fullDate: string
  count: number
}

/** Loaded separately, so other pages do not download the chart library. */
export function WeeklyActivityChart({ bars }: { bars: ActivityBar[] }) {
  const peak = Math.max(...bars.map(({ count }) => count))
  const data = bars.map((bar) => ({
    ...bar,
    fill: bar.count === peak ? 'var(--color-brand)' : '#BFDBFE',
  }))

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        margin={{ top: 4, right: 0, bottom: 0, left: 0 }}
        accessibilityLayer={false}
      >
        <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 3" />
        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={AXIS_TICK} interval={0} />
        <YAxis
          width={28}
          allowDecimals={false}
          axisLine={false}
          tickLine={false}
          tick={AXIS_TICK}
        />
        <Tooltip
          cursor={{ fill: '#f8fafc', stroke: 'none' }}
          content={({ active, payload }) => {
            const bar = payload?.[0]?.payload as ActivityBar | undefined
            if (!active || !bar) return null
            return (
              <ChartTooltip
                title={bar.fullDate}
                detail={`${bar.count} ${bar.count === 1 ? 'update' : 'updates'}`}
              />
            )
          }}
        />
        <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={18} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  )
}
