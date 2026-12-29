import { ChevronsUpDown, LogOut, Settings } from 'lucide-react'
import { Link } from 'react-router'
import { getInitials } from '../../lib/getInitials.ts'
import { Popover } from '../ui/Popover.tsx'
import type { UserProfile } from './types.ts'

const ITEM_CLASSES =
  'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30'

interface UserMenuProps {
  user: UserProfile
  isCollapsed: boolean
  onSignOut: () => void
}

export function UserMenu({ user, isCollapsed, onSignOut }: UserMenuProps) {
  return (
    <Popover
      label={`User menu, ${user.fullName}`}
      side="top"
      triggerTitle={isCollapsed ? user.fullName : undefined}
      triggerClassName={`flex w-full items-center gap-2.5 rounded-md py-1.5 transition-colors hover:bg-slate-200/50 ${
        isCollapsed ? 'justify-center' : 'px-2'
      }`}
      panelClassName="w-55 p-1"
      trigger={
        <>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
            {getInitials(user.fullName)}
          </span>
          {!isCollapsed && (
            <>
              <span className="min-w-0 flex-1 text-left">
                <span className="block truncate text-sm font-medium text-slate-900">
                  {user.fullName}
                </span>
                <span className="block truncate text-xs text-slate-500">{user.email}</span>
              </span>
              <ChevronsUpDown
                className="h-4 w-4 shrink-0 text-slate-400"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </>
          )}
        </>
      }
    >
      {(close) => (
        <>
          {isCollapsed && (
            <div className="mb-1 border-b border-slate-200/80 px-2 py-1.5">
              <p className="truncate text-sm font-semibold text-slate-900">{user.fullName}</p>
              <p className="truncate text-xs text-slate-400">{user.email}</p>
            </div>
          )}
          <Link to="/settings" onClick={close} className={`${ITEM_CLASSES} text-slate-600`}>
            <Settings className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Profile Settings
          </Link>
          <button type="button" onClick={onSignOut} className={`${ITEM_CLASSES} text-rose-600`}>
            <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Sign out
          </button>
        </>
      )}
    </Popover>
  )
}
