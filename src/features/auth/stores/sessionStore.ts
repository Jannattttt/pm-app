import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { AuthSession } from '../types.ts'

interface SessionState {
  session: AuthSession | null
  setSession: (session: AuthSession | null) => void
}

// Only the mock user and a fake token are stored, so reloads keep you signed in.
// Revisit this when the backend defines authentication: real tokens should not be kept here.
export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      session: null,
      setSession: (session) => set({ session }),
    }),
    { name: 'pm-app-session', storage: createJSONStorage(() => sessionStorage) },
  ),
)
