import { Check, CircleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { PROJECT_COLOR_CLASSES } from '../../../lib/projectColors.ts'
import { isOverdue } from '../../issue/dueDate.ts'
import { useIssueLink } from '../../issue/hooks/useIssueLink.ts'
import type { Issue } from '../../issue/types.ts'

interface CalendarIssueLinkProps {
  issue: Issue
  /** Adds the ID and project where there is room for them. */
  isDetailed?: boolean
}

/** Opens the issue's drawer. Overdue and finished issues are marked. */
export function CalendarIssueLink({ issue, isDetailed = false }: CalendarIssueLinkProps) {
  const { linkTo } = useIssueLink()
  const { key, title, project, status } = issue

  let classes = 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
  let marker: ReactNode = (
    <span
      aria-hidden="true"
      className={`mx-0.5 h-2 w-2 shrink-0 rounded-full ${PROJECT_COLOR_CLASSES[project.color]}`}
    />
  )
  if (status === 'done') {
    classes = 'text-slate-500 hover:bg-slate-100'
    marker = (
      <>
        <Check className="h-3 w-3 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span className="sr-only">Done: </span>
      </>
    )
  } else if (isOverdue(issue)) {
    classes = 'bg-rose-50 text-rose-700 hover:bg-rose-100'
    marker = (
      <>
        <CircleAlert className="h-3 w-3 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span className="sr-only">Overdue: </span>
      </>
    )
  }

  return (
    <Link
      to={linkTo(key)}
      title={`${key}: ${title} (${project.name})`}
      className={`flex min-w-0 items-center gap-1.5 rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 ${isDetailed ? 'min-h-11 px-3 py-2 text-sm' : 'px-1.5 py-1 text-xs'} ${classes}`}
    >
      {marker}
      <span className={isDetailed ? 'min-w-0 break-words' : 'truncate'}>
        <span className={status === 'done' ? 'line-through' : ''}>{title}</span>
        {isDetailed && (
          <span className="block text-xs font-normal text-slate-500">
            <span className="font-mono">{key}</span> in {project.name}
          </span>
        )}
      </span>
    </Link>
  )
}
