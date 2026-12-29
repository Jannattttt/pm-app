import { useEffect } from 'react'
import { Dialog } from '../ui/Dialog.tsx'
import { Sidebar, type SidebarProps } from './Sidebar.tsx'

/** Matches Tailwind's `lg` breakpoint, where the persistent sidebar takes over. */
const DESKTOP_QUERY = '(min-width: 64rem)'

interface MobileSidebarDrawerProps extends Omit<
  SidebarProps,
  'isCollapsed' | 'toggleLabel' | 'onToggle'
> {
  onClose: () => void
}

export function MobileSidebarDrawer({ onClose, ...sidebarProps }: MobileSidebarDrawerProps) {
  useEffect(() => {
    const desktopQuery = window.matchMedia(DESKTOP_QUERY)
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) onClose()
    }
    desktopQuery.addEventListener('change', handleChange)
    return () => desktopQuery.removeEventListener('change', handleChange)
  }, [onClose])

  return (
    <Dialog
      label="Navigation menu"
      onClose={onClose}
      className="h-dvh max-h-none w-60 translate-x-0 overflow-visible bg-transparent shadow-xl transition-transform duration-200 motion-reduce:transition-none starting:-translate-x-full"
    >
      <Sidebar {...sidebarProps} toggleLabel="Close navigation menu" onToggle={onClose} />
    </Dialog>
  )
}
