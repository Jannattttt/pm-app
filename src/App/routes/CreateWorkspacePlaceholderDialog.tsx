import { Button } from '../../components/ui/Button.tsx'
import { Dialog } from '../../components/ui/Dialog.tsx'

interface CreateWorkspacePlaceholderDialogProps {
  onClose: () => void
}

/** Temporary stand-in for the form that creates a workspace. Replace it with the real one. */
export function CreateWorkspacePlaceholderDialog({
  onClose,
}: CreateWorkspacePlaceholderDialogProps) {
  const title = 'Create workspace'

  return (
    <Dialog
      label={title}
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-slate-200 bg-white shadow-lg"
    >
      <div className="space-y-4 p-6">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-600">This form is not available yet.</p>
        </div>
        <div className="flex justify-end">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
