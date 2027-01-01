import { CircleAlert } from 'lucide-react'
import { Button } from '../../components/ui/Button.tsx'

/** Replaces a page that could not be downloaded or shown. */
export function PageError() {
  return (
    <div
      role="alert"
      className="flex h-full flex-col items-center justify-center gap-4 p-4 text-center"
    >
      <CircleAlert className="h-8 w-8 text-slate-300" strokeWidth={1.75} aria-hidden="true" />
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          We couldn't load this page
        </h1>
        <p className="text-sm text-slate-600">Check your connection, then reload the page.</p>
      </div>
      {/* Browsers remember a failed download, so only a full reload tries it again. */}
      <Button variant="outline" size="toolbar" onClick={() => window.location.reload()}>
        Reload page
      </Button>
    </div>
  )
}
