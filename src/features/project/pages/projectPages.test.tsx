import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppProviders } from '../../../App/providers/AppProviders.tsx'
import { routes } from '../../../App/routes/routes.tsx'
import { useActiveWorkspaceStore } from '../../access/stores/activeWorkspaceStore.ts'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { projectService } from '../services/projectService.ts'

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
  await screen.findByRole('table')
  return { router, user: userEvent.setup() }
}

const clickButton = (user: ReturnType<typeof userEvent.setup>, name: string) =>
  user.click(screen.getByRole('button', { name }))
const findHeading = (name: string) => screen.findByRole('heading', { level: 1, name })

beforeEach(() => {
  localStorage.clear()
  useActiveWorkspaceStore.setState({ activeWorkspaceId: null })
})
afterEach(() => vi.restoreAllMocks())

describe('ProjectsPage', () => {
  it('lists projects and links to them', async () => {
    const { user } = await renderRoute('/projects')
    const row = screen.getByRole('row', { name: /^Billing Service/ })
    expect(row).toHaveTextContent('BILL2')

    await user.click(within(row).getByRole('link', { name: 'Billing Service' }))
    expect(await findHeading('Billing Service')).toBeVisible()
  })

  it.each(['New project', 'Add project'])('%s creates a project and opens it', async (button) => {
    const { router, user } = await renderRoute('/projects')
    await clickButton(user, button)
    await user.type(screen.getByLabelText('Project Name'), 'Data Pipeline')
    await user.type(screen.getByLabelText('Key'), 'data')
    await user.click(screen.getByRole('radio', { name: 'purple' }))
    await clickButton(user, 'Create project')

    expect(await findHeading('Data Pipeline')).toBeVisible()
    expect(router.state.location.pathname).toMatch(/^\/projects\/.+/)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Data Pipeline' })).toBeVisible()
    expect(await screen.findByRole('row', { name: /Alex Rivera/ })).toBeVisible()
    const [created] = (await projectService.getProjects('ws-platform')).slice(-1)
    expect(created).toMatchObject({ key: 'DATA', color: 'purple', memberCount: 1 })
  })

  it('validates the form and reports a taken name or key', async () => {
    const { user } = await renderRoute('/projects')
    await clickButton(user, 'New project')
    await user.type(screen.getByLabelText('Key'), '1')
    await clickButton(user, 'Create project')
    expect(await screen.findByText('Project name is required')).toBeVisible()
    expect(screen.getByText(/Use 2 to 5 letters/)).toBeVisible()

    await user.type(screen.getByLabelText('Project Name'), 'web client')
    await user.clear(screen.getByLabelText('Key'))
    await user.type(screen.getByLabelText('Key'), 'web')
    await clickButton(user, 'Create project')
    expect(await screen.findByText('Another project already has this name.')).toBeVisible()

    await user.type(screen.getByLabelText('Project Name'), ' 2')
    await clickButton(user, 'Create project')
    expect(await screen.findByText('Another project already uses this key.')).toBeVisible()
  })

  it('offers no changes to people without permission', async () => {
    const { user } = await renderRoute('/projects', 'user-member')
    expect(screen.queryByRole('button', { name: 'New project' })).not.toBeInTheDocument()

    await user.click(screen.getAllByRole('link', { name: 'Web Client' })[0])
    await findHeading('Web Client')
    expect(await screen.findByRole('row', { name: /Taylor Kim/ })).toBeVisible()
    for (const name of [/Edit/, /Delete/, /Add member/, /Remove/]) {
      expect(screen.queryByRole('button', { name })).not.toBeInTheDocument()
    }
  })
})

describe('ProjectPage', () => {
  it('edits the project but not its key', async () => {
    const { user } = await renderRoute('/projects/web-client')
    await clickButton(user, 'Edit project')
    expect(screen.getByLabelText('Key')).toHaveAttribute('readonly')
    await user.clear(screen.getByLabelText('Project Name'))
    await user.type(screen.getByLabelText('Project Name'), 'Web App')
    await clickButton(user, 'Save changes')

    expect(await findHeading('Web App')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Web App' })).toBeVisible()
  })

  it('deletes the project after confirmation, without showing "not found"', async () => {
    const { router, user } = await renderRoute('/projects/web-client')
    await clickButton(user, 'Delete')
    await clickButton(user, 'Delete project')

    await findHeading('Projects')
    expect(router.state.location.pathname).toBe('/projects')
    await waitFor(() =>
      expect(screen.queryByRole('link', { name: 'Web Client' })).not.toBeInTheDocument(),
    )
  })

  it('adds and removes members', async () => {
    const { user } = await renderRoute('/projects/billing-service')
    await clickButton(user, 'Add member')
    const person = screen.getByLabelText('Person')
    await waitFor(() => expect(person).toBeEnabled())
    expect(within(person).queryByRole('option', { name: /Alex/ })).not.toBeInTheDocument()
    await user.selectOptions(person, 'user-member')
    await clickButton(user, 'Add to project')
    expect(await screen.findByRole('row', { name: /Taylor Kim/ })).toBeVisible()

    await clickButton(user, 'Remove Sam Lee')
    await clickButton(user, 'Remove')
    await waitFor(() =>
      expect(screen.queryByRole('row', { name: /Sam Lee/ })).not.toBeInTheDocument(),
    )
  })
})

describe('loading projects', () => {
  it('does not claim there are none while loading', async () => {
    vi.spyOn(projectService, 'getProjects').mockReturnValue(new Promise(() => {}))
    void renderRoute('/dashboard').catch(() => {})
    expect(await screen.findByText('Loading projects')).toBeInTheDocument()
    expect(screen.queryByText('No projects yet')).not.toBeInTheDocument()
  })
})
