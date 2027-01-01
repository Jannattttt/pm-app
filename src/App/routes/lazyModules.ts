/**
 * Parts of the app that are downloaded separately, when first needed.
 * Each function has the form React's `lazy` expects.
 */
export const authModules = {
  forgotPasswordPage: () =>
    import('../../features/auth/pages/ForgotPasswordPage.tsx').then((module) => ({
      default: module.ForgotPasswordPage,
    })),
  loginPage: () =>
    import('../../features/auth/pages/LoginPage.tsx').then((module) => ({
      default: module.LoginPage,
    })),
  resetPasswordPage: () =>
    import('../../features/auth/pages/ResetPasswordPage.tsx').then((module) => ({
      default: module.ResetPasswordPage,
    })),
  signupPage: () =>
    import('../../features/auth/pages/SignupPage.tsx').then((module) => ({
      default: module.SignupPage,
    })),
}

/** Pages inside the app shell, and the dialogs and drawer the shell opens over them. */
export const appModules = {
  calendarPage: () =>
    import('../../features/calendar/pages/CalendarPage.tsx').then((module) => ({
      default: module.CalendarPage,
    })),
  dashboardPage: () =>
    import('../../features/dashboard/pages/DashboardPage.tsx').then((module) => ({
      default: module.DashboardPage,
    })),
  allIssuesPage: () =>
    import('../../features/issue/pages/AllIssuesPage.tsx').then((module) => ({
      default: module.AllIssuesPage,
    })),
  backlogPage: () =>
    import('../../features/issue/pages/BacklogPage.tsx').then((module) => ({
      default: module.BacklogPage,
    })),
  myIssuesPage: () =>
    import('../../features/issue/pages/MyIssuesPage.tsx').then((module) => ({
      default: module.MyIssuesPage,
    })),
  notificationsPage: () =>
    import('../../features/notification/pages/NotificationsPage.tsx').then((module) => ({
      default: module.NotificationsPage,
    })),
  projectPage: () =>
    import('../../features/project/pages/ProjectPage.tsx').then((module) => ({
      default: module.ProjectPage,
    })),
  projectsPage: () =>
    import('../../features/project/pages/ProjectsPage.tsx').then((module) => ({
      default: module.ProjectsPage,
    })),
  searchPage: () =>
    import('../../features/search/pages/SearchPage.tsx').then((module) => ({
      default: module.SearchPage,
    })),
  settingsPage: () =>
    import('../../features/settings/pages/SettingsPage.tsx').then((module) => ({
      default: module.SettingsPage,
    })),
  teamsPage: () =>
    import('../../features/teams/pages/TeamsPage.tsx').then((module) => ({
      default: module.TeamsPage,
    })),
  workspacePage: () =>
    import('../../features/workspace/pages/WorkspacePage.tsx').then((module) => ({
      default: module.WorkspacePage,
    })),
  issueDrawer: () =>
    import('../../features/issue/components/IssueDrawer.tsx').then((module) => ({
      default: module.IssueDrawer,
    })),
  createIssueDialog: () =>
    import('../../features/issue/components/CreateIssueDialog.tsx').then((module) => ({
      default: module.CreateIssueDialog,
    })),
  createProjectDialog: () =>
    import('../../features/project/components/CreateProjectDialog.tsx').then((module) => ({
      default: module.CreateProjectDialog,
    })),
  createWorkspaceDialog: () =>
    import('../../features/workspace/components/CreateWorkspaceDialog.tsx').then((module) => ({
      default: module.CreateWorkspaceDialog,
    })),
}

/**
 * Downloads the rest of the app once the browser is idle, so later pages open at once.
 * Browsers without `requestIdleCallback` download each part when it is needed.
 */
export function preloadApp() {
  window.requestIdleCallback?.(() => {
    for (const load of Object.values(appModules)) {
      // A failure is reported if the part is still missing when it is needed.
      load().catch(() => undefined)
    }
  })
}
