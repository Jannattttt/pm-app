import { getInitials } from '../../lib/getInitials.ts'

/** A person's initials in a circle. Show or announce their name beside it. */
export function PersonAvatar({ fullName, className = '' }: { fullName: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700 ${className}`}
    >
      {getInitials(fullName)}
    </span>
  )
}
