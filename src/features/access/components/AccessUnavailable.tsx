import { Building2 } from 'lucide-react'
import { Button } from '../../../components/ui/Button.tsx'

interface AccessUnavailableProps {
  title: string
  description: string
  onRetry?: () => void
  onSignOut: () => void
}

export function AccessUnavailable({
  title,
  description,
  onRetry,
  onSignOut,
}: AccessUnavailableProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white p-4 text-center">
      <Building2 className="h-8 w-8 text-slate-300" strokeWidth={1.75} aria-hidden="true" />
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        <p className="text-sm text-slate-600">{description}</p>
      </div>
      <div className="flex gap-2">
        {onRetry && <Button onClick={onRetry}>Try again</Button>}
        <Button variant="outline" onClick={onSignOut}>
          Sign out
        </Button>
      </div>
    </main>
  )
}
