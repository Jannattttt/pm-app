import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useNavigate, useSearchParams } from 'react-router'
import { Button } from '../../../components/ui/Button.tsx'
import { FormField } from '../../../components/ui/FormField.tsx'
import { Input } from '../../../components/ui/Input.tsx'
import { PasswordInput } from '../../../components/ui/PasswordInput.tsx'
import { AuthDivider } from '../components/AuthDivider.tsx'
import { AuthErrorBanner } from '../components/AuthErrorBanner.tsx'
import { AuthHeader } from '../components/AuthHeader.tsx'
import { AuthLink } from '../components/AuthLink.tsx'
import { BackToSignInLink } from '../components/BackToSignInLink.tsx'
import { OAuthButtons } from '../components/OAuthButtons.tsx'
import { useAcceptInvitation, useInvitation, useOAuthLogin } from '../hooks/useAuthMutations.ts'
import {
  joinSchema,
  PASSWORD_MIN_LENGTH,
  signupSchema,
  type SignupFormValues,
} from '../schemas/authSchemas.ts'
import { AuthError, getAuthErrorMessage } from '../services/authError.ts'
import type { InvitationDetails, OAuthProvider } from '../types.ts'

/** Accounts can only be created from an invitation link, which carries the token. */
export function SignupPage() {
  const [searchParams] = useSearchParams()
  const invitationToken = searchParams.get('token')

  return invitationToken ? (
    <InvitationLoader invitationToken={invitationToken} />
  ) : (
    <>
      <AuthHeader
        title="You need an invitation"
        subtitle="Ask your administrator to invite you, then open the invitation link they send you."
      />
      <BackToSignInLink />
    </>
  )
}

function InvitationLoader({ invitationToken }: { invitationToken: string }) {
  const { data: invitation, error, refetch } = useInvitation(invitationToken)

  if (invitation) {
    return <AcceptInvitation invitationToken={invitationToken} invitation={invitation} />
  }
  if (error) {
    return (
      <>
        <AuthHeader title="We can't open this invitation" subtitle={getAuthErrorMessage(error)} />
        {!(error instanceof AuthError) && (
          <Button onClick={() => void refetch()}>Try again</Button>
        )}
        <div>
          <BackToSignInLink />
        </div>
      </>
    )
  }
  return (
    <div role="status" className="space-y-4">
      <span className="sr-only">Loading your invitation</span>
      <div className="h-8 w-2/3 animate-pulse rounded-md bg-slate-100" />
      <div className="h-9 animate-pulse rounded-md bg-slate-100" />
      <div className="h-9 animate-pulse rounded-md bg-slate-100" />
    </div>
  )
}

interface AcceptInvitationProps {
  invitationToken: string
  invitation: InvitationDetails
}

/** Creates an account for a new person, or signs in someone who already has one. */
function AcceptInvitation({ invitationToken, invitation }: AcceptInvitationProps) {
  const { email, workspace, roleName, hasAccount } = invitation
  const navigate = useNavigate()
  const accept = useAcceptInvitation(workspace.id)
  const oauthLogin = useOAuthLogin(workspace.id)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(hasAccount ? joinSchema : signupSchema),
    defaultValues: { fullName: '', password: '' },
  })

  const isPending = accept.isPending || oauthLogin.isPending

  const clearErrors = () => {
    accept.reset()
    oauthLogin.reset()
  }

  const goToApp = () => navigate('/', { replace: true })

  const handleAccept = (values: SignupFormValues) => {
    clearErrors()
    accept.mutate({ ...values, invitationToken }, { onSuccess: goToApp })
  }

  const handleOAuth = (provider: OAuthProvider) => {
    clearErrors()
    oauthLogin.mutate({ provider, invitationToken }, { onSuccess: goToApp })
  }

  return (
    <>
      <AuthHeader
        title={`Join ${workspace.name}`}
        subtitle={
          hasAccount
            ? `Sign in to join as ${roleName}`
            : `Create your account to join as ${roleName}`
        }
      />
      <OAuthButtons
        actionLabel={hasAccount ? 'Continue with' : 'Sign up with'}
        disabled={isPending}
        onSelect={handleOAuth}
      />
      <AuthDivider label={hasAccount ? 'or continue with email' : 'or register with email'} />
      <AuthErrorBanner error={accept.error ?? oauthLogin.error} onDismiss={clearErrors} />

      <form noValidate onSubmit={handleSubmit(handleAccept)}>
        <fieldset disabled={isPending} className="space-y-4">
          <FormField label="Work Email" hint="Your invitation is for this email address">
            {(controlProps) => (
              <Input
                {...controlProps}
                type="email"
                value={email}
                readOnly
                autoComplete="username"
                className="read-only:bg-slate-50"
              />
            )}
          </FormField>
          {!hasAccount && (
            <FormField label="Full Name" error={errors.fullName?.message}>
              {(controlProps) => (
                <Input
                  {...controlProps}
                  {...register('fullName')}
                  type="text"
                  autoComplete="name"
                  placeholder="Alex Rivera"
                />
              )}
            </FormField>
          )}
          <FormField
            label="Password"
            error={errors.password?.message}
            hint={hasAccount ? undefined : `Minimum ${PASSWORD_MIN_LENGTH} characters`}
            labelAction={
              hasAccount && <AuthLink to="/forgot-password">Forgot password?</AuthLink>
            }
          >
            {(controlProps) => (
              <PasswordInput
                {...controlProps}
                {...register('password')}
                autoComplete={hasAccount ? 'current-password' : 'new-password'}
              />
            )}
          </FormField>
          <Button
            type="submit"
            className="w-full"
            isLoading={accept.isPending}
            loadingLabel={hasAccount ? 'Joining...' : 'Creating account...'}
          >
            {hasAccount ? 'Sign in and join' : 'Create account'}
          </Button>
        </fieldset>
      </form>

      <BackToSignInLink />
    </>
  )
}
