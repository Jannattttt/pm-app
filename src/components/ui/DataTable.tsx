import type { ReactNode } from 'react'

interface DataTableProps {
  label: string
  /** Column headings. */
  columns: ReactNode[]
  children: ReactNode
}

export function DataTable({ label, columns, children }: DataTableProps) {
  return (
    <div className="relative overflow-x-auto rounded-xl border border-slate-200">
      <table aria-label={label} className="w-full text-left text-sm text-slate-600">
        <thead className="h-10 bg-slate-50 text-xs text-slate-500">
          <tr>
            {columns.map((column, index) => (
              <th key={index} scope="col" className="px-4 font-medium">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200/80">{children}</tbody>
      </table>
    </div>
  )
}
