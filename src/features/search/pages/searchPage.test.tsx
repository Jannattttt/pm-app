import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppProviders } from '../../../App/providers/AppProviders.tsx'
import { routes } from '../../../App/routes/routes.tsx'
import { useActiveWorkspaceStore } from '../../access/stores/activeWorkspaceStore.ts'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { issueService } from '../../issue/services/issueService.ts'
import { searchService } from '../services/searchService.ts'

async function renderSearch(query: string) {
  useSessionStore.setState({
    session: {
      user: { id: 'user-demo', fullName: 'Test User', email: 'test@company.com' },
      accessToken: 'token',
    },
  })
  const router = createMemoryRouter(routes, {
    initialEntries: [`/search?${new URLSearchParams({ q: query })}`],
  })
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  await screen.findByRole('heading', { level: 1, name: 'Search' })
  return { router, user: userEvent.setup() }
}

const searchKeys = async (query: string) => {
  const { projects, issues } = await searchService.search('ws-platform', query)
  return { projects: projects.map(({ key }) => key), issues: issues.map(({ key }) => key) }
}

beforeEach(() => {
  localStorage.clear()
  useActiveWorkspaceStore.setState({ activeWorkspaceId: null })
})
afterEach(() => vi.restoreAllMocks())

describe('matching', () => {
  it('needs every word, in any order and any case', async () => {
    expect((await searchKeys('PAGE cart')).issues).toEqual(['WEB-2'])
    expect((await searchKeys('cart receipt')).issues).toEqual([])
  })

  it('puts matches in the title before those in the description', async () => {
    expect(await searchKeys('rate')).toEqual({ projects: ['API'], issues: ['API-2'] })
    await issueService.updateIssue('web-client-3', { description: 'Like the empty cart page.' })
    // WEB-3 is newer, but only its description matches.
    expect((await searchKeys('cart')).issues).toEqual(['WEB-2', 'WEB-3'])
  })

  it('puts an exact ID first', async () => {
    await issueService.updateIssue('web-client-3', { title: 'Follow up on api-2' })
    expect((await searchKeys('api-2')).issues).toEqual(['API-2', 'WEB-3'])
  })

  it('finds nothing for a blank search', async () => {
    expect(await searchKeys('  ')).toEqual({ projects: [], issues: [] })
  })
})

describe('search page', () => {
  it('lists projects and issues, and fills in the search field', async () => {
    await renderSearch('billing')
    const projects = await screen.findByRole('table', { name: 'Projects' })
    expect(within(projects).getByRole('link', { name: 'Billing Service' })).toHaveAttribute(
      'href',
      '/projects/billing-service',
    )
    expect(screen.queryByRole('table', { name: 'Issues' })).not.toBeInTheDocument()
    expect(screen.getByText(/^1 result for "billing" in/)).toBeVisible()
    expect(screen.getByRole('searchbox')).toHaveValue('billing')
  })

  it('opens an issue on top of the results and keeps the search', async () => {
    const { router, user } = await renderSearch('cart')
    await user.click(await screen.findByRole('link', { name: 'Redesign the empty cart page' }))
    expect(await screen.findByRole('dialog', { name: 'Issue WEB-2' })).toBeVisible()
    expect(router.state.location.search).toBe('?q=cart&issue=WEB-2')
  })

  it('updates the results when an issue changes', async () => {
    const { user } = await renderSearch('cart')
    await user.click(await screen.findByRole('link', { name: 'Redesign the empty cart page' }))
    await user.selectOptions(await screen.findByLabelText('Status'), 'Done')
    const table = screen.getByRole('table', { name: 'Issues', hidden: true })
    await waitFor(() => expect(within(table).getByText('Done')).toBeInTheDocument())
  })

  it('says when nothing matches, and explains an empty search', async () => {
    const { router } = await renderSearch('zebra')
    expect(await screen.findByText('Nothing matches your search')).toBeVisible()
    await router.navigate('/search')
    expect(await screen.findByText('What are you looking for?')).toBeVisible()
  })

  it('does not claim there are no results while loading', async () => {
    vi.spyOn(searchService, 'search').mockReturnValue(new Promise(() => {}))
    await renderSearch('cart')
    expect(screen.getByText('Loading results')).toBeInTheDocument()
    expect(screen.queryByText('Nothing matches your search')).not.toBeInTheDocument()
  })

  // The error only appears after TanStack Query's own retries, which take about 7 seconds.
  it('can try again after an error', { timeout: 20_000 }, async () => {
    vi.spyOn(searchService, 'search').mockRejectedValue(new Error('offline'))
    const { user } = await renderSearch('cart')
    const retry = await screen.findByRole('button', { name: 'Try again' }, { timeout: 12_000 })
    vi.restoreAllMocks()
    await user.click(retry)
    expect(await screen.findByRole('table', { name: 'Issues' })).toBeVisible()
  })
})
