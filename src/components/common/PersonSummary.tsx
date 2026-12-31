import { PersonAvatar } from './PersonAvatar.tsx'

/** A person's avatar, name and email, for lists. */
export function PersonSummary({ person }: { person: { fullName: string; email: string } }) {
  return (
    <div className="flex items-center gap-3">
      <PersonAvatar fullName={person.fullName} />
      <div className="min-w-0">
        <p className="font-medium text-slate-900">{person.fullName}</p>
        <p className="text-xs text-slate-500">{person.email}</p>
      </div>
    </div>
  )
}
