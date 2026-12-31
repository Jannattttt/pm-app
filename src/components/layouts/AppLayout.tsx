import { useCallback, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { MobileSidebarDrawer } from './MobileSidebarDrawer.tsx'
import { Sidebar, type SidebarProps } from './Sidebar.tsx'
import { TopBar, type TopBarProps } from './TopBar.tsx'

type AppLayoutProps = Omit<SidebarProps, 'isCollapsed' | 'toggleLabel' | 'onToggle'> &
  Omit<TopBarProps, 'onOpenMobileSidebar'>

export function AppLayout({
  projects,
  projectsStatus,
  currentUser,
  myIssuesCount,
  unreadCount,
  onCreateProject,
  onSignOut,
  ...topBarProps
}: AppLayoutProps) {
  const location = useLocation()
  const [isCollapsed, setIsCollapsed] = useState(false)
  // Remembers where the drawer was opened, so any navigation closes it.
  const [drawerLocationKey, setDrawerLocationKey] = useState<string | null>(null)
  const closeDrawer = useCallback(() => setDrawerLocationKey(null), [])
  const sidebarProps = {
    projects,
    projectsStatus,
    currentUser,
    myIssuesCount,
    unreadCount,
    onCreateProject,
    onSignOut,
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-white text-slate-900">
      <div className="hidden shrink-0 lg:flex">
        <Sidebar
          {...sidebarProps}
          isCollapsed={isCollapsed}
          toggleLabel={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onToggle={() => setIsCollapsed(!isCollapsed)}
        />
      </div>
      {drawerLocationKey === location.key && (
        <MobileSidebarDrawer {...sidebarProps} onClose={closeDrawer} />
      )}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar
          {...topBarProps}
          unreadCount={unreadCount}
          onOpenMobileSidebar={() => setDrawerLocationKey(location.key)}
        />
        <main className="density-compact relative flex-1 overflow-y-auto bg-white">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
