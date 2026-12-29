import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppProviders } from '../../../App/providers/AppProviders.tsx'
import { routes } from '../../../App/routes/routes.tsx'
import { useActiveWorkspaceStore } from '../../access/stores/activeWorkspaceStore.ts'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { roleService } from '../../roles/services/roleService.ts'
import { teamService } from '../services/teamService.ts'

async function renderTeams(userId = 'user-demo') {
  useSessionStore.setState({
    session: {
      user: { id: userId, fullName: 'Test User', email: 'test@company.com' },
      accessToken: 'token',
    },
  })
  const router = createMemoryRouter(routes, { initialEntries: ['/teams'] })
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  await screen.findByRole('table', { name: 'Members' })
  return { router, user: userEvent.setup() }
}

async function submitInvite(
  user: ReturnType<typeof userEvent.setup>,
  email: string,
  role = 'Member',
) {
  await user.click(screen.getByRole('button', { name: 'Invite member' }))
  const dialog = within(screen.getByRole('dialog', { name: 'Invite member' }))
  await dialog.findByRole('option', { name: role })
  await user.type(dialog.getByLabelText('Work Email'), email)
  await user.selectOptions(dialog.getByLabelText('Role'), role)
  await user.click(dialog.getByRole('button', { name: 'Create invitation' }))
  return dialog
}

beforeEach(() => {
  localStorage.clear()
  useActiveWorkspaceStore.setState({ activeWorkspaceId: null })
})
afterEach(() => vi.restoreAllMocks())

describe('TeamsPage', () => {
  it('lists members with their roles', async () => {
    await renderTeams()
    const row = screen.getByRole('row', { name: /Sam Lee/ })
    expect(within(row).getByText('Project Manager')).toBeVisible()
  })

  it.each(['user-manager', 'user-member'])('hides invitations from %s', async (userId) => {
    const getInvitations = vi.spyOn(teamService, 'getInvitations')
    await renderTeams(userId)
    expect(screen.queryByRole('button', { name: 'Invite member' })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Pending invitations' })).not.toBeInTheDocument()
    expect(getInvitations).not.toHaveBeenCalled()
  })

  it('requires an email and a role', async () => {
    const { user } = await renderTeams()
    await user.click(screen.getByRole('button', { name: 'Invite member' }))
    await screen.findByRole('option', { name: 'Member' })
    await user.click(screen.getByRole('button', { name: 'Create invitation' }))
    expect(await screen.findByText('Email is required')).toBeVisible()
    expect(screen.getByText('Choose a role', { selector: 'p' })).toBeVisible()
  })

  it.each([
    ['Taylor@company.com', 'already in the workspace'],
    ['jordan@company.com', 'already has a pending invitation'],
  ])('rejects %s', async (email, message) => {
    const { user } = await renderTeams()
    const dialog = await submitInvite(user, email)
    expect(await dialog.findByRole('alert')).toHaveTextContent(message)
  })

  it('invites a person who joins with the chosen role', async () => {
    const { router, user } = await renderTeams()
    const dialog = await submitInvite(user, 'casey@company.com', 'Project Manager')

    expect(await dialog.findByRole('status')).toHaveTextContent('join as Project Manager')
    await user.click(dialog.getByRole('button', { name: /Copy link/ }))
    const link = new URL(await navigator.clipboard.readText())
    await user.click(dialog.getByRole('button', { name: 'Done' }))
    expect(await screen.findByRole('cell', { name: 'casey@company.com' })).toBeVisible()

    await router.navigate(link.pathname + link.search)
    expect(await screen.findByRole('heading', { name: 'Join Platform Team' })).toBeVisible()
    expect(screen.getByLabelText('Work Email')).toHaveValue('casey@company.com')
    await user.type(screen.getByLabelText('Full Name'), 'Casey Park')
    await user.type(screen.getByLabelText('Password'), 'long-enough')
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeVisible()
    await user.click(screen.getByRole('link', { name: 'Teams' }))
    const row = await screen.findByRole('row', { name: /Casey Park/ })
    expect(within(row).getByText('Project Manager')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Invite member' })).not.toBeInTheDocument()
  })

  it('lets someone with an account join another workspace', async () => {
    const { token } = await teamService.inviteMember({
      workspaceId: 'ws-mobile',
      email: 'taylor@company.com',
      roleId: 'member',
    })
    const { router, user } = await renderTeams('user-member')
    await router.navigate(`/signup?token=${token}`)

    await screen.findByRole('heading', { name: 'Join Mobile Team' })
    expect(screen.queryByLabelText('Full Name')).not.toBeInTheDocument()
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Sign in and join' }))

    expect(
      await screen.findByRole('button', { name: 'Switch workspace, current: Mobile Team' }),
    ).toBeVisible()
  })

  async function changeRole(
    user: ReturnType<typeof userEvent.setup>,
    fullName: string,
    role: string,
  ) {
    await user.click(screen.getByRole('button', { name: `Change role for ${fullName}` }))
    const dialog = within(screen.getByRole('dialog', { name: 'Change role' }))
    await dialog.findByRole('option', { name: role })
    await user.selectOptions(dialog.getByLabelText('Role'), role)
    await user.click(dialog.getByRole('button', { name: 'Save role' }))
    return dialog
  }

  it("changes a member's role", async () => {
    const { user } = await renderTeams()
    await changeRole(user, 'Taylor Kim', 'Project Manager')
    await waitFor(() =>
      expect(screen.getByRole('row', { name: /Taylor Kim/ })).toHaveTextContent('Project Manager'),
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('keeps at least one administrator, and applies a change to your own role', async () => {
    const { user } = await renderTeams()
    const dialog = await changeRole(user, 'Alex Rivera', 'Member')
    expect(await dialog.findByRole('alert')).toHaveTextContent('needs at least one administrator')
    await user.click(dialog.getByRole('button', { name: 'Cancel' }))

    await changeRole(user, 'Sam Lee', 'Administrator')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await changeRole(user, 'Alex Rivera', 'Member')
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: /Change role/ })).not.toBeInTheDocument(),
    )
    expect(screen.queryByRole('button', { name: 'Invite member' })).not.toBeInTheDocument()
  })

  it('does not let someone grant more access than they have', async () => {
    await roleService.updateRole('ws-platform', 'member', {
      name: 'Member',
      permissions: ['issue:create', 'members:manage'],
    })
    const { user } = await renderTeams('user-member')

    expect(screen.queryByRole('button', { name: /Alex Rivera/ })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Change role for Taylor Kim' }))
    await screen.findByRole('option', { name: 'Member' })
    expect(screen.queryByRole('option', { name: 'Administrator' })).not.toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Project Manager' })).not.toBeInTheDocument()
  })

  it('revokes an invitation after confirmation', async () => {
    const { user } = await renderTeams()
    await user.click(
      await screen.findByRole('button', { name: 'Revoke invitation for jordan@company.com' }),
    )
    await user.click(screen.getByRole('button', { name: 'Revoke' }))

    expect(await screen.findByText('No pending invitations.')).toBeVisible()
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })
})
