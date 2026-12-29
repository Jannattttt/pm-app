import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useSessionStore } from '../../features/auth/stores/sessionStore.ts'

export function RequireAuth({ children }: { children: ReactNode }) {
  const isSignedIn = useSessionStore((state) => state.session !== null)

  return isSignedIn ? children : <Navigate to="/login" replace />
}
