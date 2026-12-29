import type { WorkspaceMembership } from '../types.ts'
import { findRole, findWorkspace, readMockAccessData } from './mockAccessData.ts'

/** The contract the UI depends on. A backend-based implementation can replace the mock below. */
export interface AccessService {
  getMemberships(userId: string): Promise<WorkspaceMembership[]>
}

const MOCK_LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 300

function simulateLatency(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS))
}

export const accessService: AccessService = {
  async getMemberships(userId) {
    await simulateLatency()
    return readMockAccessData()
      .members.filter((member) => member.userId === userId)
      .map(({ workspaceId, roleId }) => ({
        workspace: findWorkspace(workspaceId),
        role: findRole(workspaceId, roleId),
      }))
  },
}
