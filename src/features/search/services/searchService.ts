import { issueService } from '../../issue/services/issueService.ts'
import type { Issue } from '../../issue/types.ts'
import { projectService } from '../../project/services/projectService.ts'
import type { Project } from '../../project/types.ts'

export interface SearchResults {
  projects: Project[]
  issues: Issue[]
}

/** The contract the UI depends on. A backend-based implementation can replace the mock below. */
export interface SearchService {
  /**
   * Finds what contains every word of the query in its key, name or title, or description, in any
   * order and ignoring case. Exact keys come first, then matches that need no description.
   */
  search(workspaceId: string, query: string): Promise<SearchResults>
}

function findMatches<T extends { key: string; description: string }>(
  items: T[],
  query: string,
  getName: (item: T) => string,
): T[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) return []
  const containsAllWords = (text: string) => words.every((word) => text.includes(word))

  /** Lower ranks come first. */
  const getRank = (item: T): number | null => {
    const key = item.key.toLowerCase()
    const heading = `${key} ${getName(item).toLowerCase()}`
    if (words.length === 1 && words[0] === key) return 0
    if (containsAllWords(heading)) return 1
    return containsAllWords(`${heading} ${item.description.toLowerCase()}`) ? 2 : null
  }

  return items
    .flatMap((item) => {
      const rank = getRank(item)
      return rank === null ? [] : [{ item, rank }]
    })
    .sort((a, b) => a.rank - b.rank)
    .map(({ item }) => item)
}

export const searchService: SearchService = {
  async search(workspaceId, query) {
    const [projects, issues] = await Promise.all([
      projectService.getProjects(workspaceId),
      issueService.getIssues(workspaceId),
    ])
    return {
      projects: findMatches(projects, query, ({ name }) => name),
      issues: findMatches(issues, query, ({ title }) => title),
    }
  },
}
