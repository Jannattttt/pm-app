import { ISSUE_STATUS_LABELS } from '../issue/issueOptions.ts'
import type { Notification } from './types.ts'

export function getNotificationMessage(notification: Notification): string {
  const { actor, project } = notification
  switch (notification.kind) {
    case 'issue_assigned': {
      const { key, title } = notification.issue
      return `${actor.fullName} assigned you ${key}: ${title}`
    }
    case 'issue_status_changed': {
      const { key, title } = notification.issue
      return `${actor.fullName} moved ${key} to ${ISSUE_STATUS_LABELS[notification.status]}: ${title}`
    }
    case 'project_added':
      return `${actor.fullName} added you to ${project.name}`
  }
}
