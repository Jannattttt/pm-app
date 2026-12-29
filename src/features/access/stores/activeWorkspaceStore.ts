import { create } from 'zustand'

interface ActiveWorkspaceState {
  activeWorkspaceId: string | null
  setActiveWorkspaceId: (workspaceId: string | null) => void
}

export const useActiveWorkspaceStore = create<ActiveWorkspaceState>()((set) => ({
  activeWorkspaceId: null,
  setActiveWorkspaceId: (activeWorkspaceId) => set({ activeWorkspaceId }),
}))
