import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppProviders } from '../../../App/providers/AppProviders.tsx'
import { routes } from '../../../App/routes/routes.tsx'
import { useActiveWorkspaceStore } from '../../access/stores/activeWorkspaceStore.ts'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { projectService } from '../../project/services/projectService.ts'
import { roleService } from '../../roles/services/roleService.ts'
import { workspaceService } from '../services/workspaceService.ts'

async function renderWorkspace(userId = 'user-demo') {
  useSessionStore.setState({
    session: {
      user: { id: userId, fullName: 'Test User', email: 'test@company.com' },
      accessToken: 'token',
    },
  })
  const router = createMemoryRouter(routes, { initialEntries: ['/workspace'] })
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  await screen.findByRole('table', { name: 'Roles' })
  return userEvent.setup()
}

const clickButton = (user: ReturnType<typeof userEvent.setup>, name: string) =>
  user.click(screen.getByRole('button', { name }))
const getRow = (name: RegExp) => screen.getByRole('row', { name })

beforeEach(() => {
  localStorage.clear()
  useActiveWorkspaceStore.setState({ activeWorkspaceId: null })
})

afterEach(() => vi.restoreAllMocks())

const findSwitcher = (name: string) =>
  screen.findByRole('button', { name: `Switch workspace, current: ${name}` })

describe('renaming', () => {
  it('shows the new name everywhere', async () => {
    const user = await renderWorkspace()
    const input = screen.getByLabelText('Workspace Name')
    expect(input).toHaveValue('Platform Team')
    await user.clear(input)
    await user.type(input, 'Core Team')
    await clickButton(user, 'Save name')
    expect(await screen.findByText('Workspace renamed')).toBeVisible()
    expect(await findSwitcher('Core Team')).toBeVisible()

    // Changing only upper and lower case keeps the same name for the person.
    await user.clear(input)
    await user.type(input, 'CORE team')
    await clickButton(user, 'Save name')
    expect(await findSwitcher('CORE team')).toBeVisible()
  })

  it("rejects the name of the person's other workspace", async () => {
    const user = await renderWorkspace()
    const input = screen.getByLabelText('Workspace Name')
    await user.clear(input)
    await user.type(input, 'mobile team')
    await clickButton(user, 'Save name')
    expect(await screen.findByText(/You already belong to a workspace/)).toBeVisible()
    expect(await findSwitcher('Platform Team')).toBeVisible()
  })
})

describe('deleting', () => {
  it('asks for the name, deletes everything and opens another workspace', async () => {
    const user = await renderWorkspace()
    await clickButton(user, 'Delete workspace')
    const dialog = within(screen.getByRole('dialog', { name: 'Delete workspace?' }))
    const confirm = dialog.getByRole('button', { name: 'Delete workspace' })
    const input = dialog.getByLabelText('Type "Platform Team" to confirm')
    await user.type(input, 'Platform')
    expect(confirm).toBeDisabled()
    await user.type(input, ' Team')
    await user.click(confirm)

    expect(await findSwitcher('Mobile Team')).toBeVisible()
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Good')
    expect(await projectService.getProjects('ws-platform')).toEqual([])
    expect(await roleService.getRoles('ws-platform')).toEqual([])
  })

  it('keeps the dialog open when deleting fails', async () => {
    vi.spyOn(workspaceService, 'deleteWorkspace').mockRejectedValue(new Error('Offline'))
    const user = await renderWorkspace()
    await clickButton(user, 'Delete workspace')
    const dialog = within(screen.getByRole('dialog', { name: 'Delete workspace?' }))
    await user.type(dialog.getByRole('textbox'), 'Platform Team')
    await user.click(dialog.getByRole('button', { name: 'Delete workspace' }))
    expect(await dialog.findByRole('alert')).toHaveTextContent('could not delete the workspace')
  })

  it("never deletes someone's only workspace", async () => {
    await workspaceService.deleteWorkspace({ workspaceId: 'ws-mobile', userId: 'user-demo' })
    await renderWorkspace()
    expect(screen.getByText(/This is your only workspace/)).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Delete workspace' })).not.toBeInTheDocument()
    await expect(
      workspaceService.deleteWorkspace({ workspaceId: 'ws-platform', userId: 'user-demo' }),
    ).rejects.toThrow('only workspace')
  })

  it('needs its own permission', async () => {
    await roleService.updateRole('ws-platform', 'project-manager', {
      name: 'Project Manager',
      permissions: ['workspace:manage'],
    })
    await renderWorkspace('user-manager')
    expect(screen.getByLabelText('Workspace Name')).toBeVisible()
    expect(screen.queryByRole('heading', { name: 'Delete workspace' })).not.toBeInTheDocument()
  })
})

describe('roles', () => {
  it('lists roles and protects Administrator', async () => {
    await renderWorkspace()
    expect(getRow(/^Administrator/)).toHaveTextContent('All permissions')
    expect(within(getRow(/^Administrator/)).queryByRole('button')).not.toBeInTheDocument()
    expect(getRow(/^Project Manager/)).toHaveTextContent('Create projects, Manage projects, Create and edit issues')
  })

  it('creates a role with the chosen permissions, in this workspace only', async () => {
    const user = await renderWorkspace()
    await clickButton(user, 'New role')
    await user.type(screen.getByLabelText('Role Name'), 'Recruiter')
    await user.click(screen.getByRole('checkbox', { name: /Invite members/ }))
    await clickButton(user, 'Create role')

    expect(await screen.findByRole('row', { name: /^Recruiter/ })).toHaveTextContent(
      'Invite members',
    )
    const otherRoles = await roleService.getRoles('ws-mobile')
    expect(otherRoles.map(({ name }) => name)).not.toContain('Recruiter')
  })

  it('requires a unique name', async () => {
    const user = await renderWorkspace()
    await clickButton(user, 'New role')
    await clickButton(user, 'Create role')
    expect(await screen.findByText('Role name is required')).toBeVisible()

    await user.type(screen.getByLabelText('Role Name'), 'member')
    await clickButton(user, 'Create role')
    expect(await screen.findByText('Another role already has this name.')).toBeVisible()
  })

  it('edits permissions', async () => {
    const user = await renderWorkspace()
    await clickButton(user, 'Edit Member')
    expect(screen.getByRole('checkbox', { name: /Create and edit issues/ })).toBeChecked()
    await user.click(screen.getByRole('checkbox', { name: /Create and edit issues/ }))
    await clickButton(user, 'Save changes')
    await waitFor(() => expect(getRow(/^Member/)).toHaveTextContent('View only'))
  })

  it('deletes only unused roles', async () => {
    await roleService.createRole('ws-platform', { name: 'Unused', permissions: [] })
    const user = await renderWorkspace()

    await clickButton(user, 'Delete Member')
    await clickButton(user, 'Delete role')
    expect(await screen.findByRole('alert')).toHaveTextContent('still use this role')
    await clickButton(user, 'Cancel')

    await clickButton(user, 'Delete Unused')
    await clickButton(user, 'Delete role')
    await waitFor(() =>
      expect(screen.queryByRole('row', { name: /^Unused/ })).not.toBeInTheDocument(),
    )
  })

  it('locks permissions the editor does not hold, and keeps them when saving', async () => {
    await roleService.updateRole('ws-platform', 'member', {
      name: 'Member',
      permissions: ['workspace:manage'],
    })
    const user = await renderWorkspace('user-member')
    await clickButton(user, 'Edit Project Manager')

    const createProjects = screen.getByRole('checkbox', { name: /Create projects/ })
    expect(createProjects).toBeChecked()
    expect(createProjects).toBeDisabled()
    await user.type(screen.getByLabelText('Role Name'), ' 2')
    await clickButton(user, 'Save changes')

    expect(await screen.findByRole('row', { name: /^Project Manager 2/ })).toHaveTextContent(
      'Create projects, Manage projects, Create and edit issues',
    )
  })
})
