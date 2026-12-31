import { useLayoutEffect, useRef, type ReactNode } from 'react'

interface DialogProps {
  label: string
  onClose: () => void
  className: string
  children: ReactNode
}

/**
 * Modal built on the native dialog element, which provides the focus trap, Escape handling,
 * backdrop and focus restoration. Mount it to open it and unmount it to close it.
 */
export function Dialog({ label, onClose, className, children }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  // A layout effect closes the dialog before React removes it, so the browser restores focus.
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-label={label}
      onClose={(event) => {
        // Strict Mode reopens the dialog before its first close event arrives, so ignore that one.
        if (!event.currentTarget.open) onClose()
      }}
      onClick={(event) => {
        // The content covers the dialog box, so a direct hit can only be the backdrop.
        if (event.target === event.currentTarget) onClose()
      }}
      className={`density-compact backdrop:bg-slate-900/20 focus:outline-none ${className}`}
    >
      {children}
    </dialog>
  )
}
