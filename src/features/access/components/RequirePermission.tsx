import { Lock } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useAccess } from '../hooks/useAccess.ts'
import type { Permission } from '../types.ts'

interface RequirePermissionProps {
  permission: Permission
  children: ReactNode
}

/** Replaces a page with an explanation when the user's role does not allow it. */
export function RequirePermission({ permission, children }: RequirePermissionProps) {
  const { can } = useAccess()
  if (can(permission)) return children

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-4 text-center">
      <Lock className="h-8 w-8 text-slate-300" strokeWidth={1.75} aria-hidden="true" />
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          You don't have access to this page
        </h1>
        <p className="text-sm text-slate-600">
          Ask a workspace administrator if you need it.
        </p>
      </div>
      <Link
        to="/dashboard"
        className="rounded-sm text-sm font-medium text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
      >
        Go to dashboard
      </Link>
    </div>
  )
}
