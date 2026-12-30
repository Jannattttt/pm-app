import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { issueService } from '../services/issueService.ts'
import type { CreateIssueRequest, Issue, IssueDetails } from '../types.ts'

// Under the projects key, so issues also refresh when a project is renamed or deleted.
export const issuesKey = (workspaceId: string) => ['projects', workspaceId, 'issues']

export function useIssues(workspaceId: string) {
  return useQuery({
    queryKey: issuesKey(workspaceId),
    queryFn: () => issueService.getIssues(workspaceId),
  })
}

export function useCreateIssue(workspaceId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CreateIssueRequest) => issueService.createIssue(request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: issuesKey(workspaceId) }),
  })
}

export function useUpdateIssue(workspaceId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ issueId, changes }: { issueId: string; changes: Partial<IssueDetails> }) =>
      issueService.updateIssue(issueId, changes),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: issuesKey(workspaceId) }),
  })
}

/** Runs `closeIssue` before the issue disappears, so its drawer never shows "not found". */
export function useDeleteIssue(
  workspaceId: string,
  issueId: string,
  closeIssue: () => void | Promise<void>,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => issueService.deleteIssue(issueId),
    onSuccess: async () => {
      await closeIssue()
      queryClient.setQueryData<Issue[]>(issuesKey(workspaceId), (issues) =>
        issues?.filter(({ id }) => id !== issueId),
      )
      await queryClient.invalidateQueries({ queryKey: issuesKey(workspaceId) })
    },
  })
}
