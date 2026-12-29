import { getInitials } from '../../lib/getInitials.ts'

/** A person's avatar, name and email, for lists. */
export function PersonSummary({ person }: { person: { fullName: string; email: string } }) {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700"
      >
        {getInitials(person.fullName)}
      </span>
      <div className="min-w-0">
        <p className="font-medium text-slate-900">{person.fullName}</p>
        <p className="text-xs text-slate-500">{person.email}</p>
      </div>
    </div>
  )
}
