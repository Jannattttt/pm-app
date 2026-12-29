const AUTH_ERROR_MESSAGES = {
  email_unavailable: 'This email already belongs to an account or a pending invitation.',
  incorrect_password: 'Incorrect password. Please try again.',
  invalid_credentials: 'Incorrect email or password. Please try again.',
  invalid_invitation: 'This invitation is invalid or has expired. Ask your administrator for a new one.',
  invalid_reset_token: 'This reset link is invalid or has expired. Request a new one.',
  oauth_failed: 'We could not sign you in with that provider. Please try again.',
} as const

export type AuthErrorCode = keyof typeof AUTH_ERROR_MESSAGES

export class AuthError extends Error {
  readonly code: AuthErrorCode

  constructor(code: AuthErrorCode) {
    super(AUTH_ERROR_MESSAGES[code])
    this.name = 'AuthError'
    this.code = code
  }
}

/** Returns a message that is safe to show, hiding details of unexpected failures. */
export function getAuthErrorMessage(error: Error): string {
  return error instanceof AuthError ? error.message : 'Something went wrong. Please try again.'
}
