import { Button } from '../../components/ui/Button.tsx'
import { Dialog } from '../../components/ui/Dialog.tsx'

export type CreatableItem = 'issue' | 'project' | 'workspace'

interface CreatePlaceholderDialogProps {
  item: CreatableItem
  onClose: () => void
}

/** Temporary stand-in for the create forms. Replace with each feature's real modal. */
export function CreatePlaceholderDialog({ item, onClose }: CreatePlaceholderDialogProps) {
  const title = `Create ${item}`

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
