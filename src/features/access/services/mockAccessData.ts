import { PERMISSIONS, type Role } from '../types.ts'

/**
 * Stand-in for the backend tables that sign-in, permissions and team management share.
 * Kept in localStorage so an invitation link also works in another tab. To start over, remove
 * the `pm-app-mock-access` item. Delete this file when the API replaces the mock services.
 */
const STORAGE_KEY = 'pm-app-mock-access'
const INVITATION_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000

/** Opens the signup page during development: /signup?token=demo-invitation-token */
export const MOCK_INVITATION_TOKEN = 'demo-invitation-token'

export interface MemberRecord {
  userId: string
  fullName: string
  email: string
  workspaceId: string
  roleId: string
}

export interface InvitationRecord {
  id: string
  token: string
  email: string
  workspaceId: string
  roleId: string
  expiresAt: string
}

export interface RoleRecord extends Role {
  workspaceId: string
}

interface WorkspaceRecord {
  id: string
  name: string
}

interface MockAccessData {
  workspaces: WorkspaceRecord[]
  roles: RoleRecord[]
  members: MemberRecord[]
  invitations: InvitationRecord[]
}

const INITIAL_WORKSPACES: WorkspaceRecord[] = [
  { id: 'ws-platform', name: 'Platform Team' },
  { id: 'ws-mobile', name: 'Mobile Team' },
]

export const ADMINISTRATOR_ROLE_ID = 'administrator'

const DEFAULT_ROLES: Role[] = [
  {
    id: ADMINISTRATOR_ROLE_ID,
    name: 'Administrator',
    permissions: PERMISSIONS,
    isProtected: true,
  },
  {
    id: 'project-manager',
    name: 'Project Manager',
    permissions: ['project:create', 'project:manage', 'issue:create'],
    isProtected: false,
  },
  { id: 'member', name: 'Member', permissions: ['issue:create'], isProtected: false },
]

function getDefaultRoles(workspaceId: string): RoleRecord[] {
  return DEFAULT_ROLES.map((role) => ({ ...role, workspaceId }))
}

const ALEX = { userId: 'user-demo', fullName: 'Alex Rivera', email: 'alex@company.com' }
const SAM = { userId: 'user-manager', fullName: 'Sam Lee', email: 'sam@company.com' }
const TAYLOR = { userId: 'user-member', fullName: 'Taylor Kim', email: 'taylor@company.com' }

const INITIAL_DATA: MockAccessData = {
  workspaces: INITIAL_WORKSPACES,
  roles: INITIAL_WORKSPACES.flatMap(({ id }) => getDefaultRoles(id)),
  members: [
    { ...ALEX, workspaceId: 'ws-platform', roleId: 'administrator' },
    { ...ALEX, workspaceId: 'ws-mobile', roleId: 'administrator' },
    { ...SAM, workspaceId: 'ws-platform', roleId: 'project-manager' },
    { ...SAM, workspaceId: 'ws-mobile', roleId: 'member' },
    { ...TAYLOR, workspaceId: 'ws-platform', roleId: 'member' },
  ],
  invitations: [
    {
      id: 'invitation-demo',
      token: MOCK_INVITATION_TOKEN,
      email: 'jordan@company.com',
      workspaceId: 'ws-platform',
      roleId: 'member',
      expiresAt: '2099-12-31T00:00:00Z',
    },
  ],
}

export function writeMockAccessData(data: MockAccessData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function readMockAccessData(): MockAccessData {
  const stored = localStorage.getItem(STORAGE_KEY)
  // Older stored data may lack newer fields, and administrators gain permissions added later.
  const data = { ...INITIAL_DATA, ...(stored && (JSON.parse(stored) as Partial<MockAccessData>)) }
  return {
    ...data,
    roles: data.roles.map((role) =>
      role.id === ADMINISTRATOR_ROLE_ID ? { ...role, permissions: PERMISSIONS } : role,
    ),
  }
}

export function findRole(workspaceId: string, roleId: string): Role {
  const role = readMockAccessData().roles.find(
    (candidate) => candidate.workspaceId === workspaceId && candidate.id === roleId,
  )
  if (!role) throw new Error(`Unknown role: ${roleId}`)
  return role
}

export function findWorkspace(workspaceId: string): WorkspaceRecord {
  const workspace = readMockAccessData().workspaces.find(({ id }) => id === workspaceId)
  if (!workspace) throw new Error(`Unknown workspace: ${workspaceId}`)
  return workspace
}

/** Adds a workspace with the default roles and its creator as administrator. */
export function addWorkspace(name: string, creatorId: string): WorkspaceRecord {
  const data = readMockAccessData()
  const creator = data.members.find(({ userId }) => userId === creatorId)
  if (!creator) throw new Error(`Unknown user: ${creatorId}`)
  const workspace = { id: `ws-${crypto.randomUUID()}`, name }
  writeMockAccessData({
    ...data,
    workspaces: [...data.workspaces, workspace],
    roles: [...data.roles, ...getDefaultRoles(workspace.id)],
    members: [
      ...data.members,
      { ...creator, workspaceId: workspace.id, roleId: ADMINISTRATOR_ROLE_ID },
    ],
  })
  return workspace
}

export function renameWorkspace(workspaceId: string, name: string) {
  const data = readMockAccessData()
  writeMockAccessData({
    ...data,
    workspaces: data.workspaces.map((workspace) =>
      workspace.id === workspaceId ? { ...workspace, name } : workspace,
    ),
  })
}

/** Removes the workspace with its roles, members and invitations. */
export function removeWorkspace(workspaceId: string) {
  const data = readMockAccessData()
  const isElsewhere = (record: { workspaceId: string }) => record.workspaceId !== workspaceId
  writeMockAccessData({
    workspaces: data.workspaces.filter(({ id }) => id !== workspaceId),
    roles: data.roles.filter(isElsewhere),
    members: data.members.filter(isElsewhere),
    invitations: data.invitations.filter(isElsewhere),
  })
}

/** Updates the person's details in every workspace they belong to. */
export function updateMemberDetails(
  userId: string,
  details: Pick<MemberRecord, 'fullName' | 'email'>,
) {
  const data = readMockAccessData()
  writeMockAccessData({
    ...data,
    members: data.members.map((member) =>
      member.userId === userId ? { ...member, ...details } : member,
    ),
  })
}

export function isActiveInvitation({ expiresAt }: InvitationRecord): boolean {
  return new Date(expiresAt).getTime() > Date.now()
}

export function addInvitation(
  details: Pick<InvitationRecord, 'email' | 'workspaceId' | 'roleId'>,
): InvitationRecord {
  const data = readMockAccessData()
  const invitation: InvitationRecord = {
    ...details,
    id: crypto.randomUUID(),
    token: crypto.randomUUID(),
    expiresAt: new Date(Date.now() + INVITATION_LIFETIME_MS).toISOString(),
  }
  writeMockAccessData({ ...data, invitations: [...data.invitations, invitation] })
  return invitation
}

export function removeInvitation(invitationId: string) {
  const data = readMockAccessData()
  writeMockAccessData({
    ...data,
    invitations: data.invitations.filter(({ id }) => id !== invitationId),
  })
}

/** Uses up the invitation and gives the person its role. */
export function redeemInvitation(
  { id, workspaceId, roleId }: InvitationRecord,
  user: Pick<MemberRecord, 'userId' | 'fullName' | 'email'>,
) {
  const data = readMockAccessData()
  writeMockAccessData({
    ...data,
    members: [...data.members, { ...user, workspaceId, roleId }],
    invitations: data.invitations.filter((invitation) => invitation.id !== id),
  })
}
