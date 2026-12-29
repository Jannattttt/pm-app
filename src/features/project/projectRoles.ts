/**
 * What a person is responsible for in one project. These roles do not affect access, which comes
 * from the person's workspace role.
 */
export const PROJECT_ROLES = ['lead', 'developer', 'designer', 'qa'] as const

export type ProjectRole = (typeof PROJECT_ROLES)[number]

export const PROJECT_ROLE_LABELS: Record<ProjectRole, string> = {
  lead: 'Project Lead',
  developer: 'Developer',
  designer: 'Designer',
  qa: 'QA Engineer',
}
