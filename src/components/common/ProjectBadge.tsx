import { PROJECT_COLOR_CLASSES, type ProjectColor } from '../../lib/projectColors.ts'

const SIZE_CLASSES = {
  small: 'h-5 w-5 rounded text-[10px]',
  large: 'h-8 w-8 rounded-md text-sm',
} as const

interface ProjectBadgeProps {
  project: { name: string; color: ProjectColor }
  size?: keyof typeof SIZE_CLASSES
}

/** Coloured initial shown beside a project's name. */
export function ProjectBadge({ project, size = 'small' }: ProjectBadgeProps) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center font-bold text-white ${SIZE_CLASSES[size]} ${PROJECT_COLOR_CLASSES[project.color]}`}
    >
      {project.name.charAt(0).toUpperCase()}
    </span>
  )
}
