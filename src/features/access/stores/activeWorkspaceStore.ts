import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

interface ActiveWorkspaceState {
  activeWorkspaceId: string | null
  setActiveWorkspaceId: (workspaceId: string | null) => void
}

/**
 * Kept as long as the session, so reloads stay in the same workspace. `AccessProvider` ignores an
 * ID the person has no access to.
 */
export const useActiveWorkspaceStore = create<ActiveWorkspaceState>()(
  persist(
    (set) => ({
      activeWorkspaceId: null,
      setActiveWorkspaceId: (activeWorkspaceId) => set({ activeWorkspaceId }),
    }),
    { name: 'pm-app-active-workspace', storage: createJSONStorage(() => sessionStorage) },
  ),
)
