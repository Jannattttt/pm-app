import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { useActiveWorkspaceStore } from '../../features/access/stores/activeWorkspaceStore.ts'
import { useSessionStore } from '../../features/auth/stores/sessionStore.ts'
import { AppProviders } from '../providers/AppProviders.tsx'
import { routes } from './routes.tsx'

vi.mock('../../features/teams/pages/TeamsPage.tsx', () => {
  throw new Error('Download failed')
})

function renderRoute(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  return { router, user: userEvent.setup() }
}

beforeEach(() => {
  useActiveWorkspaceStore.setState({ activeWorkspaceId: null })
  useSessionStore.setState({
    session: {
      user: { id: 'user-demo', fullName: 'Alex Rivera', email: 'alex@company.com' },
      accessToken: 'token',
    },
  })
  // React Router logs the failed download.
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
})
afterEach(() => vi.restoreAllMocks())

it('opens the dashboard from the root address', async () => {
  const { router } = renderRoute('/')

  expect(await screen.findByRole('heading', { level: 1 })).toBeVisible()
  expect(router.state.location.pathname).toBe('/dashboard')
})

it('keeps the navigation usable when a page cannot be downloaded', async () => {
  const { user } = renderRoute('/teams')

  expect(await screen.findByRole('heading', { name: "We couldn't load this page" })).toBeVisible()
  expect(screen.getByRole('button', { name: 'Reload page' })).toBeVisible()

  await user.click(screen.getByRole('link', { name: 'Settings' }))
  expect(await screen.findByRole('heading', { name: 'Settings', level: 1 })).toBeVisible()
})
