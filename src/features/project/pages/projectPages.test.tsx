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
  if (path === '/projects') await screen.findAllByRole('table', { name: / projects$/ })
  else await screen.findByRole('heading', { level: 1 })
  return { router, user: userEvent.setup() }
}

const clickButton = (user: ReturnType<typeof userEvent.setup>, name: string) =>
  user.click(screen.getByRole('button', { name }))
const openMenu = (user: ReturnType<typeof userEvent.setup>) => clickButton(user, 'Project actions')
const openMembers = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(await screen.findByRole('button', { name: /^View \d+ project member/ }))
  await screen.findByRole('table', { name: 'Project members' })
}
const findHeading = (name: string) => screen.findByRole('heading', { level: 1, name })

beforeEach(() => {
  localStorage.clear()
  useActiveWorkspaceStore.setState({ activeWorkspaceId: null })
})
afterEach(() => vi.restoreAllMocks())

describe('ProjectsPage', () => {
  it('lists projects and links to them', async () => {
    const { user } = await renderRoute('/projects')
    const onHold = screen.getByRole('table', { name: 'On Hold projects' })
    const row = within(onHold).getByRole('row', { name: /Billing Service/ })
    expect(row).toHaveTextContent(/^BILL.*2$/)

    await user.click(within(row).getByRole('link', { name: 'Billing Service' }))
    expect(await findHeading('Billing Service')).toBeVisible()
  })

  it.each(['New project', 'Add project'])('%s creates a project and opens it', async (button) => {
    const { router, user } = await renderRoute('/projects')
    await clickButton(user, button)
    await user.type(await screen.findByLabelText('Project Name'), 'Data Pipeline')
    await user.type(screen.getByLabelText('Key'), 'data')
    expect(screen.getByLabelText('Status')).toHaveDisplayValue('Planning')
    await user.click(screen.getByRole('radio', { name: 'purple' }))
    await clickButton(user, 'Create project')

    expect(await findHeading('Data Pipeline')).toBeVisible()
    expect(router.state.location.pathname).toMatch(/^\/projects\/.+/)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Data Pipeline' })).toBeVisible()
    expect(await screen.findByText('No issues in this project yet.')).toBeVisible()
    await openMembers(user)
    expect(screen.getByRole('row', { name: /^Alex Rivera/ })).toHaveTextContent('Project Lead')
    const [created] = (await projectService.getProjects('ws-platform')).slice(-1)
    expect(created).toMatchObject({ key: 'DATA', color: 'purple', status: 'planning', memberCount: 1 })
  })

  it('starts a project with the status of its group', async () => {
    const { user } = await renderRoute('/projects')
    await clickButton(user, 'Add a project to On Hold')
    expect(screen.getByLabelText('Status')).toHaveDisplayValue('On Hold')
  })

  it('validates the form and reports a taken name or key', async () => {
    const { user } = await renderRoute('/projects')
    await clickButton(user, 'New project')
    await user.type(await screen.findByLabelText('Key'), '1')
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
    await openMembers(user)
    expect(screen.getByRole('row', { name: /^Taylor Kim/ })).toHaveTextContent('Designer')
    for (const name of [/Project actions/, /Add member/, /Change project role/, /Remove/]) {
      expect(screen.queryByRole('button', { name })).not.toBeInTheDocument()
    }
  })
})

describe('ProjectPage', () => {
  it('edits the project but not its key', async () => {
    const { user } = await renderRoute('/projects/web-client')
    await openMenu(user)
    await clickButton(user, 'Edit project')
    expect(screen.getByLabelText('Key')).toHaveAttribute('readonly')
    await user.clear(screen.getByLabelText('Project Name'))
    await user.type(screen.getByLabelText('Project Name'), 'Web App')
    await clickButton(user, 'Save changes')

    expect(await findHeading('Web App')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Web App' })).toBeVisible()
  })

  it('changes the status, also on the dashboard', async () => {
    const { router, user } = await renderRoute('/projects/web-client')
    await openMenu(user)
    await clickButton(user, 'Edit project')
    await user.selectOptions(screen.getByLabelText('Status'), 'Completed')
    await clickButton(user, 'Save changes')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByText('Completed', { selector: 'header span' })).toBeVisible()

    await router.navigate('/dashboard')
    const progress = await screen.findByRole('region', { name: 'Project Progress' })
    await waitFor(() => expect(progress).toHaveTextContent('Completed 1 33%'))
  })

  it('deletes the project after confirmation, without showing "not found"', async () => {
    const { router, user } = await renderRoute('/projects/web-client')
    await openMenu(user)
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
    await waitFor(() => expect(screen.getByRole('button', { name: 'Add member' })).toBeEnabled())
    await clickButton(user, 'Add member')
    const person = screen.getByLabelText('Person')
    await waitFor(() => expect(person).toBeEnabled())
    expect(within(person).queryByRole('option', { name: /Alex/ })).not.toBeInTheDocument()
    await user.selectOptions(person, 'user-member')
    await clickButton(user, 'Add to project')
    expect(await screen.findByRole('alert')).toHaveTextContent('Choose a role')
    await user.selectOptions(screen.getByLabelText('Project Role'), 'QA Engineer')
    await clickButton(user, 'Add to project')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await openMembers(user)
    expect(await screen.findByRole('row', { name: /^Taylor Kim/ })).toHaveTextContent('QA Engineer')

    await clickButton(user, 'Remove Sam Lee')
    await clickButton(user, 'Remove')
    await waitFor(() =>
      expect(screen.queryByRole('row', { name: /^Sam Lee/ })).not.toBeInTheDocument(),
    )
  })
})

describe('project roles', () => {
  it('lets a project manager change a role in one project only', async () => {
    const { user } = await renderRoute('/projects/web-client', 'user-manager')
    await openMembers(user)
    await clickButton(user, 'Change project role for Taylor Kim')
    expect(screen.getByRole('button', { name: 'Save role' })).toBeDisabled()
    await user.selectOptions(screen.getByLabelText('Project Role'), 'Project Lead')
    await clickButton(user, 'Save role')

    await waitFor(() =>
      expect(screen.getByRole('row', { name: /^Taylor Kim/ })).toHaveTextContent('Project Lead'),
    )
    const elsewhere = await projectService.getMembers('api-gateway')
    expect(elsewhere.find(({ userId }) => userId === 'user-member')?.role).toBe('developer')
  })

  it('keeps projects saved before roles existed', async () => {
    const saved = { id: 'old', workspaceId: 'ws-platform', key: 'OLD', name: 'Old', color: 'sky' }
    localStorage.setItem(
      'pm-app-mock-projects',
      JSON.stringify([{ ...saved, description: '', memberIds: ['user-demo'] }]),
    )
    await expect(projectService.getMembers('old')).resolves.toMatchObject([
      { userId: 'user-demo', role: 'developer' },
    ])
    // They also had no status.
    const [project] = await projectService.getProjects('ws-platform')
    expect(project.status).toBe('planning')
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
