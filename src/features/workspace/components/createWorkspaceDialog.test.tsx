import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppProviders } from '../../../App/providers/AppProviders.tsx'
import { routes } from '../../../App/routes/routes.tsx'
import { accessService } from '../../access/services/accessService.ts'
import { useActiveWorkspaceStore } from '../../access/stores/activeWorkspaceStore.ts'
import { PERMISSIONS } from '../../access/types.ts'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { roleService } from '../../roles/services/roleService.ts'
import { teamService } from '../../teams/services/teamService.ts'
import { workspaceService } from '../services/workspaceService.ts'

async function openDialog(path = '/dashboard') {
  useSessionStore.setState({
    session: {
      user: { id: 'user-demo', fullName: 'Alex Rivera', email: 'alex@company.com' },
      accessToken: 'token',
    },
  })
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: /Switch workspace/ }))
  await user.click(screen.getByRole('button', { name: 'Create Workspace' }))
  const dialog = within(await screen.findByRole('dialog', { name: 'New workspace' }))
  return {
    router,
    user,
    dialog,
    submit: () => user.click(dialog.getByRole('button', { name: 'Create workspace' })),
  }
}

beforeEach(() => {
  localStorage.clear()
  useActiveWorkspaceStore.setState({ activeWorkspaceId: null })
})
afterEach(() => vi.restoreAllMocks())

describe('creating a workspace', () => {
  it('switches to the new, empty workspace', async () => {
    const { router, user, dialog, submit } = await openDialog('/projects/api-gateway')
    await user.type(dialog.getByLabelText('Workspace Name'), '  Design Team ')
    await submit()

    expect(
      await screen.findByRole('button', { name: 'Switch workspace, current: Design Team' }),
    ).toBeVisible()
    expect(router.state.location.pathname).toBe('/dashboard')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(await screen.findByText('No projects yet')).toBeVisible()
  })

  it('makes only the creator a member, as administrator, with the default roles', async () => {
    const { id } = await workspaceService.createWorkspace({ name: 'New', creatorId: 'user-demo' })
    const members = await teamService.getMembers(id)
    expect(members).toHaveLength(1)
    expect(members[0]).toMatchObject({ userId: 'user-demo', role: { permissions: PERMISSIONS } })
    expect((await roleService.getRoles(id)).map(({ name }) => name)).toEqual([
      'Administrator',
      'Project Manager',
      'Member',
    ])
    const others = await accessService.getMemberships('user-manager')
    expect(others.map(({ workspace }) => workspace.name)).toEqual(['Platform Team', 'Mobile Team'])
  })

  it('needs a name the person does not use yet', async () => {
    const { user, dialog, submit } = await openDialog()
    await submit()
    expect(await dialog.findByText('Workspace name is required')).toBeVisible()

    const input = dialog.getByLabelText('Workspace Name')
    await user.type(input, 'mobile team')
    await submit()
    expect(await dialog.findByText(/You already belong to a workspace/)).toBeVisible()
    await user.type(input, ' 2')
    await waitFor(() =>
      expect(dialog.queryByText(/You already belong to a workspace/)).not.toBeInTheDocument(),
    )
  })

  it('accepts a name that only others use, without revealing it', async () => {
    await workspaceService.createWorkspace({ name: 'Secret', creatorId: 'user-demo' })
    await expect(
      workspaceService.createWorkspace({ name: 'Secret', creatorId: 'user-manager' }),
    ).resolves.toMatchObject({ name: 'Secret' })
  })

  it('keeps the dialog open when creating fails', async () => {
    vi.spyOn(workspaceService, 'createWorkspace').mockRejectedValue(new Error('Offline'))
    const { user, dialog, submit } = await openDialog()
    await user.type(dialog.getByLabelText('Workspace Name'), 'Design Team')
    await submit()
    expect(await dialog.findByRole('alert')).toHaveTextContent('could not create the workspace')
    expect(dialog.getByLabelText('Workspace Name')).toHaveValue('Design Team')
  })
})
