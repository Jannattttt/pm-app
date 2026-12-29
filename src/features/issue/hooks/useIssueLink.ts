import { useNavigate, useSearchParams } from 'react-router'

const ISSUE_PARAM = 'issue'

/**
 * The open issue is kept in the address, such as /issues?issue=API-12. Any page can show it on
 * top of its own content, and the address can be shared.
 */
export function useIssueLink() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  /** The current page's address with the given issue open, or none. */
  const linkTo = (issueKey: string | null) => {
    const params = new URLSearchParams(searchParams)
    if (issueKey) params.set(ISSUE_PARAM, issueKey)
    else params.delete(ISSUE_PARAM)
    return { search: params.toString() }
  }

  return {
    openIssueKey: searchParams.get(ISSUE_PARAM)?.toUpperCase() ?? null,
    linkTo,
    openIssue: (issueKey: string) => navigate(linkTo(issueKey)),
    // Rendered at once, so the drawer is gone before a deleted issue leaves the list.
    closeIssue: () => navigate(linkTo(null), { replace: true, flushSync: true }),
  }
}
