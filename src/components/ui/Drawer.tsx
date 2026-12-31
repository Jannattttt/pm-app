import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { Dialog } from './Dialog.tsx'

interface DrawerProps {
  /** Accessible name of the drawer. */
  label: string
  closeLabel: string
  /** Shown beside the close button. */
  header: ReactNode
  onClose: () => void
  children: ReactNode
}

/** Slides in from the right over the current page. */
export function Drawer({ label, closeLabel, header, onClose, children }: DrawerProps) {
  return (
    <Dialog
      label={label}
      onClose={onClose}
      className="mr-0 ml-auto h-dvh max-h-none w-full max-w-lg translate-x-0 overflow-hidden border-l border-slate-200 bg-white shadow-xl transition-transform duration-200 motion-reduce:transition-none starting:translate-x-full"
    >
      <div className="flex h-full flex-col">
        <div className="flex h-12 shrink-0 items-center gap-3 border-b border-slate-200/80 px-4 sm:px-6">
          {header}
          <button
            type="button"
            aria-label={closeLabel}
            onClick={onClose}
            className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
          >
            <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</div>
      </div>
    </Dialog>
  )
}
