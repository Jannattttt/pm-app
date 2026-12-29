/** Skeleton of the app shell, shown while permissions load. */
export function AccessLoading() {
  return (
    <div role="status" className="flex h-screen w-full bg-white">
      <span className="sr-only">Loading your workspace</span>
      <div className="hidden w-60 shrink-0 border-r border-slate-200/80 bg-[#F8F9FB] lg:block" />
      <div className="flex-1">
        <div className="h-12 border-b border-slate-200/80" />
        <div className="space-y-2 p-4 md:p-5 lg:p-6">
          <div className="h-8 w-48 animate-pulse rounded-md bg-slate-100" />
          <div className="h-5 w-72 max-w-full animate-pulse rounded-md bg-slate-100" />
        </div>
      </div>
    </div>
  )
}
