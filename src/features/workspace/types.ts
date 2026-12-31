export interface Workspace {
  id: string
  name: string
}

/** The backend should take the person who makes each request from the session instead. */
export interface CreateWorkspaceRequest {
  name: string
  /** Becomes the first administrator. */
  creatorId: string
}

export interface RenameWorkspaceRequest {
  workspaceId: string
  name: string
  userId: string
}

export interface DeleteWorkspaceRequest {
  workspaceId: string
  userId: string
}
