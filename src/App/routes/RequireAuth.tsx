import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useSessionStore } from '../../features/auth/stores/sessionStore.ts'

/** Sends signed-out visitors to login, which returns them to the page they asked for. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const isSignedIn = useSessionStore((state) => state.session !== null)
  const { pathname, search } = useLocation()

  if (isSignedIn) return children
  return <Navigate to="/login" replace state={{ returnTo: `${pathname}${search}` }} />
}
