const PROJECT_ERROR_MESSAGES = {
  name_taken: 'Another project already has this name.',
  key_taken: 'Another project already uses this key.',
} as const

export type ProjectErrorCode = keyof typeof PROJECT_ERROR_MESSAGES

export class ProjectError extends Error {
  readonly code: ProjectErrorCode

  constructor(code: ProjectErrorCode) {
    super(PROJECT_ERROR_MESSAGES[code])
    this.name = 'ProjectError'
    this.code = code
  }
}
