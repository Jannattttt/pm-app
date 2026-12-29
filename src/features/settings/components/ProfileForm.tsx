import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { Button } from '../../../components/ui/Button.tsx'
import { FormField } from '../../../components/ui/FormField.tsx'
import { Input } from '../../../components/ui/Input.tsx'
import { PasswordInput } from '../../../components/ui/PasswordInput.tsx'
import { AuthErrorBanner } from '../../auth/components/AuthErrorBanner.tsx'
import { AuthLink } from '../../auth/components/AuthLink.tsx'
import { AuthError, type AuthErrorCode } from '../../auth/services/authError.ts'
import type { AuthUser } from '../../auth/types.ts'
import { useUpdateProfile } from '../hooks/useUpdateProfile.ts'
import {
  createProfileSchema,
  isSameEmail,
  type ProfileFormValues,
} from '../schemas/profileSchema.ts'

export function ProfileForm({ user }: { user: AuthUser }) {
  const update = useUpdateProfile(user.id)
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(createProfileSchema(user.email)),
    defaultValues: { fullName: user.fullName, email: user.email, currentPassword: '' },
  })
  const isEmailChanged = !isSameEmail(useWatch({ control, name: 'email' }), user.email)

  const serverError = (code: AuthErrorCode) =>
    update.error instanceof AuthError && update.error.code === code
      ? update.error.message
      : undefined
  const emailError = serverError('email_unavailable')
  const passwordError = serverError('incorrect_password')

  // Editing clears the result of the previous save.
  const fieldOptions = { onChange: () => !update.isIdle && update.reset() }

  const handleSave = ({ fullName, email, currentPassword }: ProfileFormValues) =>
    update.mutate(
      { fullName, email, currentPassword: isEmailChanged ? currentPassword : undefined },
      {
        onSuccess: (saved) =>
          reset({ fullName: saved.fullName, email: saved.email, currentPassword: '' }),
      },
    )

  return (
    <form noValidate className="space-y-4" onSubmit={handleSubmit(handleSave)}>
      {!emailError && !passwordError && (
        <AuthErrorBanner error={update.error} onDismiss={update.reset} />
      )}
      <fieldset disabled={update.isPending} className="space-y-4">
        <FormField label="Full Name" error={errors.fullName?.message}>
          {(controlProps) => (
            <Input
              {...controlProps}
              {...register('fullName', fieldOptions)}
              type="text"
              autoComplete="name"
            />
          )}
        </FormField>
        <FormField
          label="Work Email"
          error={errors.email?.message ?? emailError}
          hint="You use this email to sign in"
        >
          {(controlProps) => (
            <Input
              {...controlProps}
              {...register('email', fieldOptions)}
              type="email"
              autoComplete="email"
            />
          )}
        </FormField>
        {isEmailChanged && (
          <FormField
            label="Current Password"
            error={errors.currentPassword?.message ?? passwordError}
            hint="Needed to change your email"
            labelAction={<AuthLink to="/forgot-password">Forgot password?</AuthLink>}
          >
            {(controlProps) => (
              <PasswordInput
                {...controlProps}
                {...register('currentPassword', fieldOptions)}
                autoComplete="current-password"
              />
            )}
          </FormField>
        )}
      </fieldset>
      <div className="flex items-center gap-3">
        <Button type="submit" isLoading={update.isPending} loadingLabel="Saving...">
          Save changes
        </Button>
        <p role="status" className="text-xs font-medium text-emerald-700">
          {update.isSuccess && 'Profile updated'}
        </p>
      </div>
    </form>
  )
}
