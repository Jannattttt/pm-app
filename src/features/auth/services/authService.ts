import {
  findRole,
  findWorkspace,
  isActiveInvitation,
  readMockAccessData,
  redeemInvitation,
  updateMemberDetails,
  type InvitationRecord,
} from '../../access/services/mockAccessData.ts'
import type {
  AcceptInvitationRequest,
  AuthSession,
  AuthUser,
  ForgotPasswordRequest,
  InvitationDetails,
  LoginRequest,
  OAuthLoginRequest,
  ResetPasswordRequest,
  UpdateProfileRequest,
} from '../types.ts'
import { AuthError } from './authError.ts'

/** The contract the UI depends on. A backend-based implementation can replace the mock below. */
export interface AuthService {
  login(request: LoginRequest): Promise<AuthSession>
  getInvitation(invitationToken: string): Promise<InvitationDetails>
  acceptInvitation(request: AcceptInvitationRequest): Promise<AuthSession>
  loginWithOAuth(request: OAuthLoginRequest): Promise<AuthSession>
  /** Changing the email also needs the current password. */
  updateProfile(request: UpdateProfileRequest): Promise<AuthUser>
  requestPasswordReset(request: ForgotPasswordRequest): Promise<void>
  resetPassword(request: ResetPasswordRequest): Promise<void>
}

interface MockAccount {
  user: AuthUser
  password: string
}

const MOCK_LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 600

/** Opens the reset page during development: /reset-password?token=demo-reset-token */
export const MOCK_RESET_TOKEN = 'demo-reset-token'

export const MOCK_DEMO_ACCOUNT = {
  user: { id: 'user-demo', fullName: 'Alex Rivera', email: 'alex@company.com' },
  password: 'password123',
} as const satisfies MockAccount

/** Colleagues with other roles, for checking permissions. */
export const MOCK_MANAGER_ACCOUNT = {
  user: { id: 'user-manager', fullName: 'Sam Lee', email: 'sam@company.com' },
  password: 'password123',
} as const satisfies MockAccount

export const MOCK_MEMBER_ACCOUNT = {
  user: { id: 'user-member', fullName: 'Taylor Kim', email: 'taylor@company.com' },
  password: 'password123',
} as const satisfies MockAccount

// Passwords by user ID. Held in memory only, so they are never stored and return to the demo
// passwords on page reload. Names and emails come from the shared mock data.
const passwords = new Map<string, string>(
  [MOCK_DEMO_ACCOUNT, MOCK_MANAGER_ACCOUNT, MOCK_MEMBER_ACCOUNT].map(({ user, password }) => [
    user.id,
    password,
  ]),
)
let resetUserId: string = MOCK_DEMO_ACCOUNT.user.id

function simulateLatency(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS))
}

function findUser(field: 'userId' | 'email', value: string): AuthUser | undefined {
  const member = readMockAccessData().members.find((candidate) => candidate[field] === value)
  return member && { id: member.userId, fullName: member.fullName, email: member.email }
}

function createSession(user: AuthUser): AuthSession {
  return { user, accessToken: `mock-token-${user.id}` }
}

function findInvitation(token: string): InvitationRecord {
  const invitation = readMockAccessData().invitations.find(
    (candidate) => candidate.token === token && isActiveInvitation(candidate),
  )
  if (!invitation) {
    throw new AuthError('invalid_invitation')
  }
  return invitation
}

/** Adds the user to the workspace, creating their account first if they have none. */
function joinWorkspace(
  invitation: InvitationRecord,
  newAccount: { fullName: string; password: string },
): AuthSession {
  const { email } = invitation
  let user = findUser('email', email)
  if (!user) {
    user = { id: `user-${crypto.randomUUID()}`, fullName: newAccount.fullName, email }
    passwords.set(user.id, newAccount.password)
  }
  redeemInvitation(invitation, { userId: user.id, fullName: user.fullName, email })
  return createSession(user)
}

export const authService: AuthService = {
  async login({ email, password }) {
    await simulateLatency()
    const user = findUser('email', email.toLowerCase())
    if (!user || passwords.get(user.id) !== password) {
      throw new AuthError('invalid_credentials')
    }
    return createSession(user)
  },

  async getInvitation(invitationToken) {
    await simulateLatency()
    const { email, workspaceId, roleId } = findInvitation(invitationToken)
    return {
      email,
      workspace: findWorkspace(workspaceId),
      roleName: findRole(workspaceId, roleId).name,
      hasAccount: findUser('email', email) !== undefined,
    }
  },

  async acceptInvitation({ invitationToken, fullName, password }) {
    await simulateLatency()
    const invitation = findInvitation(invitationToken)
    const user = findUser('email', invitation.email)
    if (user && passwords.get(user.id) !== password) {
      throw new AuthError('invalid_credentials')
    }
    return joinWorkspace(invitation, { fullName, password })
  },

  // The provider is mocked as signed in with the invited email, or else the demo account's.
  async loginWithOAuth({ invitationToken }) {
    await simulateLatency()
    if (invitationToken === undefined) {
      return createSession(findUser('userId', MOCK_DEMO_ACCOUNT.user.id) ?? MOCK_DEMO_ACCOUNT.user)
    }
    return joinWorkspace(findInvitation(invitationToken), {
      fullName: 'Jordan Blake',
      password: crypto.randomUUID(),
    })
  },

  async updateProfile({ userId, fullName, email, currentPassword }) {
    await simulateLatency()
    const user = findUser('userId', userId)
    if (!user) throw new Error(`Unknown user: ${userId}`)

    const normalizedEmail = email.toLowerCase()
    if (normalizedEmail !== user.email) {
      if (passwords.get(userId) !== currentPassword) {
        throw new AuthError('incorrect_password')
      }
      const isInvited = readMockAccessData().invitations.some(
        (invitation) => invitation.email === normalizedEmail && isActiveInvitation(invitation),
      )
      if (isInvited || findUser('email', normalizedEmail)) {
        throw new AuthError('email_unavailable')
      }
    }
    updateMemberDetails(userId, { fullName, email: normalizedEmail })
    return { ...user, fullName, email: normalizedEmail }
  },

  // Succeeds for unknown emails too, so the response never reveals who has an account.
  async requestPasswordReset({ email }) {
    await simulateLatency()
    resetUserId = findUser('email', email.toLowerCase())?.id ?? resetUserId
  },

  async resetPassword({ token, password }) {
    await simulateLatency()
    if (token !== MOCK_RESET_TOKEN) {
      throw new AuthError('invalid_reset_token')
    }
    passwords.set(resetUserId, password)
  },
}
