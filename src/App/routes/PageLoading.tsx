/** Shown in the main area while a page is downloading. */
export function PageLoading() {
  return (
    <div role="status" className="space-y-6 p-4 md:p-5 lg:p-6">
      <span className="sr-only">Loading page</span>
      <div className="h-8 w-48 animate-pulse rounded-md bg-slate-100" />
      <div className="space-y-2">
        <div className="h-10 animate-pulse rounded-md bg-slate-100" />
        <div className="h-12 animate-pulse rounded-md bg-slate-100" />
        <div className="h-12 animate-pulse rounded-md bg-slate-100" />
      </div>
    </div>
  )
}
