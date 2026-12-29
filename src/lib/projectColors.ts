export const PROJECT_COLORS = ['indigo', 'emerald', 'amber', 'rose', 'purple', 'sky'] as const

export type ProjectColor = (typeof PROJECT_COLORS)[number]

export const PROJECT_COLOR_CLASSES: Record<ProjectColor, string> = {
  indigo: 'bg-indigo-500',
  emerald: 'bg-emerald-600',
  amber: 'bg-amber-600',
  rose: 'bg-rose-500',
  purple: 'bg-purple-500',
  sky: 'bg-sky-600',
}
