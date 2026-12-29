import {
  findRole,
  findWorkspace,
  isActiveInvitation,
  readMockAccessData,
  redeemInvitation,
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
} from '../types.ts'
import { AuthError } from './authError.ts'

/** The contract the UI depends on. A backend-based implementation can replace the mock below. */
export interface AuthService {
  login(request: LoginRequest): Promise<AuthSession>
  getInvitation(invitationToken: string): Promise<InvitationDetails>
  acceptInvitation(request: AcceptInvitationRequest): Promise<AuthSession>
  loginWithOAuth(request: OAuthLoginRequest): Promise<AuthSession>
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

// Held in memory only, so accounts return to the demo accounts on page reload.
const accounts = new Map<string, MockAccount>(
  [MOCK_DEMO_ACCOUNT, MOCK_MANAGER_ACCOUNT, MOCK_MEMBER_ACCOUNT].map((account) => [
    account.user.email,
    { ...account },
  ]),
)
let resetEmail: string = MOCK_DEMO_ACCOUNT.user.email

function simulateLatency(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS))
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
  const account = accounts.get(email) ?? {
    user: { id: `user-${crypto.randomUUID()}`, fullName: newAccount.fullName, email },
    password: newAccount.password,
  }
  accounts.set(email, account)
  redeemInvitation(invitation, { userId: account.user.id, fullName: account.user.fullName, email })
  return createSession(account.user)
}

export const authService: AuthService = {
  async login({ email, password }) {
    await simulateLatency()
    const account = accounts.get(email.toLowerCase())
    if (!account || account.password !== password) {
      throw new AuthError('invalid_credentials')
    }
    return createSession(account.user)
  },

  async getInvitation(invitationToken) {
    await simulateLatency()
    const { email, workspaceId, roleId } = findInvitation(invitationToken)
    return {
      email,
      workspace: findWorkspace(workspaceId),
      roleName: findRole(workspaceId, roleId).name,
      hasAccount: accounts.has(email),
    }
  },

  async acceptInvitation({ invitationToken, fullName, password }) {
    await simulateLatency()
    const invitation = findInvitation(invitationToken)
    const account = accounts.get(invitation.email)
    if (account && account.password !== password) {
      throw new AuthError('invalid_credentials')
    }
    return joinWorkspace(invitation, { fullName, password })
  },

  // The provider is mocked as signed in with the invited email, or else the demo account's.
  async loginWithOAuth({ invitationToken }) {
    await simulateLatency()
    if (invitationToken === undefined) {
      return createSession(MOCK_DEMO_ACCOUNT.user)
    }
    return joinWorkspace(findInvitation(invitationToken), {
      fullName: 'Jordan Blake',
      password: crypto.randomUUID(),
    })
  },

  // Succeeds for unknown emails too, so the response never reveals who has an account.
  async requestPasswordReset({ email }) {
    await simulateLatency()
    const normalizedEmail = email.toLowerCase()
    if (accounts.has(normalizedEmail)) {
      resetEmail = normalizedEmail
    }
  },

  async resetPassword({ token, password }) {
    await simulateLatency()
    const account = accounts.get(resetEmail)
    if (token !== MOCK_RESET_TOKEN || !account) {
      throw new AuthError('invalid_reset_token')
    }
    accounts.set(resetEmail, { ...account, password })
  },
}
