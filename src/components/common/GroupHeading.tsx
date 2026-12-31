import { Plus } from 'lucide-react'
import type { ReactNode } from 'react'

export interface GroupHeadingProps {
  label: string
  /** Background class of the coloured bar before the label. */
  markerClassName: string
  count: number
  /** What the group contains, such as "issue". */
  itemName: string
  /** Shown first, such as a collapse button. */
  leading?: ReactNode
  /** Omit when the person cannot add anything here. */
  onAdd?: () => void
}

/** Names a group of items with the same status, in lists and on boards. */
export function GroupHeading({
  label,
  markerClassName,
  count,
  itemName,
  leading,
  onAdd,
}: GroupHeadingProps) {
  const article = /^[aeiou]/.test(itemName) ? 'an' : 'a'
  return (
    <div className="flex h-10 items-center gap-2 px-2">
      {leading}
      <span aria-hidden="true" className={`h-4 w-1 shrink-0 rounded-full ${markerClassName}`} />
      <h3 className="text-sm font-semibold text-slate-900">{label}</h3>
      <span className="rounded-md bg-slate-200/70 px-1.5 text-xs font-medium text-slate-600">
        {count}
        <span className="sr-only">{` ${itemName}${count === 1 ? '' : 's'}`}</span>
      </span>
      {onAdd && (
        <button
          type="button"
          aria-label={`Add ${article} ${itemName} to ${label}`}
          title={`Add ${article} ${itemName}`}
          onClick={onAdd}
          className="ml-auto flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-200/50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
        >
          <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
