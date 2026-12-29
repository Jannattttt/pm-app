import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '../../../components/ui/Button.tsx'
import { FormField } from '../../../components/ui/FormField.tsx'
import { Input } from '../../../components/ui/Input.tsx'
import { AuthErrorBanner } from '../components/AuthErrorBanner.tsx'
import { AuthHeader } from '../components/AuthHeader.tsx'
import { AuthSuccessNotice } from '../components/AuthSuccessNotice.tsx'
import { BackToSignInLink } from '../components/BackToSignInLink.tsx'
import { useRequestPasswordReset } from '../hooks/useAuthMutations.ts'
import { forgotPasswordSchema, type ForgotPasswordFormValues } from '../schemas/authSchemas.ts'

export function ForgotPasswordPage() {
  const requestReset = useRequestPasswordReset()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  })

  return (
    <>
      <AuthHeader
        title="Forgot your password?"
        subtitle="Enter your email and we'll send you a link to reset it"
      />

      {requestReset.isSuccess ? (
        <AuthSuccessNotice>
          If an account exists for{' '}
          <span className="font-medium break-words">{requestReset.variables.email}</span>, a reset
          link has been sent. Check your inbox.
        </AuthSuccessNotice>
      ) : (
        <>
          <AuthErrorBanner error={requestReset.error} onDismiss={requestReset.reset} />
          <form noValidate onSubmit={handleSubmit((values) => requestReset.mutate(values))}>
            <fieldset disabled={requestReset.isPending} className="space-y-4">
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
              <Button
                type="submit"
                className="w-full"
                isLoading={requestReset.isPending}
                loadingLabel="Sending link..."
              >
                Send reset link
              </Button>
            </fieldset>
          </form>
        </>
      )}

      <BackToSignInLink />
    </>
  )
}
