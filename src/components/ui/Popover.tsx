import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

const ALIGN_CLASSES = {
  left: 'left-0',
  right: 'right-0',
} as const

const SIDE_CLASSES = {
  top: 'bottom-full mb-1',
  bottom: 'top-full mt-1',
} as const

interface PopoverProps {
  /** Accessible name for the trigger and the panel. */
  label: string
  trigger: ReactNode
  triggerClassName: string
  /** Native tooltip for icon-only triggers. */
  triggerTitle?: string
  align?: keyof typeof ALIGN_CLASSES
  /** Which side of the trigger the panel opens on. */
  side?: keyof typeof SIDE_CLASSES
  className?: string
  panelClassName?: string
  /** Renders the panel content. Call `close` after an action to dismiss the panel. */
  children: (close: () => void) => ReactNode
}

export function Popover({
  label,
  trigger,
  triggerClassName,
  triggerTitle,
  align = 'left',
  side = 'bottom',
  className = '',
  panelClassName = '',
  children,
}: PopoverProps) {
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerId = useId()
  const panelId = useId()

  const close = () => {
    setIsOpen(false)
    document.getElementById(triggerId)?.focus()
  }

  useEffect(() => {
    if (!isOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
        setIsOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      // Keeps a surrounding dialog open, so Escape dismisses one layer at a time.
      event.preventDefault()
      setIsOpen(false)
      document.getElementById(triggerId)?.focus()
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, triggerId])

  return (
    <div
      ref={rootRef}
      className={`relative ${className}`}
      onBlur={(event) => {
        // Close when keyboard focus moves to another control outside the popover.
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false)
        }
      }}
    >
      <button
        id={triggerId}
        type="button"
        aria-label={label}
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        title={triggerTitle}
        onClick={() => setIsOpen(!isOpen)}
        className={`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 ${triggerClassName}`}
      >
        {trigger}
      </button>
      {isOpen && (
        <div
          id={panelId}
          role="group"
          aria-label={label}
          className={`absolute z-30 rounded-lg border border-slate-200 bg-white shadow-md ${ALIGN_CLASSES[align]} ${SIDE_CLASSES[side]} ${panelClassName}`}
        >
          {children(close)}
        </div>
      )}
    </div>
  )
}
