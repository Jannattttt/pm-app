import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { issuesKey } from '../../issue/hooks/useIssues.ts'
import { notificationService } from '../services/notificationService.ts'
import type { Notification, SetReadRequest } from '../types.ts'

const REFRESH_INTERVAL_MS = 60_000

// Under the issues key, so names stay current and notifications about deleted items disappear.
const notificationsKey = (workspaceId: string, userId: string) => [
  ...issuesKey(workspaceId),
  'notifications',
  userId,
]

export function useNotifications(workspaceId: string, userId: string) {
  return useQuery({
    queryKey: notificationsKey(workspaceId, userId),
    queryFn: () => notificationService.getNotifications(workspaceId, userId),
    // Other people cause notifications, so they are checked for regularly.
    refetchInterval: REFRESH_INTERVAL_MS,
  })
}

/** Shows the change at once, and undoes it if saving fails. */
export function useSetNotificationsRead(workspaceId: string, userId: string) {
  const queryClient = useQueryClient()
  const queryKey = notificationsKey(workspaceId, userId)

  return useMutation({
    mutationFn: (request: SetReadRequest) => notificationService.setRead(request),
    onMutate: async ({ notificationIds, isRead }) => {
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData<Notification[]>(queryKey, (notifications) =>
        notifications?.map((notification) =>
          notificationIds.includes(notification.id) ? { ...notification, isRead } : notification,
        ),
      )
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  })
}
