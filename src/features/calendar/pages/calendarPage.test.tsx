import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppProviders } from '../../../App/providers/AppProviders.tsx'
import { routes } from '../../../App/routes/routes.tsx'
import { useActiveWorkspaceStore } from '../../access/stores/activeWorkspaceStore.ts'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { issueService } from '../../issue/services/issueService.ts'
import { addMonths, getMonthWeeks, isValidMonth } from '../calendarMonth.ts'

async function renderCalendar(search = '') {
  useSessionStore.setState({
    session: {
      user: { id: 'user-demo', fullName: 'Test User', email: 'test@company.com' },
      accessToken: 'token',
    },
  })
  const router = createMemoryRouter(routes, { initialEntries: [`/calendar${search}`] })
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  await screen.findByRole('heading', { level: 1, name: 'Calendar' })
  return { router, user: userEvent.setup() }
}

type User = ReturnType<typeof userEvent.setup>

// The list for narrow screens has the same issues, so tests look inside the grid.
const findGrid = async (month: string) => within(await screen.findByRole('table', { name: month }))
const clickButton = (user: User, name: string) => user.click(screen.getByRole('button', { name }))
const linkTexts = (grid: Awaited<ReturnType<typeof findGrid>>) =>
  grid.queryAllByRole('link').map((link) => link.textContent)

beforeEach(() => {
  localStorage.clear()
  useActiveWorkspaceStore.setState({ activeWorkspaceId: null })
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-30T12:00:00') })
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('months', () => {
  it('covers whole weeks from Monday to Sunday', () => {
    const december = getMonthWeeks('2026-12')
    expect(december).toHaveLength(5)
    expect(december[0][0]).toBe('2026-11-30')
    expect(december.at(-1)?.at(-1)).toBe('2027-01-03')
    // Starts on a Monday and has exactly four weeks.
    expect(getMonthWeeks('2027-02').flat()).toHaveLength(28)
    expect(getMonthWeeks('2027-08')).toHaveLength(6)
  })

  it('moves across years and rejects impossible months', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01')
    expect(addMonths('2027-01', -1)).toBe('2026-12')
    expect(['2027-13', '1999-12', '2100-01', 'soon', ''].some(isValidMonth)).toBe(false)
  })
})

describe('calendar page', () => {
  it('shows issues on their due dates and marks today, overdue and done', async () => {
    await renderCalendar()
    const grid = await findGrid('December 2026')
    expect(linkTexts(grid)).toEqual([
      'Done: Route requests by API version',
      'Overdue: Rate limit login attempts',
      'Health check reports healthy during a restart',
    ])
    const dayOf = (name: RegExp) => grid.getByRole('link', { name }).closest('td')
    expect(dayOf(/Rate limit/)?.querySelector('time')).toHaveAttribute('datetime', '2026-12-29')
    const today = grid.getAllByRole('cell').filter((cell) => cell.hasAttribute('aria-current'))
    expect(today.map((cell) => cell.textContent)).toEqual(['30'])
    expect(screen.getByText('3 issues due this month')).toBeVisible()
  })

  it('moves between months and back to today', async () => {
    const { router, user } = await renderCalendar()
    await findGrid('December 2026')
    await clickButton(user, 'Next month')
    expect(linkTexts(await findGrid('January 2027'))).toHaveLength(4)
    expect(router.state.location.search).toBe('?month=2027-01')
    // The first week starts on December 28. Its two December issues are shown but not counted.
    expect(screen.getByText('2 issues due this month')).toBeVisible()

    await clickButton(user, 'Next month')
    await findGrid('February 2027')
    expect(screen.getByText('No issues due this month')).toBeVisible()
    await clickButton(user, 'Today')
    await findGrid('December 2026')
    expect(router.state.location.search).toBe('')
  })

  it('can show only my issues, and keeps that and the month while an issue is open', async () => {
    const { router, user } = await renderCalendar('?month=2027-01')
    await findGrid('January 2027')
    await user.selectOptions(screen.getByLabelText('Issues to show'), 'Assigned to me')
    const grid = await findGrid('January 2027')
    expect(linkTexts(grid)).toEqual([
      'Overdue: Rate limit login attempts',
      'Send a receipt after each payment',
    ])

    await user.click(grid.getByRole('link', { name: /Send a receipt/ }))
    expect(await screen.findByRole('dialog', { name: 'Issue BILL-1' })).toBeVisible()
    expect(router.state.location.search).toBe('?month=2027-01&show=mine&issue=BILL-1')
  })

  it('leaves out canceled issues and expands a busy day', async () => {
    for (const id of ['api-gateway-4', 'billing-service-2', 'web-client-1', 'web-client-3']) {
      await issueService.updateIssue(id, { dueDate: '2026-12-31' })
    }
    const { user } = await renderCalendar()
    const grid = await findGrid('December 2026')
    expect(grid.queryByText('Support Internet Explorer')).not.toBeInTheDocument()
    // Least important, so it is the one that does not fit.
    expect(grid.queryByText('Document the error response format')).not.toBeInTheDocument()
    await clickButton(user, 'Show 1 more on December 31')
    expect(grid.getByText('Document the error response format')).toBeVisible()
  })

  it('lists only the days with issues for narrow screens', async () => {
    await renderCalendar()
    const list = within(await screen.findByRole('list', { name: 'Days with issues' }))
    expect(list.getAllByRole('heading').map((heading) => heading.textContent)).toEqual([
      'Wednesday, Dec 16',
      'Tuesday, Dec 29',
      'Thursday, Dec 31',
    ])
    expect(list.getByRole('link', { name: /API-2 in API Gateway/ })).toBeVisible()
  })

  it('does not claim there are none while loading', async () => {
    vi.spyOn(issueService, 'getIssues').mockReturnValue(new Promise(() => {}))
    await renderCalendar()
    expect(screen.getByText('Loading calendar')).toBeInTheDocument()
    expect(screen.queryByText(/No issues/)).not.toBeInTheDocument()
  })

  it('moves an issue when its due date changes', async () => {
    const { user } = await renderCalendar('?issue=API-2')
    const drawer = within(await screen.findByRole('dialog', { name: 'Issue API-2' }))
    await user.click(await drawer.findByRole('button', { name: 'Clear due date' }))
    await waitFor(() => expect(screen.getByText('2 issues due this month')).toBeInTheDocument())
  })
})
