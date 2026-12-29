import { z } from 'zod'
import { ISSUE_PRIORITIES, ISSUE_STATUSES, ISSUE_TYPES } from '../issueOptions.ts'

const TITLE_MAX_LENGTH = 120
const DESCRIPTION_MAX_LENGTH = 5000

export const issueTextSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(TITLE_MAX_LENGTH, `Use ${TITLE_MAX_LENGTH} characters or fewer`),
  description: z
    .string()
    .trim()
    .max(DESCRIPTION_MAX_LENGTH, `Use ${DESCRIPTION_MAX_LENGTH} characters or fewer`),
})

export const createIssueSchema = issueTextSchema.extend({
  projectId: z.string().min(1, 'Choose a project'),
  type: z.enum(ISSUE_TYPES),
  status: z.enum(ISSUE_STATUSES),
  priority: z.enum(ISSUE_PRIORITIES),
  /** Empty when nobody is assigned. */
  assigneeId: z.string(),
})

export type IssueTextFormValues = z.infer<typeof issueTextSchema>
export type CreateIssueFormValues = z.infer<typeof createIssueSchema>
