import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppProviders } from '../../../App/providers/AppProviders.tsx'
import { routes } from '../../../App/routes/routes.tsx'
import { useActiveWorkspaceStore } from '../../access/stores/activeWorkspaceStore.ts'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { projectService } from '../../project/services/projectService.ts'
import { roleService } from '../../roles/services/roleService.ts'
import { issueService } from '../services/issueService.ts'

async function renderRoute(path: string, userId = 'user-demo') {
  useSessionStore.setState({
    session: {
      user: { id: userId, fullName: 'Test User', email: 'test@company.com' },
      accessToken: 'token',
    },
  })
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  await screen.findByRole('heading', { level: 1 })
  return { router, user: userEvent.setup() }
}

type User = ReturnType<typeof userEvent.setup>

const findTable = async () => (await screen.findAllByRole('table', { name: / issues$/ }))[0]
/** In the order shown, which starts with the first status in the workflow. */
const listedKeys = () =>
  screen
    .getAllByRole('table', { name: / issues$/ })
    .flatMap((table) => within(table).getAllByRole('row').slice(1))
    .map((row) => within(row).getAllByRole('cell')[0].textContent)
const clickButton = (user: User, name: string) => user.click(screen.getByRole('button', { name }))
const findDrawer = async (key: string) =>
  within(await screen.findByRole('dialog', { name: `Issue ${key}` }))
const getIssue = async (key: string) =>
  (await issueService.getIssues('ws-platform')).find((issue) => issue.key === key)

beforeEach(() => {
  localStorage.clear()
  useActiveWorkspaceStore.setState({ activeWorkspaceId: null })
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('issue lists', () => {
  it('filters all issues and resets the filters', async () => {
    const { user } = await renderRoute('/issues')
    await findTable()
    expect(listedKeys()).toHaveLength(9)

    await user.selectOptions(screen.getByLabelText('Filter by project'), 'Web Client')
    expect(listedKeys()).toEqual(['WEB-3', 'WEB-2', 'WEB-1'])
    await user.selectOptions(screen.getByLabelText('Filter by status'), 'Open issues')
    expect(listedKeys()).toEqual(['WEB-3', 'WEB-2'])
    await user.selectOptions(screen.getByLabelText('Filter by assignee'), 'Unassigned')
    expect(listedKeys()).toEqual(['WEB-3'])
    await user.selectOptions(screen.getByLabelText('Filter by priority'), 'Urgent')
    expect(screen.getByText('No issues match these filters.')).toBeVisible()

    await clickButton(user, 'Reset filters')
    expect(listedKeys()).toHaveLength(9)
  })

  it('shows my open issues first, matching the sidebar count', async () => {
    const { user } = await renderRoute('/my-issues')
    await findTable()
    expect(listedKeys()).toEqual(['BILL-1', 'API-2'])
    expect(screen.getByRole('link', { name: /^My Issues ?2/ })).toBeVisible()
    expect(screen.queryByLabelText('Filter by assignee')).not.toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Filter by status'), 'All statuses')
    expect(listedKeys()).toEqual(['BILL-1', 'API-2', 'API-1'])
  })

  it('does not claim there are none while loading', async () => {
    vi.spyOn(issueService, 'getIssues').mockReturnValue(new Promise(() => {}))
    await renderRoute('/issues')
    expect(screen.getByText('Loading issues')).toBeInTheDocument()
    expect(screen.queryByText(/No issues/)).not.toBeInTheDocument()
  })
})

describe('grouped lists', () => {
  it('groups all issues by status, names their project and moves them', async () => {
    const { user } = await renderRoute('/issues')
    const toDo = await screen.findByRole('table', { name: 'To Do issues' })
    expect(within(toDo).getByRole('row', { name: /^WEB-2/ })).toHaveTextContent('Web Client')
    await user.selectOptions(screen.getByLabelText('Move WEB-2 to another status'), 'Done')
    expect(await screen.findByText('WEB-2 was moved to Done.')).toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Done issues' })).toHaveTextContent('WEB-2')

    await clickButton(user, 'Add an issue to In Review')
    const dialog = within(await screen.findByRole('dialog', { name: 'New issue' }))
    expect(dialog.getByLabelText('Status')).toHaveDisplayValue('In Review')
    expect(dialog.getByLabelText('Project')).toHaveValue('')
  })

  it('does not offer to add issues to my list, where they would not appear', async () => {
    await renderRoute('/my-issues')
    await findTable()
    expect(screen.queryByRole('button', { name: /^Add an issue/ })).not.toBeInTheDocument()
    expect(screen.getByLabelText('Move API-2 to another status')).toBeEnabled()
  })
})

describe('backlog', () => {
  it('lists the most important issues first and moves one to To Do', async () => {
    const { user } = await renderRoute('/backlog')
    await findTable()
    expect(listedKeys()).toEqual(['BILL-2', 'WEB-3', 'API-4'])

    await user.selectOptions(screen.getByLabelText('Move WEB-3 to another status'), 'To Do')
    expect(await screen.findByText('WEB-3 was moved to To Do.')).toBeVisible()
    expect(listedKeys()).toEqual(['BILL-2', 'API-4'])
    expect((await getIssue('WEB-3'))?.status).toBe('todo')
  })
})

describe('creating an issue', () => {
  it('starts with the open project and shows the new issue', async () => {
    const { router, user } = await renderRoute('/projects/web-client')
    await clickButton(user, 'New Issue')
    const dialog = within(await screen.findByRole('dialog', { name: 'New issue' }))
    expect(dialog.getByLabelText('Project')).toHaveDisplayValue('Web Client')
    await user.click(dialog.getByRole('button', { name: 'Create issue' }))
    expect(await dialog.findByText('Title is required')).toBeVisible()

    await user.type(dialog.getByLabelText('Title'), 'Show delivery dates')
    await dialog.findByRole('option', { name: 'Taylor Kim' })
    // Alex is in the workspace but not in this project.
    expect(dialog.queryByRole('option', { name: 'Alex Rivera' })).not.toBeInTheDocument()
    await user.selectOptions(dialog.getByLabelText('Assignee'), 'Taylor Kim')
    await user.click(dialog.getByRole('button', { name: 'Create issue' }))

    const drawer = await findDrawer('WEB-4')
    expect(drawer.getByRole('heading', { name: 'Show delivery dates' })).toBeVisible()
    expect(router.state.location.pathname).toBe('/projects/web-client')
    expect(screen.getByRole('table', { name: 'Backlog issues' })).toHaveTextContent('WEB-4')
    expect(await getIssue('WEB-4')).toMatchObject({
      status: 'backlog',
      priority: 'medium',
      type: 'task',
      assignee: { userId: 'user-member' },
      reporter: { userId: 'user-demo' },
    })
  })

  it('clears the assignee when the project changes', async () => {
    const { user } = await renderRoute('/projects/web-client')
    await clickButton(user, 'New Issue')
    const dialog = within(await screen.findByRole('dialog', { name: 'New issue' }))
    await dialog.findByRole('option', { name: 'Taylor Kim' })
    await user.selectOptions(dialog.getByLabelText('Assignee'), 'Taylor Kim')
    await user.selectOptions(dialog.getByLabelText('Project'), 'API Gateway')
    await dialog.findByRole('option', { name: 'Taylor Kim' })
    expect(dialog.getByLabelText('Assignee')).toHaveValue('')
  })

  it('never reuses the number of a deleted issue', async () => {
    const newest = await getIssue('WEB-3')
    await issueService.deleteIssue(newest?.id ?? '')
    const created = await issueService.createIssue({
      projectId: 'web-client',
      reporterId: 'user-demo',
      title: 'Next',
      description: '',
      type: 'task',
      status: 'backlog',
      priority: 'low',
      assigneeId: null,
      dueDate: null,
    })
    expect(created.key).toBe('WEB-4')
  })
})

describe('issue drawer', () => {
  it('opens over the list and closes back to it with its filters', async () => {
    const { router, user } = await renderRoute('/issues')
    await findTable()
    await user.selectOptions(screen.getByLabelText('Filter by priority'), 'Urgent')
    await user.click(screen.getByRole('link', { name: 'Rate limit login attempts' }))
    const drawer = await findDrawer('API-2')
    expect(drawer.getByText(/Block an address/)).toBeVisible()
    expect(router.state.location.search).toBe('?issue=API-2')

    await clickButton(user, 'Close issue')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(router.state.location.search).toBe('')
    expect(listedKeys()).toEqual(['API-2'])
  })

  it('saves properties as they change', async () => {
    const { user } = await renderRoute('/issues?issue=api-4', 'user-member')
    const drawer = await findDrawer('API-4')
    await user.selectOptions(await drawer.findByLabelText('Status'), 'In Progress')
    await drawer.findByRole('option', { name: 'Sam Lee' })
    await user.selectOptions(drawer.getByLabelText('Assignee'), 'Sam Lee')

    await waitFor(async () =>
      expect(await getIssue('API-4')).toMatchObject({
        status: 'in_progress',
        assignee: { userId: 'user-manager' },
      }),
    )
    await user.selectOptions(drawer.getByLabelText('Assignee'), 'Unassigned')
    await waitFor(async () => expect((await getIssue('API-4'))?.assignee).toBeNull())
  })

  it('goes back to the saved value when a change fails', async () => {
    vi.spyOn(issueService, 'updateIssue').mockRejectedValue(new Error('Offline'))
    const { user } = await renderRoute('/issues?issue=API-4')
    const drawer = await findDrawer('API-4')
    await user.selectOptions(await drawer.findByLabelText('Status'), 'Done')
    expect(await drawer.findByRole('alert')).toHaveTextContent('This change was not saved')
    expect(drawer.getByLabelText('Status')).toHaveDisplayValue('Backlog')
  })

  it('edits the title and description', async () => {
    const { user } = await renderRoute('/issues?issue=API-4')
    const drawer = await findDrawer('API-4')
    await user.click(await drawer.findByRole('button', { name: 'Edit title and description' }))
    await user.clear(drawer.getByLabelText('Title'))
    await user.click(drawer.getByRole('button', { name: 'Save changes' }))
    expect(await drawer.findByText('Title is required')).toBeVisible()
    await user.type(drawer.getByLabelText('Title'), 'Document errors')
    await user.click(drawer.getByRole('button', { name: 'Save changes' }))
    expect(await drawer.findByRole('heading', { name: 'Document errors' })).toBeVisible()
  })

  it('deletes the issue after confirmation, for project managers only', async () => {
    const { user } = await renderRoute('/issues?issue=API-4', 'user-manager')
    const drawer = await findDrawer('API-4')
    await user.click(await drawer.findByRole('button', { name: 'Delete issue' }))
    const confirmation = within(screen.getByRole('dialog', { name: 'Delete issue?' }))
    await user.click(confirmation.getByRole('button', { name: 'Delete issue' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(listedKeys()).not.toContain('API-4'))
  })

  it('offers only what the role allows', async () => {
    const { user } = await renderRoute('/issues?issue=API-4', 'user-member')
    const drawer = await findDrawer('API-4')
    await drawer.findByLabelText('Status')
    expect(drawer.queryByRole('button', { name: 'Delete issue' })).not.toBeInTheDocument()
    await user.click(drawer.getByRole('button', { name: 'Close issue' }))
  })

  it('is read-only without the permission to edit', async () => {
    await roleService.updateRole('ws-platform', 'member', { name: 'Member', permissions: [] })
    await renderRoute('/backlog?issue=API-4', 'user-member')
    const drawer = await findDrawer('API-4')
    expect(await drawer.findByText('Unassigned')).toBeVisible()
    expect(drawer.queryByRole('combobox')).not.toBeInTheDocument()
    expect(drawer.getAllByRole('button')).toHaveLength(1)
    expect(screen.queryByLabelText(/^Move/)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'New Issue' })).not.toBeInTheDocument()
  })

  it('explains an unknown issue', async () => {
    await renderRoute('/dashboard?issue=API-99')
    expect(await screen.findByText(/API-99 does not exist in Platform Team/)).toBeVisible()
  })

  it('opens a shared link after signing in', async () => {
    useSessionStore.setState({ session: null })
    const router = createMemoryRouter(routes, { initialEntries: ['/issues?issue=API-2'] })
    render(
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>,
    )
    const user = userEvent.setup()
    await user.type(await screen.findByLabelText('Work Email'), 'alex@company.com')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await clickButton(user, 'Sign in')
    expect(await findDrawer('API-2')).toBeTruthy()
  })
})

describe('due dates', () => {
  const setToday = (date: string) =>
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(`${date}T12:00:00`) })

  it('marks open issues as overdue from the day after', async () => {
    setToday('2026-12-31')
    const { user } = await renderRoute('/issues')
    await findTable()
    // API-1 was due earlier but is done, and API-3 is due today.
    expect(screen.getAllByRole('row', { name: /Overdue:/ })).toHaveLength(1)
    expect(screen.getByRole('row', { name: /^API-2 .*Overdue: ?Dec 29, 2026/ })).toBeVisible()

    const filter = screen.getByLabelText('Filter by due date')
    await user.selectOptions(filter, 'Overdue')
    expect(listedKeys()).toEqual(['API-2'])
    await user.selectOptions(filter, 'Due in 7 days')
    expect(listedKeys()).toEqual(['BILL-1', 'API-3'])
    await user.selectOptions(filter, 'No due date')
    expect(listedKeys()).toEqual(['WEB-3', 'BILL-2', 'API-4', 'WEB-1'])
  })

  it('can be set when creating an issue', async () => {
    const { user } = await renderRoute('/projects/web-client')
    await clickButton(user, 'New Issue')
    const dialog = within(await screen.findByRole('dialog', { name: 'New issue' }))
    await user.type(dialog.getByLabelText('Title'), 'Show delivery dates')
    const input = dialog.getByLabelText('Due date (optional)')
    fireEvent.change(input, { target: { value: '0202-02-01' } })
    await user.click(dialog.getByRole('button', { name: 'Create issue' }))
    expect(await dialog.findByText(/Enter a complete date/)).toBeVisible()

    fireEvent.change(input, { target: { value: '2027-02-01' } })
    await user.click(dialog.getByRole('button', { name: 'Create issue' }))
    const drawer = await findDrawer('WEB-4')
    expect(await drawer.findByLabelText('Due date')).toHaveValue('2027-02-01')
  })

  it('saves in the drawer once complete, and can be cleared', async () => {
    const { user } = await renderRoute('/issues?issue=API-4')
    const drawer = await findDrawer('API-4')
    const input = await drawer.findByLabelText('Due date')
    const updateIssue = vi.spyOn(issueService, 'updateIssue')

    fireEvent.change(input, { target: { value: '0202-02-01' } })
    fireEvent.blur(input)
    expect(drawer.getByText(/Enter a complete date/)).toBeVisible()
    expect(updateIssue).not.toHaveBeenCalled()

    fireEvent.change(input, { target: { value: '2027-02-01' } })
    await waitFor(async () => expect((await getIssue('API-4'))?.dueDate).toBe('2027-02-01'))
    expect(drawer.queryByText(/Enter a complete date/)).not.toBeInTheDocument()

    await user.click(drawer.getByRole('button', { name: 'Clear due date' }))
    await waitFor(async () => expect((await getIssue('API-4'))?.dueDate).toBeNull())
    expect(input).toHaveValue('')
  })

  it('goes back to the saved date when a change fails', async () => {
    vi.spyOn(issueService, 'updateIssue').mockRejectedValue(new Error('Offline'))
    await renderRoute('/issues?issue=API-2')
    const drawer = await findDrawer('API-2')
    const input = await drawer.findByLabelText('Due date')
    fireEvent.change(input, { target: { value: '2027-02-01' } })
    expect(await drawer.findByRole('alert')).toHaveTextContent('This change was not saved')
    expect(input).toHaveValue('2026-12-29')
  })

  it('reads issues that were stored before due dates existed', async () => {
    await issueService.updateIssue('api-gateway-4', { title: 'Older' })
    const stored = localStorage.getItem('pm-app-mock-issues') ?? ''
    localStorage.setItem('pm-app-mock-issues', stored.replace(/"dueDate":[^,}]+,/g, ''))
    expect((await getIssue('API-2'))?.dueDate).toBeNull()
  })
})

describe('projects', () => {
  it('deletes the issues of a deleted project', async () => {
    await projectService.deleteProject('web-client')
    const issues = await issueService.getIssues('ws-platform')
    expect(issues.some(({ project }) => project.id === 'web-client')).toBe(false)
  })

  it('keeps someone assigned after they leave the project', async () => {
    await projectService.removeMember('billing-service', 'user-demo')
    await renderRoute('/issues?issue=BILL-1')
    const drawer = await findDrawer('BILL-1')
    await drawer.findByRole('option', { name: 'Sam Lee' })
    expect(drawer.getByLabelText('Assignee')).toHaveDisplayValue('Alex Rivera')
  })
})
