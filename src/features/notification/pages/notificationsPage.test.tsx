import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppProviders } from '../../../App/providers/AppProviders.tsx'
import { routes } from '../../../App/routes/routes.tsx'
import { useActiveWorkspaceStore } from '../../access/stores/activeWorkspaceStore.ts'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { issueService } from '../../issue/services/issueService.ts'
import { projectService } from '../../project/services/projectService.ts'
import { getNotificationMessage } from '../notificationMessage.ts'
import { notificationService } from '../services/notificationService.ts'

function signInAs(userId: string) {
  useSessionStore.setState({
    session: {
      user: { id: userId, fullName: 'Test User', email: 'test@company.com' },
      accessToken: 'token',
    },
  })
}

async function renderRoute(path = '/notifications') {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  await screen.findByRole('heading', { level: 1 })
  return { router, user: userEvent.setup() }
}

const findList = async (name = 'All') => within(await screen.findByRole('region', { name }))
const messagesFor = async (userId: string) =>
  (await notificationService.getNotifications('ws-platform', userId)).map(getNotificationMessage)
const findBell = (name: string) => screen.findByRole('button', { name })

beforeEach(() => {
  localStorage.clear()
  useActiveWorkspaceStore.setState({ activeWorkspaceId: null })
  signInAs('user-demo')
})
afterEach(() => vi.restoreAllMocks())

describe('notifications page', () => {
  it('lists notifications, latest first, and filters unread ones', async () => {
    const { user } = await renderRoute()
    const list = await findList()
    await waitFor(() => expect(list.getAllByRole('listitem')).toHaveLength(4))
    expect(list.getAllByRole('link').map((link) => link.textContent)).toEqual([
      'Unread: Sam Lee assigned you API-2: Rate limit login attempts',
      'Unread: Taylor Kim moved API-3 to In Review: Health check reports healthy during a restart',
      'Sam Lee assigned you BILL-1: Send a receipt after each payment',
      'Sam Lee added you to Billing Service',
    ])

    await user.selectOptions(screen.getByLabelText('Notifications to show'), 'Unread only')
    const unread = await findList('Unread')
    expect(unread.getAllByRole('listitem')).toHaveLength(2)
    await user.click(screen.getByRole('button', { name: 'Mark all as read' }))
    expect(await unread.findByText("You're all caught up.")).toBeVisible()
    expect(await findBell('Notifications')).toBeVisible()
  })

  it('marks one as unread and keeps it that way', async () => {
    const { user } = await renderRoute()
    await user.click(await screen.findByRole('button', { name: /^Mark as unread: Sam Lee added/ }))
    expect(await findBell('Notifications, 3 unread')).toBeVisible()
    const saved = await notificationService.getNotifications('ws-platform', 'user-demo')
    expect(saved.at(-1)).toMatchObject({ kind: 'project_added', isRead: false })
  })

  it('undoes a change that could not be saved', async () => {
    vi.spyOn(notificationService, 'setRead').mockRejectedValue(new Error('offline'))
    const { user } = await renderRoute()
    await user.click(await screen.findByRole('button', { name: 'Mark all as read' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('could not save')
    expect(await findBell('Notifications, 2 unread')).toBeVisible()
  })

  it('explains what will appear when there is nothing yet', async () => {
    useActiveWorkspaceStore.setState({ activeWorkspaceId: 'ws-mobile' })
    await renderRoute()
    expect(await screen.findByText(/^Nothing yet\./)).toBeVisible()
  })
})

describe('bell', () => {
  it('opens the issue and marks the notification as read', async () => {
    const { router, user } = await renderRoute('/projects')
    await user.click(await findBell('Notifications, 2 unread'))
    await user.click(screen.getByRole('link', { name: /assigned you API-2/ }))

    expect(await screen.findByRole('dialog', { name: 'Issue API-2' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/projects')
    expect(await findBell('Notifications, 1 unread')).toBeInTheDocument()
  })

  it('does not claim there are none while loading', async () => {
    vi.spyOn(notificationService, 'getNotifications').mockReturnValue(new Promise(() => {}))
    const { user } = await renderRoute('/projects')
    await user.click(await findBell('Notifications'))
    expect(screen.getByText('Loading notifications')).toBeInTheDocument()
    expect(screen.queryByText("You're all caught up")).not.toBeInTheDocument()
  })
})

describe('events', () => {
  it('tells the new assignee, but not people about their own actions', async () => {
    signInAs('user-manager')
    await issueService.updateIssue('api-gateway-4', { assigneeId: 'user-member' })
    await issueService.updateIssue('billing-service-1', { assigneeId: 'user-manager' })
    await issueService.updateIssue('api-gateway-4', { title: 'Describe errors' })

    await expect(messagesFor('user-member')).resolves.toEqual([
      'Sam Lee assigned you API-4: Describe errors',
    ])
    await expect(messagesFor('user-manager')).resolves.toEqual([])
  })

  it('tells the assignee and reporter once about a new status', async () => {
    signInAs('user-member')
    await issueService.updateIssue('api-gateway-2', { status: 'done' })
    await expect(messagesFor('user-manager')).resolves.toEqual([
      'Taylor Kim moved API-2 to Done: Rate limit login attempts',
    ])
    expect((await messagesFor('user-demo'))[0]).toBe(
      'Taylor Kim moved API-2 to Done: Rate limit login attempts',
    )
    // Choosing the same status again is not a change.
    await issueService.updateIssue('api-gateway-2', { status: 'done' })
    await expect(messagesFor('user-manager')).resolves.toHaveLength(1)
  })

  it('tells people about new issues and projects, until those are deleted', async () => {
    signInAs('user-manager')
    await projectService.addMember('web-client', { userId: 'user-demo', role: 'developer' })
    const issue = await issueService.createIssue({
      projectId: 'web-client',
      reporterId: 'user-manager',
      assigneeId: 'user-demo',
      title: 'Show prices',
      description: '',
      type: 'task',
      status: 'todo',
      priority: 'medium',
      dueDate: null,
    })
    const messages = await messagesFor('user-demo')
    expect(messages).toContain('Sam Lee added you to Web Client')
    expect(messages).toContain('Sam Lee assigned you WEB-4: Show prices')

    await issueService.deleteIssue(issue.id)
    expect(await messagesFor('user-demo')).toHaveLength(5)
    await projectService.deleteProject('web-client')
    expect(await messagesFor('user-demo')).toHaveLength(4)
  })
})
