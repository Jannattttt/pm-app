import {
  addWorkspace,
  findWorkspace,
  readMockAccessData,
  removeWorkspace,
  renameWorkspace,
} from '../../access/services/mockAccessData.ts'
import { readMockProjects, writeMockProjects } from '../../project/services/mockProjectData.ts'
import type {
  CreateWorkspaceRequest,
  DeleteWorkspaceRequest,
  RenameWorkspaceRequest,
  Workspace,
} from '../types.ts'
import { WorkspaceError } from './workspaceError.ts'

/** The contract the UI depends on. A backend-based implementation can replace the mock below. */
export interface WorkspaceService {
  /**
   * Creates a workspace with the default roles and its creator as administrator. Fails if the
   * creator already belongs to one with this name.
   */
  createWorkspace(request: CreateWorkspaceRequest): Promise<Workspace>
  /** Fails if the person already belongs to another workspace with this name. */
  renameWorkspace(request: RenameWorkspaceRequest): Promise<void>
  /**
   * Deletes the workspace with everything in it, for everyone. Fails if it is the person's only
   * one, since they could not use the app afterwards.
   */
  deleteWorkspace(request: DeleteWorkspaceRequest): Promise<void>
}

const MOCK_LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 400

function simulateLatency(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS))
}

/** Names used by others stay private, so only the person's own workspaces are compared. */
function assertNameAvailable(userId: string, name: string, ownWorkspaceId?: string) {
  const isTaken = readMockAccessData().members.some(
    (member) =>
      member.userId === userId &&
      member.workspaceId !== ownWorkspaceId &&
      findWorkspace(member.workspaceId).name.toLowerCase() === name.toLowerCase(),
  )
  if (isTaken) throw new WorkspaceError('name_taken')
}

export const workspaceService: WorkspaceService = {
  async createWorkspace({ name, creatorId }) {
    await simulateLatency()
    assertNameAvailable(creatorId, name)
    return addWorkspace(name, creatorId)
  },

  async renameWorkspace({ workspaceId, name, userId }) {
    await simulateLatency()
    assertNameAvailable(userId, name, workspaceId)
    renameWorkspace(workspaceId, name)
  },

  async deleteWorkspace({ workspaceId, userId }) {
    await simulateLatency()
    const hasAnother = readMockAccessData().members.some(
      (member) => member.userId === userId && member.workspaceId !== workspaceId,
    )
    if (!hasAnother) throw new WorkspaceError('only_workspace')
    // Issues and notifications are only shown for existing projects, so they disappear too.
    writeMockProjects(readMockProjects().filter((project) => project.workspaceId !== workspaceId))
    removeWorkspace(workspaceId)
  },
}
