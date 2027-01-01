import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { accessService } from '../../features/access/services/accessService.ts'
import { useActiveWorkspaceStore } from '../../features/access/stores/activeWorkspaceStore.ts'
import { useSessionStore } from '../../features/auth/stores/sessionStore.ts'
import { AppProviders } from '../providers/AppProviders.tsx'
import { routes } from './routes.tsx'

async function renderRoute(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  await screen.findByRole('heading', { level: 1 })
  return { router, user: userEvent.setup() }
}

const getButton = (name: string | RegExp) => screen.getByRole('button', { name })

function signInAs(userId: string) {
  useSessionStore.setState({
    session: {
      user: { id: userId, fullName: 'Alex Rivera', email: 'alex@company.com' },
      accessToken: 'token',
    },
  })
}

beforeEach(() => {
  useActiveWorkspaceStore.setState({ activeWorkspaceId: null })
  signInAs('user-demo')
})
afterEach(() => vi.restoreAllMocks())

describe('routing', () => {
  it('sends signed-out visitors to login', async () => {
    useSessionStore.setState({ session: null })
    await renderRoute('/issues')
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeVisible()
  })

  it.each([
    ['/dashboard', 'Dashboard'],
    ['/projects', 'Projects', 'Project'],
    ['/my-issues', 'My Issues'],
    ['/issues', 'All Issues'],
    ['/projects/api-gateway', 'API Gateway'],
    ['/backlog', 'Backlog'],
    ['/teams', 'Teams'],
    ['/notifications', 'Notifications'],
    ['/calendar', 'Calendar'],
    ['/settings', 'Settings'],
  ])('shows the page, breadcrumb and active link for %s', async (path, title, linkName = title) => {
    await renderRoute(path)

    // The dashboard greets the person instead of showing its title.
    const heading = path === '/dashboard' ? 'Good' : title
    expect(screen.getByRole('heading', { level: 1, name: new RegExp(`^${heading}`) })).toBeVisible()
    const breadcrumbs = within(screen.getByRole('navigation', { name: 'Breadcrumb' }))
    expect(breadcrumbs.getByText(title)).toHaveAttribute('aria-current', 'page')
    const sidebar = within(screen.getByRole('complementary', { name: 'Workspace navigation' }))
    expect(sidebar.getByRole('link', { current: 'page' })).toHaveAccessibleName(
      expect.stringContaining(linkName),
    )
  })

  it('handles an unknown project', async () => {
    await renderRoute('/projects/unknown')
    expect(screen.getByRole('heading', { name: 'Project not found' })).toBeVisible()
  })
})

describe('permissions', () => {
  it('hides workspace management and project creation from members', async () => {
    signInAs('user-member')
    const { user } = await renderRoute('/dashboard')

    expect(getButton('New Issue')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Add project' })).not.toBeInTheDocument()

    await user.click(getButton(/Switch workspace/))
    expect(getButton('Platform Team')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Mobile Team' })).not.toBeInTheDocument()
    expect(screen.queryByText('Manage Workspace')).not.toBeInTheDocument()
    expect(screen.queryByText('Create Workspace')).not.toBeInTheDocument()
  })

  it('blocks a restricted page opened by its address', async () => {
    signInAs('user-member')
    await renderRoute('/workspace')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent("You don't have access")
  })

  it("uses the role held in the active workspace", async () => {
    signInAs('user-manager')
    const { user } = await renderRoute('/dashboard')
    expect(getButton('Add project')).toBeVisible()

    await user.click(getButton(/Switch workspace/))
    await user.click(getButton('Mobile Team'))

    expect(await screen.findByText('No projects yet')).toBeVisible()
    expect(screen.queryByRole('button', { name: /project/ })).not.toBeInTheDocument()
  })

  it('stays in the same workspace after a reload', async () => {
    const { user } = await renderRoute('/dashboard')
    await user.click(getButton(/Switch workspace/))
    await user.click(getButton('Mobile Team'))
    const stored = sessionStorage.getItem('pm-app-active-workspace') ?? ''
    cleanup()

    useActiveWorkspaceStore.setState({ activeWorkspaceId: null })
    sessionStorage.setItem('pm-app-active-workspace', stored)
    await useActiveWorkspaceStore.persist.rehydrate()
    await renderRoute('/dashboard')
    expect(getButton('Switch workspace, current: Mobile Team')).toBeVisible()
  })

  it('shows nothing of the app to a user without a workspace', async () => {
    signInAs('unknown-user')
    const { user } = await renderRoute('/dashboard')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent("You don't belong")
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()

    await user.click(getButton('Sign out'))
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeVisible()
  })

  it('keeps the app hidden while permissions load', async () => {
    vi.spyOn(accessService, 'getMemberships').mockReturnValue(new Promise(() => {}))
    void renderRoute('/dashboard').catch(() => {})
    expect(await screen.findByText('Loading your workspace')).toBeInTheDocument()
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
  })
})

describe('sidebar', () => {
  it('collapses to icons with tooltips and expands again', async () => {
    const { user } = await renderRoute('/dashboard')

    await user.click(getButton('Collapse sidebar'))
    expect(screen.getByRole('link', { name: 'All Issues' })).toHaveAttribute('title', 'All Issues')

    await user.click(getButton('Expand sidebar'))
    expect(screen.getByRole('link', { name: 'All Issues' })).not.toHaveAttribute('title')
  })

  it('groups navigation into titled sections', async () => {
    await renderRoute('/dashboard')
    const projects = within(screen.getByRole('region', { name: 'Projects' }))
    await projects.findByRole('link', { name: 'API Gateway' })
    const linksIn = (section: string) =>
      within(screen.getByRole('region', { name: section }))
        .getAllByRole('link')
        .map((link) => link.getAttribute('href'))

    expect(linksIn('Workspace')).toEqual([
      '/dashboard',
      '/projects',
      '/my-issues',
      '/issues',
      '/backlog',
      '/teams',
    ])
    expect(linksIn('Personal')).toEqual(['/notifications', '/calendar', '/settings'])
    expect(linksIn('Projects')).toContain('/projects/api-gateway')
  })

  it('switches workspace, leaves the old project and shows the empty state', async () => {
    const { router, user } = await renderRoute('/projects/api-gateway')

    await user.click(getButton(/Switch workspace/))
    await user.click(getButton('Mobile Team'))

    await waitFor(() => expect(router.state.location.pathname).toBe('/dashboard'))
    expect(await screen.findByText('No projects yet')).toBeVisible()
    expect(screen.queryByRole('link', { name: 'API Gateway' })).not.toBeInTheDocument()
  })
})

describe('mobile drawer', () => {
  async function openDrawer(user: ReturnType<typeof userEvent.setup>) {
    await user.click(getButton('Open navigation menu'))
    return screen.getByRole('dialog', { name: 'Navigation menu' })
  }

  it('closes from the close button and the backdrop', async () => {
    const { user } = await renderRoute('/dashboard')

    await openDrawer(user)
    await user.click(getButton('Close navigation menu'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    fireEvent.click(await openDrawer(user))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes after navigating', async () => {
    const { user } = await renderRoute('/dashboard')

    const drawer = await openDrawer(user)
    await user.click(within(drawer).getByRole('link', { name: 'Settings' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Settings' })).toBeVisible()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('menus', () => {
  it.each([
    [/Switch workspace/, 'Create Workspace'],
    [/Notifications/, 'View all notifications'],
    [/User menu/, 'Profile Settings'],
  ])('%s closes on Escape and on an outside click', async (name, content) => {
    const { user } = await renderRoute('/dashboard')
    const trigger = getButton(name)

    await user.click(trigger)
    expect(screen.getByText(content)).toBeVisible()
    await user.keyboard('{Escape}')
    expect(screen.queryByText(content)).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()

    await user.click(trigger)
    await user.click(screen.getByRole('heading', { level: 1 }))
    expect(screen.queryByText(content)).not.toBeInTheDocument()
  })

  it('opens workspace management from the switcher', async () => {
    const { user } = await renderRoute('/dashboard')

    await user.click(getButton(/Switch workspace/))
    await user.click(screen.getByRole('link', { name: 'Manage Workspace' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Workspace' })).toBeVisible()
  })

  it('signs out', async () => {
    const { router, user } = await renderRoute('/teams')

    await user.click(getButton(/User menu/))
    await user.click(getButton('Sign out'))

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeVisible()
    await waitFor(() => expect(useSessionStore.getState().session).toBeNull())
    // Whoever signs in next starts on the dashboard, not on this page.
    expect(router.state.location.state).toBeNull()
  })
})

describe('search', () => {
  it('opens the results page for the entered text and ignores blank searches', async () => {
    const { router, user } = await renderRoute('/dashboard')
    const input = screen.getByRole('searchbox', { name: 'Search issues and projects' })

    await user.type(input, '  {Enter}')
    expect(router.state.location.pathname).toBe('/dashboard')

    await user.clear(input)
    await user.type(input, 'login & signup{Enter}')
    expect(await screen.findByText(/results for "login & signup"/)).toBeVisible()
    expect(input).toHaveValue('login & signup')

    await router.navigate('/projects')
    await waitFor(() => expect(input).toHaveValue(''))
  })

  it('moves focus into the compact search and back on Escape', async () => {
    const { user } = await renderRoute('/dashboard')

    await user.click(getButton('Open search'))
    expect(screen.getByRole('searchbox')).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(getButton('Open search')).toHaveFocus()
  })
})

describe('create actions', () => {
  it('Create Workspace opens its dialog', async () => {
    const { user } = await renderRoute('/dashboard')

    await user.click(getButton(/Switch workspace/))
    await user.click(getButton('Create Workspace'))
    expect(await screen.findByRole('dialog', { name: 'New workspace' })).toBeVisible()

    await user.click(getButton('Cancel'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
