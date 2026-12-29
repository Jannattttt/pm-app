import { Bug, Sparkles, SquareCheck, type LucideIcon } from 'lucide-react'
import {
  ISSUE_PRIORITY_LABELS,
  ISSUE_STATUS_LABELS,
  ISSUE_TYPE_LABELS,
  type IssuePriority,
  type IssueStatus,
  type IssueType,
} from '../issueOptions.ts'

interface BadgeClasses {
  badge: string
  dot: string
}

const INDIGO = { badge: 'bg-indigo-50 text-indigo-700', dot: 'bg-indigo-500' }

const STATUS_CLASSES: Record<IssueStatus, BadgeClasses> = {
  backlog: INDIGO,
  todo: INDIGO,
  in_progress: { badge: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
  in_review: { badge: 'bg-purple-50 text-purple-700', dot: 'bg-purple-500' },
  done: { badge: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  canceled: { badge: 'bg-rose-50 text-rose-700', dot: 'bg-rose-500' },
}

const ROSE = { badge: 'bg-rose-50 text-rose-600', dot: 'bg-rose-600' }

const PRIORITY_CLASSES: Record<IssuePriority, BadgeClasses> = {
  urgent: ROSE,
  high: ROSE,
  medium: { badge: 'bg-amber-50 text-amber-600', dot: 'bg-amber-600' },
  low: { badge: 'bg-sky-50 text-sky-600', dot: 'bg-sky-600' },
}

const TYPE_ICONS: Record<IssueType, LucideIcon> = {
  feature: Sparkles,
  bug: Bug,
  task: SquareCheck,
}

function DotBadge({ label, classes }: { label: string; classes: BadgeClasses }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md align-middle px-2 py-0.5 text-xs font-medium whitespace-nowrap ${classes.badge}`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${classes.dot}`} />
      {label}
    </span>
  )
}

export function IssueStatusBadge({ status }: { status: IssueStatus }) {
  return <DotBadge label={ISSUE_STATUS_LABELS[status]} classes={STATUS_CLASSES[status]} />
}

export function IssuePriorityBadge({ priority }: { priority: IssuePriority }) {
  return <DotBadge label={ISSUE_PRIORITY_LABELS[priority]} classes={PRIORITY_CLASSES[priority]} />
}

export function IssueTypeLabel({ type }: { type: IssueType }) {
  const Icon = TYPE_ICONS[type]
  return (
    <span className="inline-flex items-center gap-1.5 align-middle whitespace-nowrap">
      <Icon className="h-4 w-4 text-slate-400" strokeWidth={1.75} aria-hidden="true" />
      {ISSUE_TYPE_LABELS[type]}
    </span>
  )
}
