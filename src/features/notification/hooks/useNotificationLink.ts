import { useIssueLink } from '../../issue/hooks/useIssueLink.ts'
import type { Notification } from '../types.ts'

/** Where a notification leads: its issue on top of the current page, or its project. */
export function useNotificationLink() {
  const { linkTo } = useIssueLink()

  return (notification: Notification) =>
    notification.kind === 'project_added'
      ? `/projects/${notification.project.id}`
      : linkTo(notification.issue.key)
}
