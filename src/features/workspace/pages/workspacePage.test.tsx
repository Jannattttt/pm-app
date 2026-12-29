import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { AppProviders } from '../../../App/providers/AppProviders.tsx'
import { routes } from '../../../App/routes/routes.tsx'
import { useActiveWorkspaceStore } from '../../access/stores/activeWorkspaceStore.ts'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { roleService } from '../../roles/services/roleService.ts'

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
