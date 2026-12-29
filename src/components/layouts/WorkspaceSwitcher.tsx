import { Building2, Check, ChevronsUpDown, Plus } from 'lucide-react'
import { Link } from 'react-router'
import { Popover } from '../ui/Popover.tsx'
import type { Workspace } from './types.ts'

interface WorkspaceSwitcherProps {
  workspaces: Workspace[]
  activeWorkspace: Workspace
  onSelectWorkspace: (workspaceId: string) => void
  canManageWorkspace: boolean
  onCreateWorkspace?: () => void
}

const ITEM_CLASSES =
  'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30'

export function WorkspaceSwitcher({
  workspaces,
  activeWorkspace,
  onSelectWorkspace,
  canManageWorkspace,
  onCreateWorkspace,
}: WorkspaceSwitcherProps) {
  return (
    <Popover
      label={`Switch workspace, current: ${activeWorkspace.name}`}
      className="shrink-0"
      triggerClassName="flex items-center gap-2 rounded-md px-2 py-1 transition-colors hover:bg-slate-100"
      panelClassName="w-52 p-1"
      trigger={
        <>
          <span className="flex min-w-0 items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-brand text-xs font-bold text-white">
              {activeWorkspace.name.charAt(0).toUpperCase()}
            </span>
            <span className="hidden max-w-40 truncate text-sm font-semibold text-slate-900 sm:inline">
              {activeWorkspace.name}
            </span>
          </span>
          <ChevronsUpDown
            className="h-4 w-4 shrink-0 text-slate-400"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </>
      }
    >
      {(close) => (
        <>
          <ul>
            {workspaces.map((workspace) => {
              const isActive = workspace.id === activeWorkspace.id
              return (
                <li key={workspace.id}>
                  <button
                    type="button"
                    aria-current={isActive ? 'true' : undefined}
                    className={`${ITEM_CLASSES} justify-between text-slate-900`}
                    onClick={() => {
                      close()
                      if (!isActive) onSelectWorkspace(workspace.id)
                    }}
                  >
                    <span className="truncate">{workspace.name}</span>
                    {isActive && (
                      <Check
                        className="h-4 w-4 shrink-0 text-brand"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
          {(canManageWorkspace || onCreateWorkspace) && (
            <div className="mt-1 border-t border-slate-200/80 pt-1">
              {canManageWorkspace && (
                <Link
                  to="/workspace"
                  onClick={close}
                  className={`${ITEM_CLASSES} text-slate-600`}
                >
                  <Building2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  Manage Workspace
                </Link>
              )}
              {onCreateWorkspace && (
                <button
                  type="button"
                  className={`${ITEM_CLASSES} text-slate-600`}
                  onClick={() => {
                    close()
                    onCreateWorkspace()
                  }}
                >
                  <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  Create Workspace
                </button>
              )}
            </div>
          )}
        </>
      )}
    </Popover>
  )
}
