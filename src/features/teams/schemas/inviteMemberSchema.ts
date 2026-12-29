import { z } from 'zod'
import { emailSchema } from '../../../lib/emailSchema.ts'

export const inviteMemberSchema = z.object({
  email: emailSchema,
  roleId: z.string('Choose a role').min(1, 'Choose a role'),
})

export type InviteMemberFormValues = z.infer<typeof inviteMemberSchema>
