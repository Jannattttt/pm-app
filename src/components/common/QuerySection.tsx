import type { ReactNode } from 'react'
import { Button } from '../ui/Button.tsx'

interface QuerySectionProps<T> {
  title: string
  /** Keeps the title for screen readers only, when the page already makes it clear. */
  isTitleHidden?: boolean
  /** A list query's result, or part of one. `data` is undefined until it has loaded. */
  query: { data: T[] | undefined; isError: boolean; refetch: () => unknown }
  emptyMessage: string
  /** Optional control shown beside the heading. */
  action?: ReactNode
  /** Optional controls between the heading and the list. */
  filters?: ReactNode
  /** Renders the loaded items. */
  children: (items: T[]) => ReactNode
}

/** Titled list with loading, error and empty states. */
export function QuerySection<T>({
  title,
  isTitleHidden = false,
  query,
  emptyMessage,
  action,
  filters,
  children,
}: QuerySectionProps<T>) {
  const { data, isError, refetch } = query

  let content: ReactNode
  if (data) {
    content =
      data.length > 0 ? children(data) : <p className="text-sm text-slate-600">{emptyMessage}</p>
  } else if (isError) {
    content = (
      <div role="alert" className="flex items-center gap-3 text-sm text-slate-600">
        We couldn't load this list.
        <Button variant="outline" size="toolbar" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    )
  } else {
    content = (
      <div role="status" className="space-y-2">
        <span className="sr-only">Loading {title.toLowerCase()}</span>
        <div className="h-10 animate-pulse rounded-md bg-slate-100" />
        <div className="h-12 animate-pulse rounded-md bg-slate-100" />
      </div>
    )
  }

  return (
    <section aria-label={title} className="relative space-y-3">
      <div
        className={isTitleHidden ? 'sr-only' : 'flex min-h-8 items-center justify-between gap-4'}
      >
        <h2 className="text-sm font-semibold text-slate-900">
          {title}
          {data && <span className="ml-2 font-normal text-slate-400">{data.length}</span>}
        </h2>
        {action}
      </div>
      {filters}
      {content}
    </section>
  )
}
