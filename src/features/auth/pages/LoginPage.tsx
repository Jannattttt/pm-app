import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useLocation, useNavigate } from 'react-router'
import { Button } from '../../../components/ui/Button.tsx'
import { FormField } from '../../../components/ui/FormField.tsx'
import { Input } from '../../../components/ui/Input.tsx'
import { PasswordInput } from '../../../components/ui/PasswordInput.tsx'
import { AuthDivider } from '../components/AuthDivider.tsx'
import { AuthErrorBanner } from '../components/AuthErrorBanner.tsx'
import { AuthHeader } from '../components/AuthHeader.tsx'
import { AuthLink } from '../components/AuthLink.tsx'
import { OAuthButtons } from '../components/OAuthButtons.tsx'
import { useLogin, useOAuthLogin } from '../hooks/useAuthMutations.ts'
import { loginSchema, type LoginFormValues } from '../schemas/authSchemas.ts'
import type { OAuthProvider } from '../types.ts'

export function LoginPage() {
  const navigate = useNavigate()
  // Set when someone opened an app page while signed out, such as a shared issue link.
  const { returnTo } = (useLocation().state ?? {}) as { returnTo?: string }
  const login = useLogin()
  const oauthLogin = useOAuthLogin()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const isPending = login.isPending || oauthLogin.isPending

  const clearErrors = () => {
    login.reset()
    oauthLogin.reset()
  }

  const goToApp = () => navigate(returnTo ?? '/', { replace: true })

  const handleLogin = (values: LoginFormValues) => {
    clearErrors()
    login.mutate(values, { onSuccess: goToApp })
  }

  const handleOAuth = (provider: OAuthProvider) => {
    clearErrors()
    oauthLogin.mutate({ provider }, { onSuccess: goToApp })
  }

  return (
    <>
      <AuthHeader
        title="Welcome back"
        subtitle="Enter your credentials to access your workspace"
      />
      <OAuthButtons actionLabel="Continue with" disabled={isPending} onSelect={handleOAuth} />
      <AuthDivider label="or continue with email" />
      <AuthErrorBanner error={login.error ?? oauthLogin.error} onDismiss={clearErrors} />

      <form noValidate onSubmit={handleSubmit(handleLogin)}>
        <fieldset disabled={isPending} className="space-y-4">
          <FormField label="Work Email" error={errors.email?.message}>
            {(controlProps) => (
              <Input
                {...controlProps}
                {...register('email')}
                type="email"
                autoComplete="email"
                placeholder="name@company.com"
              />
            )}
          </FormField>
          <FormField
            label="Password"
            error={errors.password?.message}
            labelAction={<AuthLink to="/forgot-password">Forgot password?</AuthLink>}
          >
            {(controlProps) => (
              <PasswordInput
                {...controlProps}
                {...register('password')}
                autoComplete="current-password"
              />
            )}
          </FormField>
          <Button
            type="submit"
            className="w-full"
            isLoading={login.isPending}
            loadingLabel="Signing in..."
          >
            Sign in
          </Button>
        </fieldset>
      </form>

      <p className="text-center text-xs text-slate-600">
        Need an account? Ask your administrator for an invitation.
      </p>
    </>
  )
}
