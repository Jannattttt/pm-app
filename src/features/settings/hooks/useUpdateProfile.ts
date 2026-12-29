import { useMutation, useQueryClient } from '@tanstack/react-query'
import { authService } from '../../auth/services/authService.ts'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import type { UpdateProfileRequest } from '../../auth/types.ts'

export function useUpdateProfile(userId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: Omit<UpdateProfileRequest, 'userId'>) =>
      authService.updateProfile({ ...request, userId }),
    onSuccess: (user) => {
      // The person may have signed out while the request was running.
      const { session, setSession } = useSessionStore.getState()
      if (session?.user.id === user.id) setSession({ ...session, user })
      // Member lists show names and emails.
      return queryClient.invalidateQueries({ queryKey: ['team'] })
    },
  })
}
