import { Menu, Plus, Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '../ui/Button.tsx'
import { Breadcrumbs } from './Breadcrumbs.tsx'
import { GlobalSearch } from './GlobalSearch.tsx'
import { NotificationsPopover, type NotificationsPopoverProps } from './NotificationsPopover.tsx'
import type { BreadcrumbItem, Workspace } from './types.ts'
import { WorkspaceSwitcher } from './WorkspaceSwitcher.tsx'

const ICON_BUTTON_CLASSES =
  'shrink-0 rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30'

export interface TopBarProps extends NotificationsPopoverProps {
  workspaces: Workspace[]
  activeWorkspace: Workspace
  /** Trail shown after the workspace switcher. */
  breadcrumbs: BreadcrumbItem[]
  onSelectWorkspace: (workspaceId: string) => void
  canManageWorkspace: boolean
  /** Omit when the user may not create workspaces. */
  onCreateWorkspace?: () => void
  onOpenMobileSidebar: () => void
  /** Omit when the user may not create issues. */
  onCreateIssue?: () => void
  /** The search whose results are open, or an empty string. */
  searchQuery: string
  onSearch: (query: string) => void
}

export function TopBar({
  workspaces,
  activeWorkspace,
  breadcrumbs,
  onSelectWorkspace,
  canManageWorkspace,
  onCreateWorkspace,
  onOpenMobileSidebar,
  onCreateIssue,
  searchQuery,
  onSearch,
  ...notificationProps
}: TopBarProps) {
  // Below `md` the search field is hidden until opened, then covers the bar's other controls.
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const searchButtonRef = useRef<HTMLButtonElement>(null)
  const closedOnlyClasses = isSearchOpen ? 'max-md:hidden' : ''

  useEffect(() => {
    if (!isSearchOpen) return
    const searchButton = searchButtonRef.current
    searchInputRef.current?.focus()
    return () => searchButton?.focus()
  }, [isSearchOpen])

  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-4 border-b border-slate-200/80 bg-white px-4 lg:px-6">
      <div className={`flex min-w-0 flex-1 items-center gap-1.5 ${closedOnlyClasses}`}>
        <button
          type="button"
          aria-label="Open navigation menu"
          onClick={onOpenMobileSidebar}
          className={`${ICON_BUTTON_CLASSES} lg:hidden`}
        >
          <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </button>
        <WorkspaceSwitcher
          workspaces={workspaces}
          activeWorkspace={activeWorkspace}
          onSelectWorkspace={onSelectWorkspace}
          canManageWorkspace={canManageWorkspace}
          onCreateWorkspace={onCreateWorkspace}
        />
        <span aria-hidden="true" className="text-sm text-slate-300">
          /
        </span>
        <Breadcrumbs items={breadcrumbs} />
      </div>

      <div
        className={`items-center gap-2 md:flex md:w-56 lg:w-60 xl:w-md ${isSearchOpen ? 'flex w-full' : 'hidden'}`}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setIsSearchOpen(false)
        }}
      >
        <GlobalSearch
          inputRef={searchInputRef}
          searchQuery={searchQuery}
          onSearch={(query) => {
            setIsSearchOpen(false)
            onSearch(query)
          }}
        />
        <button
          type="button"
          aria-label="Close search"
          onClick={() => setIsSearchOpen(false)}
          className={`${ICON_BUTTON_CLASSES} md:hidden`}
        >
          <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      <div
        className={`flex shrink-0 items-center justify-end gap-2 sm:gap-4 xl:flex-1 ${closedOnlyClasses}`}
      >
        <button
          ref={searchButtonRef}
          type="button"
          aria-label="Open search"
          onClick={() => setIsSearchOpen(true)}
          className={`${ICON_BUTTON_CLASSES} md:hidden`}
        >
          <Search className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </button>
        {onCreateIssue && (
          <Button
            size="toolbar"
            aria-label="New Issue"
            onClick={onCreateIssue}
            className="max-sm:w-8 max-sm:px-0"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span className="hidden sm:inline">New Issue</span>
          </Button>
        )}
        <NotificationsPopover {...notificationProps} />
      </div>
    </header>
  )
}
