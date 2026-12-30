import { Ellipsis } from 'lucide-react'
import { Link } from 'react-router'
import { Popover } from '../../../components/ui/Popover.tsx'
import { getInitials } from '../../../lib/getInitials.ts'
import { PROJECT_STATUS_DISPLAY } from '../projectStatusDisplay.ts'
import type { RecentProject } from '../types/dashboard.types.ts'

const VISIBLE_MEMBERS = 3

const AVATAR_CLASSES =
  'flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-[9px] font-semibold text-slate-700 ring-1 ring-white'

const MENU_ITEM_CLASSES =
  'block w-full rounded-md px-2 py-1.5 text-left text-xs text-slate-600 transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:outline-none'

export function ProjectMiniCard({ project }: { project: RecentProject }) {
  const { name, members, completedIssues, totalIssues } = project
  const path = `/projects/${project.id}`
  const status = PROJECT_STATUS_DISPLAY[project.status]
  const hiddenMembers = members.length - VISIBLE_MEMBERS

  return (
    <li className="relative flex min-w-0 cursor-pointer flex-col justify-between gap-3 rounded-lg border border-slate-200/80 bg-[#F8F9FB] p-3 transition-colors hover:border-slate-300 hover:bg-white">
      <div className="flex h-20 flex-col justify-between rounded-md border border-slate-200/60 bg-white p-2">
        <span className="font-mono text-[10px] text-slate-400">{project.key}</span>
        <progress
          aria-label={`${name}: ${completedIssues} of ${totalIssues} issues completed`}
          value={completedIssues}
          max={totalIssues || 1}
          className="block h-1.5 w-full appearance-none overflow-hidden rounded-full bg-slate-100 [&::-moz-progress-bar]:bg-brand [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:bg-brand"
        />
        <div className="flex items-center -space-x-1.5">
          {members.slice(0, VISIBLE_MEMBERS).map(({ userId, fullName }) => (
            <span
              key={userId}
              role="img"
              aria-label={fullName}
              title={fullName}
              className={AVATAR_CLASSES}
            >
              {getInitials(fullName)}
            </span>
          ))}
          {hiddenMembers > 0 && <span className={AVATAR_CLASSES}>+{hiddenMembers}</span>}
        </div>
      </div>
      <div className="flex items-start justify-between gap-1">
        <div className="min-w-0">
          {/* Covers the whole card, so clicking anywhere opens the project. */}
          <Link
            to={path}
            className="block truncate rounded-sm text-xs font-semibold text-slate-900 after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-brand/30"
          >
            {name}
          </Link>
          <p className="truncate text-[11px] text-slate-500">
            {project.description || 'No description'}
          </p>
        </div>
        <Popover
          label={`Actions for ${name}`}
          align="right"
          className="z-10 shrink-0"
          triggerClassName="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          panelClassName="w-32 p-1"
          trigger={<Ellipsis className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />}
        >
          {(close) => (
            <>
              <Link to={path} className={MENU_ITEM_CLASSES}>
                Open project
              </Link>
              <button
                type="button"
                className={MENU_ITEM_CLASSES}
                onClick={() => {
                  void navigator.clipboard.writeText(new URL(path, window.location.origin).href)
                  close()
                }}
              >
                Copy link
              </button>
            </>
          )}
        </Popover>
      </div>
      <span
        className={`inline-flex items-center gap-1.5 self-start rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap ${status.badge}`}
      >
        <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
        {status.label}
      </span>
    </li>
  )
}
