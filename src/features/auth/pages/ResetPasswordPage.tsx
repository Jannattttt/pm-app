import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useSearchParams } from 'react-router'
import { Button } from '../../../components/ui/Button.tsx'
import { FormField } from '../../../components/ui/FormField.tsx'
import { PasswordInput } from '../../../components/ui/PasswordInput.tsx'
import { AuthErrorBanner } from '../components/AuthErrorBanner.tsx'
import { AuthHeader } from '../components/AuthHeader.tsx'
import { AuthLink } from '../components/AuthLink.tsx'
import { AuthSuccessNotice } from '../components/AuthSuccessNotice.tsx'
import { BackToSignInLink } from '../components/BackToSignInLink.tsx'
import { useResetPassword } from '../hooks/useAuthMutations.ts'
import {
  PASSWORD_MIN_LENGTH,
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from '../schemas/authSchemas.ts'

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  // A missing token is submitted as empty, so the service rejects it like any invalid token.
  const token = searchParams.get('token') ?? ''
  const resetPassword = useResetPassword()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  })

  return (
    <>
      <AuthHeader title="Set a new password" subtitle="Choose a new password for your account" />

      {resetPassword.isSuccess ? (
        <AuthSuccessNotice>
          Your password has been reset. You can now sign in with your new password.
        </AuthSuccessNotice>
      ) : (
        <>
          <AuthErrorBanner error={resetPassword.error} onDismiss={resetPassword.reset} />
          <form
            noValidate
            onSubmit={handleSubmit(({ password }) => resetPassword.mutate({ token, password }))}
          >
            <fieldset disabled={resetPassword.isPending} className="space-y-4">
              <FormField
                label="New Password"
                error={errors.password?.message}
                hint={`Minimum ${PASSWORD_MIN_LENGTH} characters`}
              >
                {(controlProps) => (
                  <PasswordInput
                    {...controlProps}
                    {...register('password')}
                    autoComplete="new-password"
                  />
                )}
              </FormField>
              <FormField label="Confirm Password" error={errors.confirmPassword?.message}>
                {(controlProps) => (
                  <PasswordInput
                    {...controlProps}
                    {...register('confirmPassword')}
                    autoComplete="new-password"
                  />
                )}
              </FormField>
              <Button
                type="submit"
                className="w-full"
                isLoading={resetPassword.isPending}
                loadingLabel="Resetting password..."
              >
                Reset password
              </Button>
            </fieldset>
          </form>
        </>
      )}

      <div className="flex items-center justify-between gap-2">
        <BackToSignInLink />
        {!resetPassword.isSuccess && (
          <AuthLink to="/forgot-password">Request a new link</AuthLink>
        )}
      </div>
    </>
  )
}
