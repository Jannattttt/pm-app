import { PersonAvatar } from '../../../components/common/PersonAvatar.tsx'
import type { Issue } from '../types.ts'

/** The assignee as an avatar, with their name as a tooltip. */
export function IssueAssignee({ assignee }: Pick<Issue, 'assignee'>) {
  return (
    <span title={assignee?.fullName ?? 'Unassigned'} className="inline-flex align-middle">
      {assignee ? (
        <PersonAvatar fullName={assignee.fullName} />
      ) : (
        <span
          aria-hidden="true"
          className="h-7 w-7 rounded-full border border-dashed border-slate-300"
        />
      )}
      <span className="sr-only">{assignee?.fullName ?? 'Unassigned'}</span>
    </span>
  )
}
