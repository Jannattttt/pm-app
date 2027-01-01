import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppProviders } from '../../../App/providers/AppProviders.tsx'
import { routes } from '../../../App/routes/routes.tsx'
import { formatTimeAgo } from '../../../lib/formatTimeAgo.ts'
import { useActiveWorkspaceStore } from '../../access/stores/activeWorkspaceStore.ts'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { getWeek, toCalendarDate } from '../../../lib/calendarDate.ts'
import { dashboardService } from '../services/dashboardService.ts'

async function renderDashboard({ workspaceId = 'ws-platform', userId = 'user-demo' } = {}) {
  useActiveWorkspaceStore.setState({ activeWorkspaceId: workspaceId })
  useSessionStore.setState({
    session: {
      user: { id: userId, fullName: 'Alex Rivera', email: 'test@company.com' },
      accessToken: 'token',
    },
  })
  const router = createMemoryRouter(routes, { initialEntries: ['/dashboard'] })
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  await screen.findByRole('heading', { level: 1, name: /^Good (morning|afternoon|evening), Alex!$/ })
  return { router, user: userEvent.setup() }
}

const findCard = async (name: string) => within(await screen.findByRole('region', { name }))
const textsOf = (elements: HTMLElement[]) => elements.map((element) => element.textContent)
const listStatuses = async () =>
  textsOf((await findCard('Project Progress')).getAllByRole('listitem'))
const selectDate = (date: string) =>
  fireEvent.change(screen.getByLabelText('Dashboard date'), { target: { value: date } })

beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

describe('dashboard', () => {
  it('summarizes the workspace', async () => {
    await renderDashboard()
    const values = (await screen.findAllByRole('article')).map((card) => [
      card.getAttribute('aria-label'),
      card.querySelectorAll('p')[1].textContent,
    ])
    expect(values).toEqual([
      ['Total Projects', '3'],
      ['Issues Completed', '1'],
      ['Active Sprint Issues', '4'],
      ['Team Members', '3'],
    ])
    expect(await listStatuses()).toEqual([
      'In Progress 1 33%',
      'Completed 0 0%',
      'On Hold 1 33%',
      'Planning 1 33%',
    ])
  })

  it('limits project progress to my projects', async () => {
    const { user } = await renderDashboard()
    await user.selectOptions(await screen.findByLabelText('Projects to include'), 'My projects')
    await waitFor(async () => expect((await listStatuses())[2]).toBe('On Hold 1 50%'))
  })

  it('shows activity and milestones for the chosen date', async () => {
    await renderDashboard()
    await findCard('Weekly Activity')
    // A Sunday, so the next milestones are on Monday.
    selectDate('2026-12-20')

    const upcoming = await findCard('Upcoming')
    await waitFor(() => expect(upcoming.getByText('21')).toBeVisible())
    expect(upcoming.getAllByRole('listitem')).toHaveLength(3)
    const recent = await findCard('Recent Activity')
    expect(textsOf(recent.getAllByRole('listitem'))[0]).toContain(
      'WEB-2: Redesign the empty cart page',
    )
    const week = screen.getByRole('table', { name: 'Issue and commit activity by day' })
    const days = within(week).getAllByRole('rowheader')
    expect(days).toHaveLength(7)
    expect(days[0]).toHaveTextContent(/^Monday/)
  })

  it('opens an issue from the activity and follows its changes', async () => {
    const { user } = await renderDashboard()
    const recent = await findCard('Recent Activity')
    await user.click(recent.getByRole('link', { name: /^API-4/ }))
    const drawer = within(await screen.findByRole('dialog', { name: 'Issue API-4' }))
    await user.selectOptions(await drawer.findByLabelText('Status'), 'Done')

    await waitFor(() =>
      expect(textsOf(recent.getAllByRole('listitem'))[0]).toBe(
        'Issue completedAPI-4: Document the error response formatJust now',
      ),
    )
    expect(screen.getByLabelText('API Gateway: 2 of 4 issues completed')).toBeInTheDocument()
  })

  it('opens a project from its card or menu', async () => {
    const { router, user } = await renderDashboard()
    const projects = await findCard('Recent Projects')
    expect(projects.getAllByRole('listitem')).toHaveLength(3)
    await user.click(projects.getByRole('button', { name: 'Actions for Web Client' }))
    await user.click(projects.getByRole('button', { name: 'Copy link' }))
    expect(await navigator.clipboard.readText()).toMatch(/\/projects\/web-client$/)
    await user.click(projects.getByRole('link', { name: 'Web Client' }))
    expect(router.state.location.pathname).toBe('/projects/web-client')
  })

  it('offers to create the first project', async () => {
    const { user } = await renderDashboard({ workspaceId: 'ws-mobile' })
    expect(await screen.findByText('This workspace has no projects yet.')).toBeVisible()
    expect(screen.getByText('Nothing happened in this week.')).toBeVisible()
    expect(screen.getByText('Changes to issues will appear here.')).toBeVisible()
    expect(screen.getByText('Nothing is planned for the next two weeks.')).toBeVisible()
    await user.click(screen.getAllByRole('button', { name: 'Create Project' })[0])
    expect(await screen.findByRole('dialog', { name: 'New project' })).toBeVisible()
  })

  it('does not offer creating projects without permission', async () => {
    // Sam is a Member of the Mobile Team.
    await renderDashboard({ workspaceId: 'ws-mobile', userId: 'user-manager' })
    expect(await screen.findByText('This workspace has no projects yet.')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Create Project' })).not.toBeInTheDocument()
  })

  it('shows loading, not zeros', async () => {
    vi.spyOn(dashboardService, 'getDashboard').mockReturnValue(new Promise(() => {}))
    await renderDashboard()
    expect(screen.getByText('Loading dashboard')).toBeInTheDocument()
    expect(screen.queryByText('Total Projects')).not.toBeInTheDocument()
  })

  // The error only appears after TanStack Query's own retries, which take about 7 seconds.
  it('can try again after a failure', { timeout: 20_000 }, async () => {
    const getDashboard = vi
      .spyOn(dashboardService, 'getDashboard')
      .mockRejectedValue(new Error('offline'))
    const { user } = await renderDashboard()
    expect(
      await screen.findByText("We couldn't load the dashboard.", {}, { timeout: 12_000 }),
    ).toBeVisible()
    getDashboard.mockRestore()
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await findCard('Recent Projects')).toBeDefined()
  })
})

describe('dates', () => {
  it('starts weeks on Monday, also across years', () => {
    expect(getWeek('2026-12-30')).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ])
    expect(getWeek('2027-01-03')[0]).toBe('2026-12-28')
    expect(toCalendarDate(new Date(2026, 0, 5))).toBe('2026-01-05')
  })

  it.each([
    [30_000, 'Just now'],
    [5 * 60_000, '5m ago'],
    [2 * 3_600_000, '2h ago'],
    [3 * 86_400_000, '3d ago'],
    [15 * 86_400_000, '2w ago'],
  ])('formats %i ms as %s', (age, expected) => {
    const now = Date.UTC(2026, 11, 30, 12)
    expect(formatTimeAgo(new Date(now - age).toISOString(), now)).toBe(expected)
  })
})
