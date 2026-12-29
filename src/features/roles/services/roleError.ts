const ROLE_ERROR_MESSAGES = {
  name_taken: 'Another role already has this name.',
  role_in_use: 'People or pending invitations still use this role. Give them another role first.',
  protected_role: 'This role cannot be changed.',
} as const

export type RoleErrorCode = keyof typeof ROLE_ERROR_MESSAGES

export class RoleError extends Error {
  readonly code: RoleErrorCode

  constructor(code: RoleErrorCode) {
    super(ROLE_ERROR_MESSAGES[code])
    this.name = 'RoleError'
    this.code = code
  }
}
