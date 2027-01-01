import { Suspense } from 'react'
import { Navigate, Outlet, type RouteObject } from 'react-router'
import { RequirePermission } from '../../features/access/components/RequirePermission.tsx'
import { AuthLayout } from '../../features/auth/components/AuthLayout.tsx'
import { AppShell } from './AppShell.tsx'
import {
  AllIssuesPage,
  BacklogPage,
  CalendarPage,
  DashboardPage,
  ForgotPasswordPage,
  LoginPage,
  MyIssuesPage,
  NotificationsPage,
  ProjectPage,
  ProjectsPage,
  ResetPasswordPage,
  SearchPage,
  SettingsPage,
  SignupPage,
  TeamsPage,
  WorkspacePage,
} from './lazyPages.ts'
import { PageError } from './PageError.tsx'
import { PageLoading } from './PageLoading.tsx'
import { RequireAuth } from './RequireAuth.tsx'
import type { AppRouteHandle } from './routeHandle.ts'

export const routes: RouteObject[] = [
  { path: '/', element: <Navigate to="/dashboard" replace /> },
  {
    element: (
      <RequireAuth>
        <AppShell />
      </RequireAuth>
    ),
    // Covers the shell itself, including its dialogs.
    errorElement: (
      <main className="h-screen bg-white">
        <PageError />
      </main>
    ),
    children: [
      {
        // Inside the shell, so navigation stays usable while a page loads or after it fails.
        element: (
          <Suspense fallback={<PageLoading />}>
            <Outlet />
          </Suspense>
        ),
        errorElement: <PageError />,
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
          {
            path: '/calendar',
            element: <CalendarPage />,
            handle: { title: 'Calendar' } satisfies AppRouteHandle,
          },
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
            element: <SearchPage />,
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
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      {
        element: (
          <Suspense fallback={null}>
            <Outlet />
          </Suspense>
        ),
        errorElement: <PageError />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/signup', element: <SignupPage /> },
          { path: '/forgot-password', element: <ForgotPasswordPage /> },
          { path: '/reset-password', element: <ResetPasswordPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]
