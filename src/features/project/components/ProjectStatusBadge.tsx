import { PROJECT_STATUS_DISPLAY, type ProjectStatus } from '../projectStatuses.ts'

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const { label, dot, badge } = PROJECT_STATUS_DISPLAY[status]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 align-middle text-xs font-medium whitespace-nowrap ${badge}`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  )
}
