const WORKSPACE_ERROR_MESSAGES = {
  name_taken: 'You already belong to a workspace with this name.',
  only_workspace: 'This is your only workspace. Create or join another one first.',
} as const

export type WorkspaceErrorCode = keyof typeof WORKSPACE_ERROR_MESSAGES

export class WorkspaceError extends Error {
  readonly code: WorkspaceErrorCode

  constructor(code: WorkspaceErrorCode) {
    super(WORKSPACE_ERROR_MESSAGES[code])
    this.name = 'WorkspaceError'
    this.code = code
  }
}
