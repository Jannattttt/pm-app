import {
  isActiveInvitation,
  readMockAccessData,
  writeMockAccessData,
} from '../../access/services/mockAccessData.ts'
import type { RoleDetails, WorkspaceRole } from '../types.ts'
import { RoleError } from './roleError.ts'

/** The contract the UI depends on. A backend-based implementation can replace the mock below. */
export interface RoleService {
  getRoles(workspaceId: string): Promise<WorkspaceRole[]>
  createRole(workspaceId: string, details: RoleDetails): Promise<void>
  updateRole(workspaceId: string, roleId: string, details: RoleDetails): Promise<void>
  /** Only roles that nobody uses can be deleted. */
  deleteRole(workspaceId: string, roleId: string): Promise<void>
}

const MOCK_LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 400

function simulateLatency(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS))
}

function assertNameAvailable(workspaceId: string, name: string, ownRoleId?: string) {
  const isTaken = readMockAccessData().roles.some(
    (role) =>
      role.workspaceId === workspaceId &&
      role.id !== ownRoleId &&
      role.name.toLowerCase() === name.toLowerCase(),
  )
  if (isTaken) throw new RoleError('name_taken')
}

function assertEditable(workspaceId: string, roleId: string) {
  const isProtected = readMockAccessData().roles.some(
    (role) => role.workspaceId === workspaceId && role.id === roleId && role.isProtected,
  )
  if (isProtected) throw new RoleError('protected_role')
}

export const roleService: RoleService = {
  async getRoles(workspaceId) {
    await simulateLatency()
    const { roles, members } = readMockAccessData()
    return roles
      .filter((role) => role.workspaceId === workspaceId)
      .map(({ id, name, permissions, isProtected }) => ({
        id,
        name,
        permissions,
        isProtected,
        memberCount: members.filter(
          (member) => member.workspaceId === workspaceId && member.roleId === id,
        ).length,
      }))
  },

  async createRole(workspaceId, details) {
    await simulateLatency()
    assertNameAvailable(workspaceId, details.name)
    const data = readMockAccessData()
    const role = { ...details, id: crypto.randomUUID(), workspaceId, isProtected: false }
    writeMockAccessData({ ...data, roles: [...data.roles, role] })
  },

  async updateRole(workspaceId, roleId, details) {
    await simulateLatency()
    assertEditable(workspaceId, roleId)
    assertNameAvailable(workspaceId, details.name, roleId)
    const data = readMockAccessData()
    writeMockAccessData({
      ...data,
      roles: data.roles.map((role) =>
        role.workspaceId === workspaceId && role.id === roleId ? { ...role, ...details } : role,
      ),
    })
  },

  async deleteRole(workspaceId, roleId) {
    await simulateLatency()
    assertEditable(workspaceId, roleId)
    const data = readMockAccessData()
    const usesRole = (record: { workspaceId: string; roleId: string }) =>
      record.workspaceId === workspaceId && record.roleId === roleId
    if (
      data.members.some(usesRole) ||
      data.invitations.some((invitation) => usesRole(invitation) && isActiveInvitation(invitation))
    ) {
      throw new RoleError('role_in_use')
    }
    writeMockAccessData({
      ...data,
      roles: data.roles.filter((role) => role.workspaceId !== workspaceId || role.id !== roleId),
    })
  },
}
