import { z } from 'zod'
import { emailSchema } from '../../../lib/emailSchema.ts'
import { fullNameSchema } from '../../auth/schemas/authSchemas.ts'

export function isSameEmail(first: string, second: string): boolean {
  return first.trim().toLowerCase() === second.trim().toLowerCase()
}

/** Asks for the current password only when the email differs from the saved one. */
export function createProfileSchema(savedEmail: string) {
  return z
    .object({ fullName: fullNameSchema, email: emailSchema, currentPassword: z.string() })
    .refine(({ email, currentPassword }) => isSameEmail(email, savedEmail) || currentPassword, {
      message: 'Enter your current password to change your email',
      path: ['currentPassword'],
    })
}

export type ProfileFormValues = z.infer<ReturnType<typeof createProfileSchema>>
