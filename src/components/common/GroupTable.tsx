import { ChevronDown, type LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { GroupHeading, type GroupHeadingProps } from './GroupHeading.tsx'

export interface GroupTableColumn {
  label: string
  icon: LucideIcon
  /** Fixed widths keep the columns of all groups aligned. Can also hide it on smaller screens. */
  className: string
}

interface GroupTableProps extends Omit<GroupHeadingProps, 'leading'> {
  columns: GroupTableColumn[]
  /** Adds a narrow last column for a control in each row. */
  hasActions?: boolean
  /** The table's rows, usually `GroupTableRow`. */
  children: ReactNode
}

/** One collapsible group of a list, with its own table. */
export function GroupTable({ columns, hasActions = false, children, ...heading }: GroupTableProps) {
  const [isExpanded, setIsExpanded] = useState(true)
  const name = `${heading.label} ${heading.itemName}s`

  return (
    <div>
      <div className="rounded-md bg-slate-50">
        <GroupHeading
          {...heading}
          leading={
            <button
              type="button"
              aria-label={name}
              aria-expanded={isExpanded}
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-200/50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
            >
              <ChevronDown
                className={`h-4 w-4 transition-transform ${isExpanded ? '' : '-rotate-90'}`}
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>
          }
        />
      </div>
      {isExpanded && (
        <table
          aria-label={name}
          className="w-full table-fixed text-left text-sm text-slate-600"
        >
          <thead className="h-10 border-b border-slate-200/80 text-xs text-slate-500">
            <tr>
              {columns.map(({ label, icon: Icon, className }) => (
                <th key={label} scope="col" className={`px-3 font-medium ${className}`}>
                  <span className="flex items-center gap-1.5">
                    <Icon
                      className="h-4 w-4 shrink-0 text-slate-400"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    {label}
                  </span>
                </th>
              ))}
              {hasActions && (
                <th scope="col" className="relative w-12">
                  <span className="sr-only">Actions</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 border-b border-slate-200/80">
            {children}
          </tbody>
        </table>
      )}
    </div>
  )
}

interface GroupTableRowProps {
  columns: GroupTableColumn[]
  /** The content of each column, by its label. */
  cells: Record<string, ReactNode>
  /** Shown in the last column of a table with actions. */
  action?: ReactNode
}

export function GroupTableRow({ columns, cells, action }: GroupTableRowProps) {
  return (
    <tr className="h-12 hover:bg-slate-50">
      {columns.map(({ label, className }) => (
        <td key={label} className={`relative px-3 py-2 ${className}`}>
          {cells[label]}
        </td>
      ))}
      {action && <td className="px-2 py-2 text-right">{action}</td>}
    </tr>
  )
}
