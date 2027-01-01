import { useQueryClient } from '@tanstack/react-query'
import { lazy, Suspense, useEffect, useState } from 'react'
import { useMatches, useNavigate, useSearchParams } from 'react-router'
import { AppLayout } from '../../components/layouts/AppLayout.tsx'
import type { UserProfile } from '../../components/layouts/types.ts'
import { AccessProvider } from '../../features/access/components/AccessProvider.tsx'
import { useAccess } from '../../features/access/hooks/useAccess.ts'
import { useActiveWorkspaceStore } from '../../features/access/stores/activeWorkspaceStore.ts'
import { useSessionStore } from '../../features/auth/stores/sessionStore.ts'
import { useIssueLink } from '../../features/issue/hooks/useIssueLink.ts'
import { appModules, preloadApp } from './lazyModules.ts'
import type { AppRouteHandle } from './routeHandle.ts'
import { useAppShellData } from './useAppShellData.ts'

const IssueDrawer = lazy(appModules.issueDrawer)
const CreateIssueDialog = lazy(appModules.createIssueDialog)
const CreateProjectDialog = lazy(appModules.createProjectDialog)
const CreateWorkspaceDialog = lazy(appModules.createWorkspaceDialog)

/** Loads the signed-in user's access before showing any part of the app. */
export function AppShell() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const currentUser = useSessionStore((state) => state.session?.user)
  const setSession = useSessionStore((state) => state.setSession)
  const setActiveWorkspaceId = useActiveWorkspaceStore((state) => state.setActiveWorkspaceId)

  // Starts while the user's access is loading, so the two downloads overlap.
  useEffect(preloadApp, [])

  if (!currentUser) return null

  const handleSignOut = async () => {
    // Leaves first, so the next person to sign in is not returned to this page.
    await navigate('/login', { replace: true, flushSync: true })
    setSession(null)
    setActiveWorkspaceId(null)
    queryClient.clear()
  }

  return (
    <AccessProvider userId={currentUser.id} onSignOut={() => void handleSignOut()}>
      <AppShellContent currentUser={currentUser} onSignOut={() => void handleSignOut()} />
    </AccessProvider>
  )
}

interface AppShellContentProps {
  currentUser: UserProfile
  onSignOut: () => void
}

/** Connects workspace data, permissions and navigation to the presentational app layout. */
function AppShellContent({ currentUser, onSignOut }: AppShellContentProps) {
  const navigate = useNavigate()
  const { can } = useAccess()
  const currentMatch = useMatches().at(-1)
  const [searchParams] = useSearchParams()
  const setActiveWorkspaceId = useActiveWorkspaceStore((state) => state.setActiveWorkspaceId)
  const shellData = useAppShellData(currentUser.id)
  const { openIssueKey, closeIssue } = useIssueLink()
  const [itemToCreate, setItemToCreate] = useState<'workspace' | 'project' | 'issue' | null>(null)
  const closeCreateDialog = () => setItemToCreate(null)

  const projectId = currentMatch?.params.projectId
  const project = shellData.projects.find(({ id }) => id === projectId)
  const pageTitle = project?.name ?? (currentMatch?.handle as AppRouteHandle | undefined)?.title
  const breadcrumbs = [
    ...(projectId ? [{ label: 'Projects', href: '/projects' }] : []),
    ...(pageTitle ? [{ label: pageTitle }] : []),
  ]

  const handleSelectWorkspace = (workspaceId: string) => {
    setActiveWorkspaceId(workspaceId)
    // The open project belongs to the previous workspace.
    if (projectId) navigate('/dashboard')
  }

  // Create actions are left out when not permitted, which hides their controls.
  const createActions = {
    onCreateWorkspace: can('workspace:create') ? () => setItemToCreate('workspace') : undefined,
    onCreateProject: can('project:create') ? () => setItemToCreate('project') : undefined,
    onCreateIssue: can('issue:create') ? () => setItemToCreate('issue') : undefined,
  }

  return (
    <>
      <AppLayout
        {...shellData}
        currentUser={currentUser}
        breadcrumbs={breadcrumbs}
        onSelectWorkspace={handleSelectWorkspace}
        {...createActions}
        canManageWorkspace={can('workspace:manage')}
        searchQuery={(currentMatch?.pathname === '/search' && searchParams.get('q')) || ''}
        onSearch={(query) => navigate(`/search?${new URLSearchParams({ q: query })}`)}
        onSignOut={onSignOut}
      />
      <Suspense fallback={null}>
        {openIssueKey && (
          <IssueDrawer
            workspace={shellData.activeWorkspace}
            issueKey={openIssueKey}
            onClose={() => void closeIssue()}
          />
        )}
        {itemToCreate === 'project' && (
          <CreateProjectDialog
            workspaceId={shellData.activeWorkspace.id}
            onClose={closeCreateDialog}
          />
        )}
        {itemToCreate === 'issue' && (
          <CreateIssueDialog
            workspaceId={shellData.activeWorkspace.id}
            defaultProjectId={project?.id}
            onClose={closeCreateDialog}
          />
        )}
        {itemToCreate === 'workspace' && <CreateWorkspaceDialog onClose={closeCreateDialog} />}
      </Suspense>
    </>
  )
}
