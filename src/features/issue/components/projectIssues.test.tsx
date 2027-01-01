import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppProviders } from '../../../App/providers/AppProviders.tsx'
import { routes } from '../../../App/routes/routes.tsx'
import { useActiveWorkspaceStore } from '../../access/stores/activeWorkspaceStore.ts'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { roleService } from '../../roles/services/roleService.ts'
import { issueService } from '../services/issueService.ts'

async function renderProject(path: string, userId = 'user-demo') {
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
  await screen.findByRole('link', { name: /Rate limit login|empty cart/ })
  return { router, user: userEvent.setup() }
}

const getColumn = (status: string) => screen.getByRole('region', { name: `${status} issues` })
const getStatus = async (key: string) =>
  (await issueService.getIssues('ws-platform')).find((issue) => issue.key === key)?.status

beforeEach(() => {
  localStorage.clear()
  useActiveWorkspaceStore.setState({ activeWorkspaceId: null })
})
afterEach(() => vi.restoreAllMocks())

describe('project list view', () => {
  it('groups only its own issues by status, in workflow order', async () => {
    await renderProject('/projects/web-client')
    const tables = screen.getAllByRole('table').map((table) => table.getAttribute('aria-label'))
    expect(tables).toEqual(['Backlog issues', 'To Do issues', 'Canceled issues'])
    expect(screen.getByRole('table', { name: 'To Do issues' })).toHaveTextContent('WEB-2')
    expect(screen.queryByText(/^(API|BILL)-/)).not.toBeInTheDocument()
  })

  it('collapses a group', async () => {
    const { user } = await renderProject('/projects/web-client')
    const toggle = screen.getByRole('button', { name: 'To Do issues', expanded: true })
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('table', { name: 'To Do issues' })).not.toBeInTheDocument()
  })

  it('moves an issue to another status and keeps keyboard focus on it', async () => {
    const { user } = await renderProject('/projects/web-client')
    await user.selectOptions(screen.getByLabelText('Move WEB-2 to another status'), 'In Review')
    expect(await screen.findByText('WEB-2 was moved to In Review.')).toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'In Review issues' })).toHaveTextContent('WEB-2')
    expect(await getStatus('WEB-2')).toBe('in_review')
    await waitFor(() => expect(screen.getByLabelText('Move WEB-2 to another status')).toHaveFocus())
  })

  it('returns the issue and says so when moving fails', async () => {
    const { user } = await renderProject('/projects/web-client')
    vi.spyOn(issueService, 'updateIssue').mockRejectedValue(new Error('Offline'))
    await user.selectOptions(screen.getByLabelText('Move WEB-2 to another status'), 'Done')
    expect(await screen.findByText(/We could not move WEB-2/)).toBeVisible()
    expect(screen.getByRole('table', { name: 'To Do issues' })).toHaveTextContent('WEB-2')
  })

  it('adds an issue to a group', async () => {
    const { user } = await renderProject('/projects/web-client')
    await user.click(screen.getByRole('button', { name: 'Add an issue to To Do' }))
    const dialog = within(await screen.findByRole('dialog', { name: 'New issue' }))
    expect(dialog.getByLabelText('Status')).toHaveDisplayValue('To Do')
    expect(dialog.getByLabelText('Project')).toHaveDisplayValue('Web Client')
  })
})

describe('project Kanban view', () => {
  it('is kept in the address with the open issue, and shares the search and filters', async () => {
    const { router, user } = await renderProject('/projects/web-client')
    await user.type(screen.getByLabelText("Search this project's issues"), 'keyboard')
    await user.click(screen.getByRole('link', { name: 'Kanban' }))
    expect(router.state.location.search).toBe('?view=kanban')
    expect(screen.getByRole('link', { name: 'Kanban' })).toHaveAttribute('aria-current', 'page')
    expect(getColumn('Backlog')).toHaveTextContent('WEB-3')
    expect(getColumn('To Do')).toHaveTextContent('No issues')

    await user.click(screen.getByRole('link', { name: /keyboard shortcuts/ }))
    expect(router.state.location.search).toBe('?view=kanban&issue=WEB-3')
    await user.click(await screen.findByRole('button', { name: 'Close issue' }))

    await user.click(screen.getByRole('button', { name: 'Filter' }))
    await user.selectOptions(screen.getByLabelText('Filter by priority'), 'Urgent')
    expect(screen.getByText('No issues match your search and filters.')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Filter, 1 active' })).toBeVisible()
  })

  it('moves a card dragged to another column', async () => {
    await renderProject('/projects/web-client?view=kanban')
    const dataTransfer = { setData: vi.fn(), effectAllowed: 'none' }
    const card = within(getColumn('To Do')).getByRole('listitem')
    fireEvent.dragStart(card, { dataTransfer })
    fireEvent.dragOver(getColumn('In Progress'), { dataTransfer })
    fireEvent.drop(getColumn('In Progress'), { dataTransfer })

    await waitFor(() => expect(getColumn('In Progress')).toHaveTextContent('WEB-2'))
    await waitFor(async () => expect(await getStatus('WEB-2')).toBe('in_progress'))
  })

  it('is read-only without the permission to edit', async () => {
    await roleService.updateRole('ws-platform', 'member', { name: 'Member', permissions: [] })
    await renderProject('/projects/web-client?view=kanban', 'user-member')
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Add an issue/ })).not.toBeInTheDocument()
    expect(within(getColumn('To Do')).getByRole('listitem')).toHaveAttribute('draggable', 'false')
  })
})
