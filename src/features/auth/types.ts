export interface AuthUser {
  id: string
  fullName: string
  email: string
}

export interface AuthSession {
  user: AuthUser
  accessToken: string
}

export type OAuthProvider = 'github' | 'google'

export interface LoginRequest {
  email: string
  password: string
}

export interface OAuthLoginRequest {
  provider: OAuthProvider
  /** Accepts an invitation. Omit to sign in to an existing account. */
  invitationToken?: string
}

/** What an invitation offers, shown before it is accepted. */
export interface InvitationDetails {
  email: string
  workspace: { id: string; name: string }
  roleName: string
  /** The invited person signs in instead of creating an account. */
  hasAccount: boolean
}

export interface AcceptInvitationRequest {
  invitationToken: string
  /** Ignored when the invited person already has an account. */
  fullName: string
  password: string
}

export interface UpdateProfileRequest {
  /** The backend should take this from the session instead. */
  userId: string
  fullName: string
  email: string
  /** Required when the email changes. */
  currentPassword?: string
}

export interface ForgotPasswordRequest {
  email: string
}

export interface ResetPasswordRequest {
  token: string
  password: string
}
