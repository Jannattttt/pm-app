import type { ReactNode } from 'react'
import { Button } from '../ui/Button.tsx'
import { Dialog } from '../ui/Dialog.tsx'

interface ConfirmDialogProps {
  title: string
  /** Explains what will happen. */
  children: ReactNode
  confirmLabel: string
  loadingLabel: string
  isPending: boolean
  errorMessage?: string
  onConfirm: () => void
  onClose: () => void
}

/** Asks before a destructive action. */
export function ConfirmDialog({
  title,
  children,
  confirmLabel,
  loadingLabel,
  isPending,
  errorMessage,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <Dialog
      label={title}
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-slate-200 bg-white shadow-lg"
    >
      <div className="space-y-4 p-6">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
          <p className="text-sm break-words text-slate-600">{children}</p>
        </div>
        {errorMessage && (
          <p role="alert" className="text-xs text-rose-600">
            {errorMessage}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            isLoading={isPending}
            loadingLabel={loadingLabel}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
