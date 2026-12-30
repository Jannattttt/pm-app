import { useQuery } from '@tanstack/react-query'
import { issuesKey } from '../../issue/hooks/useIssues.ts'
import { searchService } from '../services/searchService.ts'

export function useSearch(workspaceId: string, query: string) {
  return useQuery({
    // Under the issues key, so results also refresh when an issue or project changes.
    queryKey: [...issuesKey(workspaceId), 'search', query],
    queryFn: () => searchService.search(workspaceId, query),
    enabled: query !== '',
  })
}
