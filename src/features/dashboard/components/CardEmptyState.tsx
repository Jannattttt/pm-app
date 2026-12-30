import { Plus, type LucideIcon } from 'lucide-react'
import { Button } from '../../../components/ui/Button.tsx'

interface CardEmptyStateProps {
  icon: LucideIcon
  message: string
  /** Shows a "Create Project" button. Leave out when it is not permitted. */
  onCreateProject?: () => void
}

export function CardEmptyState({ icon: Icon, message, onCreateProject }: CardEmptyStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 py-8 text-center">
      <Icon className="h-8 w-8 text-slate-300" strokeWidth={1.75} aria-hidden="true" />
      <p className="text-sm text-slate-600">{message}</p>
      {onCreateProject && (
        <Button size="toolbar" onClick={onCreateProject}>
          <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          Create Project
        </Button>
      )}
    </div>
  )
}
