import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useActiveWorkspaceStore } from '../../access/stores/activeWorkspaceStore.ts'
import { AuthError } from '../services/authError.ts'
import { authService } from '../services/authService.ts'
import { useSessionStore } from '../stores/sessionStore.ts'
import type {
  AcceptInvitationRequest,
  AuthSession,
  ForgotPasswordRequest,
  LoginRequest,
  OAuthLoginRequest,
  ResetPasswordRequest,
} from '../types.ts'

export function useLogin() {
  const setSession = useSessionStore((state) => state.setSession)
  return useMutation({
    mutationFn: (request: LoginRequest) => authService.login(request),
    onSuccess: (session) => setSession(session),
  })
}

const MAX_RETRIES = 3

export function useInvitation(invitationToken: string) {
  return useQuery({
    queryKey: ['invitation', invitationToken],
    queryFn: () => authService.getInvitation(invitationToken),
    // Retrying cannot make a rejected invitation valid.
    retry: (failureCount, error) => !(error instanceof AuthError) && failureCount < MAX_RETRIES,
  })
}

/** Starts the session in the joined workspace, without data cached for a previous user. */
function useStartJoinedSession() {
  const queryClient = useQueryClient()
  const setSession = useSessionStore((state) => state.setSession)
  const setActiveWorkspaceId = useActiveWorkspaceStore((state) => state.setActiveWorkspaceId)

  return (session: AuthSession, workspaceId: string) => {
    queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== 'invitation' })
    setActiveWorkspaceId(workspaceId)
    setSession(session)
  }
}

export function useAcceptInvitation(workspaceId: string) {
  const startJoinedSession = useStartJoinedSession()
  return useMutation({
    mutationFn: (request: AcceptInvitationRequest) => authService.acceptInvitation(request),
    onSuccess: (session) => startJoinedSession(session, workspaceId),
  })
}

/** Pass the invitation's workspace when joining. Omit it for a normal sign-in. */
export function useOAuthLogin(joinedWorkspaceId?: string) {
  const setSession = useSessionStore((state) => state.setSession)
  const startJoinedSession = useStartJoinedSession()
  return useMutation({
    mutationFn: (request: OAuthLoginRequest) => authService.loginWithOAuth(request),
    onSuccess: (session) =>
      joinedWorkspaceId ? startJoinedSession(session, joinedWorkspaceId) : setSession(session),
  })
}

export function useRequestPasswordReset() {
  return useMutation({
    mutationFn: (request: ForgotPasswordRequest) => authService.requestPasswordReset(request),
  })
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (request: ResetPasswordRequest) => authService.resetPassword(request),
  })
}
