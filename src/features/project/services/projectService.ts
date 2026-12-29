import { readMockAccessData } from '../../access/services/mockAccessData.ts'
import type { CreateProjectRequest, Project, ProjectDetails, ProjectMember } from '../types.ts'
import { readMockProjects, writeMockProjects, type ProjectRecord } from './mockProjectData.ts'
import { ProjectError } from './projectError.ts'

/** The contract the UI depends on. A backend-based implementation can replace the mock below. */
export interface ProjectService {
  getProjects(workspaceId: string): Promise<Project[]>
  createProject(request: CreateProjectRequest): Promise<Project>
  updateProject(projectId: string, details: ProjectDetails): Promise<Project>
  deleteProject(projectId: string): Promise<void>
  getMembers(projectId: string): Promise<ProjectMember[]>
  /** The person must already belong to the project's workspace. */
  addMember(projectId: string, userId: string): Promise<void>
  removeMember(projectId: string, userId: string): Promise<void>
}

const MOCK_LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 400

function simulateLatency(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS))
}

function toProject({ id, key, name, description, color, memberIds }: ProjectRecord): Project {
  return { id, key, name, description, color, memberCount: memberIds.length }
}

function findProject(projectId: string): ProjectRecord {
  const project = readMockProjects().find(({ id }) => id === projectId)
  if (!project) throw new Error(`Unknown project: ${projectId}`)
  return project
}

function saveProject(changed: ProjectRecord) {
  writeMockProjects(
    readMockProjects().map((project) => (project.id === changed.id ? changed : project)),
  )
}

function assertNameAvailable(workspaceId: string, name: string, ownProjectId?: string) {
  const isTaken = readMockProjects().some(
    (project) =>
      project.workspaceId === workspaceId &&
      project.id !== ownProjectId &&
      project.name.toLowerCase() === name.toLowerCase(),
  )
  if (isTaken) throw new ProjectError('name_taken')
}

export const projectService: ProjectService = {
  async getProjects(workspaceId) {
    await simulateLatency()
    return readMockProjects()
      .filter((project) => project.workspaceId === workspaceId)
      .map(toProject)
  },

  async createProject({ creatorId, ...details }) {
    await simulateLatency()
    const { workspaceId, key, name } = details
    assertNameAvailable(workspaceId, name)
    const projects = readMockProjects()
    if (projects.some((project) => project.workspaceId === workspaceId && project.key === key)) {
      throw new ProjectError('key_taken')
    }
    const project = { ...details, id: crypto.randomUUID(), memberIds: [creatorId] }
    writeMockProjects([...projects, project])
    return toProject(project)
  },

  async updateProject(projectId, details) {
    await simulateLatency()
    const project = findProject(projectId)
    assertNameAvailable(project.workspaceId, details.name, projectId)
    const updated = { ...project, ...details }
    saveProject(updated)
    return toProject(updated)
  },

  async deleteProject(projectId) {
    await simulateLatency()
    writeMockProjects(readMockProjects().filter(({ id }) => id !== projectId))
  },

  async getMembers(projectId) {
    await simulateLatency()
    const { workspaceId, memberIds } = findProject(projectId)
    return readMockAccessData()
      .members.filter(
        (member) => member.workspaceId === workspaceId && memberIds.includes(member.userId),
      )
      .map(({ userId, fullName, email }) => ({ userId, fullName, email }))
  },

  async addMember(projectId, userId) {
    await simulateLatency()
    const project = findProject(projectId)
    saveProject({ ...project, memberIds: [...new Set([...project.memberIds, userId])] })
  },

  async removeMember(projectId, userId) {
    await simulateLatency()
    const project = findProject(projectId)
    saveProject({ ...project, memberIds: project.memberIds.filter((id) => id !== userId) })
  },
}
