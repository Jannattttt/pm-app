import { addWorkspace, findWorkspace, readMockAccessData } from '../../access/services/mockAccessData.ts'
import type { CreateWorkspaceRequest, Workspace } from '../types.ts'
import { WorkspaceError } from './workspaceError.ts'

/** The contract the UI depends on. A backend-based implementation can replace the mock below. */
export interface WorkspaceService {
  /**
   * Creates a workspace with the default roles and its creator as administrator. Fails if the
   * creator already belongs to one with this name.
   */
  createWorkspace(request: CreateWorkspaceRequest): Promise<Workspace>
}

const MOCK_LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 400

function simulateLatency(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS))
}

export const workspaceService: WorkspaceService = {
  async createWorkspace({ name, creatorId }) {
    await simulateLatency()
    // Names used by others stay private, so only the creator's own workspaces are compared.
    const isTaken = readMockAccessData().members.some(
      (member) =>
        member.userId === creatorId &&
        findWorkspace(member.workspaceId).name.toLowerCase() === name.toLowerCase(),
    )
    if (isTaken) throw new WorkspaceError('name_taken')
    return addWorkspace(name, creatorId)
  },
}
