import {
  addInvitation,
  ADMINISTRATOR_ROLE_ID,
  findRole,
  isActiveInvitation,
  readMockAccessData,
  removeInvitation,
  writeMockAccessData,
  type InvitationRecord,
} from '../../access/services/mockAccessData.ts'
import type {
  ChangeMemberRoleRequest,
  Invitation,
  InviteMemberRequest,
  WorkspaceMember,
} from '../types.ts'
import { TeamError } from './teamError.ts'

/** The contract the UI depends on. A backend-based implementation can replace the mock below. */
export interface TeamService {
  getMembers(workspaceId: string): Promise<WorkspaceMember[]>
  /** Fails if it would leave the workspace without an administrator. */
  changeMemberRole(request: ChangeMemberRoleRequest): Promise<void>
  getInvitations(workspaceId: string): Promise<Invitation[]>
  /** Creates an invitation. The backend also emails the link to the invited person. */
  inviteMember(request: InviteMemberRequest): Promise<Invitation>
  revokeInvitation(invitationId: string): Promise<void>
}

const MOCK_LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 400

function simulateLatency(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS))
}

function toInvitation({
  id,
  email,
  token,
  workspaceId,
  roleId,
  expiresAt,
}: InvitationRecord): Invitation {
  const { name } = findRole(workspaceId, roleId)
  return { id, email, token, expiresAt, role: { id: roleId, name } }
}

function activeInvitations(workspaceId: string): InvitationRecord[] {
  return readMockAccessData().invitations.filter(
    (invitation) => invitation.workspaceId === workspaceId && isActiveInvitation(invitation),
  )
}

export const teamService: TeamService = {
  async getMembers(workspaceId) {
    await simulateLatency()
    return readMockAccessData()
      .members.filter((member) => member.workspaceId === workspaceId)
      .map(({ userId, fullName, email, roleId }) => ({
        userId,
        fullName,
        email,
        role: findRole(workspaceId, roleId),
      }))
  },

  async changeMemberRole({ workspaceId, userId, roleId }) {
    await simulateLatency()
    const data = readMockAccessData()
    const members = data.members.map((member) =>
      member.workspaceId === workspaceId && member.userId === userId
        ? { ...member, roleId: findRole(workspaceId, roleId).id }
        : member,
    )
    const hasAdministrator = members.some(
      (member) => member.workspaceId === workspaceId && member.roleId === ADMINISTRATOR_ROLE_ID,
    )
    if (!hasAdministrator) {
      throw new TeamError('last_administrator')
    }
    writeMockAccessData({ ...data, members })
  },

  async getInvitations(workspaceId) {
    await simulateLatency()
    return activeInvitations(workspaceId).map(toInvitation)
  },

  async inviteMember({ workspaceId, email, roleId }) {
    await simulateLatency()
    const normalizedEmail = email.toLowerCase()
    const isInvitee = (person: { email: string }) => person.email === normalizedEmail

    if (
      readMockAccessData().members.some(
        (member) => member.workspaceId === workspaceId && isInvitee(member),
      )
    ) {
      throw new TeamError('already_member')
    }
    if (activeInvitations(workspaceId).some(isInvitee)) {
      throw new TeamError('already_invited')
    }
    return toInvitation(addInvitation({ workspaceId, email: normalizedEmail, roleId }))
  },

  async revokeInvitation(invitationId) {
    await simulateLatency()
    removeInvitation(invitationId)
  },
}
