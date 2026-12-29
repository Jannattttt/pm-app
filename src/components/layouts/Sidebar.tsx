import {
  Bell,
  Calendar,
  CheckCircle2,
  FolderKanban,
  Layers,
  LayoutDashboard,
  ListTodo,
  PanelLeft,
  Plus,
  Settings,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { BrandLogo } from '../common/BrandLogo.tsx'
import { ProjectBadge } from '../common/ProjectBadge.tsx'
import { SidebarLink } from './SidebarLink.tsx'
import { SidebarSection } from './SidebarSection.tsx'
import type { ProjectsStatus, ProjectSummary, UserProfile } from './types.ts'
import { UserMenu } from './UserMenu.tsx'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  count?: number
  /** Highlights the link only on its exact path, not on nested pages. */
  end?: boolean
}

export interface SidebarProps {
  projects: ProjectSummary[]
  projectsStatus: ProjectsStatus
  currentUser: UserProfile
  myIssuesCount?: number
  unreadCount: number
  isCollapsed?: boolean
  toggleLabel: string
  onToggle: () => void
  /** Omit when the user may not create projects. */
  onCreateProject?: () => void
  onSignOut: () => void
}

function NavList({ items, isCollapsed }: { items: NavItem[]; isCollapsed: boolean }) {
  return (
    <ul className="space-y-0.5">
      {items.map(({ icon: Icon, ...item }) => (
        <li key={item.to}>
          <SidebarLink
            {...item}
            icon={<Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />}
            isCollapsed={isCollapsed}
          />
        </li>
      ))}
    </ul>
  )
}

export function Sidebar({
  projects,
  projectsStatus,
  currentUser,
  myIssuesCount,
  unreadCount,
  isCollapsed = false,
  toggleLabel,
  onToggle,
  onCreateProject,
  onSignOut,
}: SidebarProps) {
  const workspaceItems: NavItem[] = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    // Individual projects have their own links below.
    { to: '/projects', label: 'Project', icon: FolderKanban, end: true },
    { to: '/my-issues', label: 'My Issues', icon: CheckCircle2, count: myIssuesCount },
    { to: '/issues', label: 'All Issues', icon: Layers },
    { to: '/backlog', label: 'Backlog', icon: ListTodo },
    { to: '/teams', label: 'Teams', icon: Users },
  ]
  const personalItems: NavItem[] = [
    { to: '/notifications', label: 'Notifications', icon: Bell, count: unreadCount },
    { to: '/calendar', label: 'Calendar', icon: Calendar },
    { to: '/settings', label: 'Settings', icon: Settings },
  ]

  return (
    <aside
      aria-label="Workspace navigation"
      className={`flex h-full shrink-0 flex-col border-r border-slate-200/80 bg-[#F8F9FB] select-none ${
        isCollapsed ? 'w-16' : 'w-60'
      }`}
    >
      <div
        className={`flex h-12 shrink-0 items-center border-b border-slate-200/80 px-3 ${
          isCollapsed ? 'justify-center' : 'justify-between'
        }`}
      >
        {!isCollapsed && <BrandLogo />}
        <button
          type="button"
          aria-label={toggleLabel}
          title={toggleLabel}
          onClick={onToggle}
          className="shrink-0 rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-200/50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
        >
          <PanelLeft className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      <nav
        aria-label="Main"
        className="min-h-0 flex-1 divide-y divide-slate-200/80 overflow-y-auto scrollbar-slim"
      >
        <SidebarSection title="Workspace" isCollapsed={isCollapsed}>
          <NavList items={workspaceItems} isCollapsed={isCollapsed} />
        </SidebarSection>

        <SidebarSection title="Personal" isCollapsed={isCollapsed}>
          <NavList items={personalItems} isCollapsed={isCollapsed} />
        </SidebarSection>

        <SidebarSection
          title="Projects"
          isCollapsed={isCollapsed}
          action={
            onCreateProject && (
              <button
                type="button"
                aria-label="Add project"
                title="Add project"
                onClick={onCreateProject}
                className={`rounded-md p-1 text-slate-400 transition-colors hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 ${
                  isCollapsed ? '' : '-mr-1'
                }`}
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            )
          }
        >
          {projects.length > 0 ? (
            <ul className="space-y-0.5">
              {projects.map((project) => (
                <li key={project.id}>
                  <SidebarLink
                    to={`/projects/${project.id}`}
                    label={project.name}
                    isCollapsed={isCollapsed}
                    icon={<ProjectBadge project={project} />}
                  />
                </li>
              ))}
            </ul>
          ) : projectsStatus === 'pending' ? (
            <div role="status" className="space-y-2 px-2.5 py-1">
              <span className="sr-only">Loading projects</span>
              <div className="h-5 animate-pulse rounded-md bg-slate-200/70" />
              <div className="h-5 animate-pulse rounded-md bg-slate-200/70" />
            </div>
          ) : projectsStatus === 'error' ? (
            !isCollapsed && (
              <p className="px-2.5 text-xs text-slate-500">Projects could not be loaded</p>
            )
          ) : (
            !isCollapsed && (
              <div className="space-y-1 px-2.5 text-xs">
                <p className="text-slate-400">No projects yet</p>
                {onCreateProject && (
                  <button
                    type="button"
                    onClick={onCreateProject}
                    className="rounded-sm font-medium text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
                  >
                    + Create your first project
                  </button>
                )}
              </div>
            )
          )}
        </SidebarSection>
      </nav>

      <div className="shrink-0 border-t border-slate-200/80 p-2.5">
        <UserMenu user={currentUser} isCollapsed={isCollapsed} onSignOut={onSignOut} />
      </div>
    </aside>
  )
}
