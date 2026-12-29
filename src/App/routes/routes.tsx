import { Navigate, type RouteObject } from 'react-router'
import { RequirePermission } from '../../features/access/components/RequirePermission.tsx'
import { AuthLayout } from '../../features/auth/components/AuthLayout.tsx'
import { ForgotPasswordPage } from '../../features/auth/pages/ForgotPasswordPage.tsx'
import { LoginPage } from '../../features/auth/pages/LoginPage.tsx'
import { ResetPasswordPage } from '../../features/auth/pages/ResetPasswordPage.tsx'
import { SignupPage } from '../../features/auth/pages/SignupPage.tsx'
import { SettingsPage } from '../../features/settings/pages/SettingsPage.tsx'
import { TeamsPage } from '../../features/teams/pages/TeamsPage.tsx'
import { WorkspacePage } from '../../features/workspace/pages/WorkspacePage.tsx'
import { AppShell } from './AppShell.tsx'
import { PlaceholderPage, ProjectPlaceholderPage } from './PlaceholderPage.tsx'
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
      placeholderRoute('/dashboard', 'Dashboard'),
      placeholderRoute('/projects', 'Project'),
      placeholderRoute('/my-issues', 'My Issues'),
      placeholderRoute('/issues', 'All Issues'),
      placeholderRoute('/backlog', 'Backlog'),
      {
        path: '/teams',
        element: <TeamsPage />,
        handle: { title: 'Teams' } satisfies AppRouteHandle,
      },
      placeholderRoute('/notifications', 'Notifications'),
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
        element: <ProjectPlaceholderPage />,
        handle: { title: 'Project not found' } satisfies AppRouteHandle,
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
