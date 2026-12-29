const TEAM_ERROR_MESSAGES = {
  already_member: 'This person is already in the workspace.',
  already_invited: 'This person already has a pending invitation.',
  last_administrator:
    'A workspace needs at least one administrator. Make someone else an administrator first.',
} as const

export type TeamErrorCode = keyof typeof TEAM_ERROR_MESSAGES

export class TeamError extends Error {
  readonly code: TeamErrorCode

  constructor(code: TeamErrorCode) {
    super(TEAM_ERROR_MESSAGES[code])
    this.name = 'TeamError'
    this.code = code
  }
}
