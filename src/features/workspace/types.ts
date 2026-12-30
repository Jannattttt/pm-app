export interface Workspace {
  id: string
  name: string
}

export interface CreateWorkspaceRequest {
  name: string
  /** Becomes the first administrator. The backend should take this from the session instead. */
  creatorId: string
}
