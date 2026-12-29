import { useParams } from 'react-router'
import { useAppShellData } from './useAppShellData.ts'

interface PlaceholderPageProps {
  title: string
  description?: string
}

/** Temporary page content. Replace each use with the feature's real page. */
export function PlaceholderPage({
  title,
  description = 'This page has not been built yet.',
}: PlaceholderPageProps) {
  return (
    <div className="space-y-1 p-4 md:p-5 lg:p-6">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
      <p className="text-sm text-slate-600">{description}</p>
    </div>
  )
}

export function ProjectPlaceholderPage() {
  const { projectId } = useParams()
  const { projects } = useAppShellData()
  const project = projects.find(({ id }) => id === projectId)

  return project ? (
    <PlaceholderPage title={project.name} />
  ) : (
    <PlaceholderPage
      title="Project not found"
      description="This project does not exist in the current workspace. Choose another from the sidebar."
    />
  )
}
