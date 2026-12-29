import { CircleAlert, X } from 'lucide-react'
import { getAuthErrorMessage } from '../services/authError.ts'

interface AuthErrorBannerProps {
  error: Error | null
  onDismiss: () => void
}

export function AuthErrorBanner({ error, onDismiss }: AuthErrorBannerProps) {
  if (!error) return null

  return (
    <div
      role="alert"
      className="flex items-center gap-2 rounded-md border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"
    >
      <CircleAlert className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <p className="flex-1">{getAuthErrorMessage(error)}</p>
      <button
        type="button"
        aria-label="Dismiss error"
        onClick={onDismiss}
        className="-m-1.5 rounded-md p-1.5 transition-colors hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/30"
      >
        <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
      </button>
    </div>
  )
}
