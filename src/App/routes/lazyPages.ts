import { lazy } from 'react'
import { appModules, authModules } from './lazyModules.ts'

export const ForgotPasswordPage = lazy(authModules.forgotPasswordPage)
export const LoginPage = lazy(authModules.loginPage)
export const ResetPasswordPage = lazy(authModules.resetPasswordPage)
export const SignupPage = lazy(authModules.signupPage)
export const CalendarPage = lazy(appModules.calendarPage)
export const DashboardPage = lazy(appModules.dashboardPage)
export const AllIssuesPage = lazy(appModules.allIssuesPage)
export const BacklogPage = lazy(appModules.backlogPage)
export const MyIssuesPage = lazy(appModules.myIssuesPage)
export const NotificationsPage = lazy(appModules.notificationsPage)
export const ProjectPage = lazy(appModules.projectPage)
export const ProjectsPage = lazy(appModules.projectsPage)
export const SearchPage = lazy(appModules.searchPage)
export const SettingsPage = lazy(appModules.settingsPage)
export const TeamsPage = lazy(appModules.teamsPage)
export const WorkspacePage = lazy(appModules.workspacePage)
