import { z } from 'zod'
import { PERMISSIONS } from '../../access/types.ts'

const ROLE_NAME_MAX_LENGTH = 40

export const roleSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Role name is required')
    .max(ROLE_NAME_MAX_LENGTH, `Use ${ROLE_NAME_MAX_LENGTH} characters or fewer`),
  permissions: z.array(z.enum(PERMISSIONS)),
})

export type RoleFormValues = z.infer<typeof roleSchema>
