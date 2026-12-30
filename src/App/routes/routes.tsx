import { Navigate, type RouteObject } from 'react-router'
import { RequirePermission } from '../../features/access/components/RequirePermission.tsx'
import { AuthLayout } from '../../features/auth/components/AuthLayout.tsx'
import { ForgotPasswordPage } from '../../features/auth/pages/ForgotPasswordPage.tsx'
import { LoginPage } from '../../features/auth/pages/LoginPage.tsx'
import { ResetPasswordPage } from '../../features/auth/pages/ResetPasswordPage.tsx'
import { SignupPage } from '../../features/auth/pages/SignupPage.tsx'
import { DashboardPage } from '../../features/dashboard/pages/DashboardPage.tsx'
import { AllIssuesPage } from '../../features/issue/pages/AllIssuesPage.tsx'
import { BacklogPage } from '../../features/issue/pages/BacklogPage.tsx'
import { MyIssuesPage } from '../../features/issue/pages/MyIssuesPage.tsx'
import { NotificationsPage } from '../../features/notification/pages/NotificationsPage.tsx'
import { ProjectPage } from '../../features/project/pages/ProjectPage.tsx'
import { ProjectsPage } from '../../features/project/pages/ProjectsPage.tsx'
import { SettingsPage } from '../../features/settings/pages/SettingsPage.tsx'
import { TeamsPage } from '../../features/teams/pages/TeamsPage.tsx'
import { WorkspacePage } from '../../features/workspace/pages/WorkspacePage.tsx'
import { AppShell } from './AppShell.tsx'
import { PlaceholderPage } from './PlaceholderPage.tsx'
import { RequireAuth } from './RequireAuth.tsx'
import type { AppRouteHandle } from './routeHandle.ts'
import { SearchPlaceholderPage } from './SearchPlaceholderPage.tsx'

function placeholderRoute(path: string, title: string): RouteObject {
  return {
    path,
    element: <PlaceholderPage title={title} />,
    handle: { title } satisfies AppRouteHandle,
  }
}

export const routes: RouteObject[] = [
  { path: '/', element: <Navigate to="/dashboard" replace /> },
  {
    element: (
      <RequireAuth>
        <AppShell />
      </RequireAuth>
    ),
    children: [
      {
        path: '/dashboard',
        element: <DashboardPage />,
        handle: { title: 'Dashboard' } satisfies AppRouteHandle,
      },
      {
        path: '/projects',
        element: <ProjectsPage />,
        handle: { title: 'Projects' } satisfies AppRouteHandle,
      },
      {
        path: '/my-issues',
        element: <MyIssuesPage />,
        handle: { title: 'My Issues' } satisfies AppRouteHandle,
      },
      {
        path: '/issues',
        element: <AllIssuesPage />,
        handle: { title: 'All Issues' } satisfies AppRouteHandle,
      },
      {
        path: '/backlog',
        element: <BacklogPage />,
        handle: { title: 'Backlog' } satisfies AppRouteHandle,
      },
      {
        path: '/teams',
        element: <TeamsPage />,
        handle: { title: 'Teams' } satisfies AppRouteHandle,
      },
      {
        path: '/notifications',
        element: <NotificationsPage />,
        handle: { title: 'Notifications' } satisfies AppRouteHandle,
      },
      placeholderRoute('/calendar', 'Calendar'),
      {
        path: '/workspace',
        element: (
          <RequirePermission permission="workspace:manage">
            <WorkspacePage />
          </RequirePermission>
        ),
        handle: { title: 'Workspace' } satisfies AppRouteHandle,
      },
      {
        path: '/settings',
        element: <SettingsPage />,
        handle: { title: 'Settings' } satisfies AppRouteHandle,
      },
      {
        path: '/search',
        element: <SearchPlaceholderPage />,
        handle: { title: 'Search' } satisfies AppRouteHandle,
      },
      {
        path: '/projects/:projectId',
        element: <ProjectPage />,
        // Shown until the project's name is known.
        handle: { title: 'Project' } satisfies AppRouteHandle,
      },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/signup', element: <SignupPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
      { path: '/reset-password', element: <ResetPasswordPage /> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]
