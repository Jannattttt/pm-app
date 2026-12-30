import { z } from 'zod'
import { PROJECT_COLORS } from '../../../lib/projectColors.ts'
import { PROJECT_ROLES } from '../projectRoles.ts'
import { PROJECT_STATUSES } from '../projectStatuses.ts'

const NAME_MAX_LENGTH = 50
const DESCRIPTION_MAX_LENGTH = 160

export const projectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Project name is required')
    .max(NAME_MAX_LENGTH, `Use ${NAME_MAX_LENGTH} characters or fewer`),
  key: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z][A-Z0-9]{1,4}$/, 'Use 2 to 5 letters or numbers, starting with a letter'),
  description: z
    .string()
    .trim()
    .max(DESCRIPTION_MAX_LENGTH, `Use ${DESCRIPTION_MAX_LENGTH} characters or fewer`),
  color: z.enum(PROJECT_COLORS),
  status: z.enum(PROJECT_STATUSES),
})

export const addMemberSchema = z.object({
  userId: z.string().min(1, 'Choose a person'),
  // Empty until a role is chosen.
  role: z.literal(['', ...PROJECT_ROLES]).pipe(z.enum(PROJECT_ROLES, 'Choose a role')),
})

export type ProjectFormValues = z.infer<typeof projectSchema>
export type AddMemberFormValues = z.infer<typeof addMemberSchema>
export type AddMemberFormInput = z.input<typeof addMemberSchema>
