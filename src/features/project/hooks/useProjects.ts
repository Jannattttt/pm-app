import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { projectService } from '../services/projectService.ts'
import type {
  CreateProjectRequest,
  Project,
  ProjectAssignment,
  ProjectDetails,
} from '../types.ts'

const projectsKey = (workspaceId: string) => ['projects', workspaceId]

// Under the team key, so member lists also refresh when people's details change.
const membersKey = (workspaceId: string, projectId: string) => [
  'team',
  workspaceId,
  'project',
  projectId,
]

export function useProjects(workspaceId: string) {
  return useQuery({
    queryKey: projectsKey(workspaceId),
    queryFn: () => projectService.getProjects(workspaceId),
  })
}

export function useCreateProject(workspaceId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: Omit<CreateProjectRequest, 'workspaceId'>) =>
      projectService.createProject({ ...request, workspaceId }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: projectsKey(workspaceId) }),
  })
}

export function useUpdateProject(workspaceId: string, projectId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (details: ProjectDetails) => projectService.updateProject(projectId, details),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: projectsKey(workspaceId) }),
  })
}

/** Runs `leaveProject` before the project disappears, so its page never shows "not found". */
export function useDeleteProject(
  workspaceId: string,
  projectId: string,
  leaveProject: () => void | Promise<void>,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => projectService.deleteProject(projectId),
    onSuccess: async () => {
      await leaveProject()
      queryClient.setQueryData<Project[]>(projectsKey(workspaceId), (projects) =>
        projects?.filter(({ id }) => id !== projectId),
      )
      await queryClient.invalidateQueries({ queryKey: projectsKey(workspaceId) })
    },
  })
}

export function useProjectMembers(workspaceId: string, projectId: string) {
  return useQuery({
    queryKey: membersKey(workspaceId, projectId),
    queryFn: () => projectService.getMembers(projectId),
    // Forms use this before a project is chosen.
    enabled: projectId !== '',
  })
}

function useRefreshMembers(workspaceId: string, projectId: string) {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: membersKey(workspaceId, projectId) }),
      queryClient.invalidateQueries({ queryKey: projectsKey(workspaceId) }),
    ])
}

export function useAddProjectMember(workspaceId: string, projectId: string) {
  return useMutation({
    mutationFn: (assignment: ProjectAssignment) => projectService.addMember(projectId, assignment),
    onSuccess: useRefreshMembers(workspaceId, projectId),
  })
}

export function useChangeProjectRole(workspaceId: string, projectId: string) {
  return useMutation({
    mutationFn: (assignment: ProjectAssignment) =>
      projectService.changeMemberRole(projectId, assignment),
    onSuccess: useRefreshMembers(workspaceId, projectId),
  })
}

export function useRemoveProjectMember(workspaceId: string, projectId: string) {
  return useMutation({
    mutationFn: (userId: string) => projectService.removeMember(projectId, userId),
    onSuccess: useRefreshMembers(workspaceId, projectId),
  })
}
