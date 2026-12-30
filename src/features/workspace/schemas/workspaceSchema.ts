import { z } from 'zod'

const NAME_MAX_LENGTH = 50

export const workspaceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Workspace name is required')
    .max(NAME_MAX_LENGTH, `Use ${NAME_MAX_LENGTH} characters or fewer`),
})

export type WorkspaceFormValues = z.infer<typeof workspaceSchema>
