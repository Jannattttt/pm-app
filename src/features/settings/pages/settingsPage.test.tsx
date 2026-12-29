import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppProviders } from '../../../App/providers/AppProviders.tsx'
import { routes } from '../../../App/routes/routes.tsx'
import { authService, MOCK_MEMBER_ACCOUNT } from '../../auth/services/authService.ts'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { teamService } from '../../teams/services/teamService.ts'

const { user: taylor, password } = MOCK_MEMBER_ACCOUNT

async function renderSettings() {
  const router = createMemoryRouter(routes, { initialEntries: ['/settings'] })
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  await screen.findByRole('heading', { name: 'Profile' })
  return userEvent.setup()
}

async function replace(user: ReturnType<typeof userEvent.setup>, label: string, value: string) {
  await user.clear(screen.getByLabelText(label))
  if (value) await user.type(screen.getByLabelText(label), value)
}

const save = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole('button', { name: 'Save changes' }))

beforeEach(() => {
  localStorage.clear()
  useSessionStore.setState({ session: { user: taylor, accessToken: 'token' } })
})
afterEach(() => vi.restoreAllMocks())

describe('profile', () => {
  it('updates the name everywhere without asking for a password', async () => {
    const user = await renderSettings()
    expect(screen.queryByLabelText('Current Password')).not.toBeInTheDocument()

    await replace(user, 'Full Name', 'Taylor Park')
    await save(user)

    expect(await screen.findByText('Profile updated')).toBeVisible()
    expect(screen.getByRole('button', { name: 'User menu, Taylor Park' })).toBeVisible()
    const members = await teamService.getMembers('ws-platform')
    expect(members.map(({ fullName }) => fullName)).toContain('Taylor Park')

    await user.type(screen.getByLabelText('Full Name'), '!')
    expect(screen.queryByText('Profile updated')).not.toBeInTheDocument()
  })

  it('validates the fields', async () => {
    const updateProfile = vi.spyOn(authService, 'updateProfile')
    const user = await renderSettings()
    await replace(user, 'Full Name', '')
    await replace(user, 'Work Email', 'not-an-email')
    await save(user)

    expect(await screen.findByText('Full name is required')).toBeVisible()
    expect(screen.getByText('Enter a valid email address')).toBeVisible()
    expect(updateProfile).not.toHaveBeenCalled()
  })

  it('changes the sign-in email once the password is confirmed', async () => {
    const user = await renderSettings()
    await replace(user, 'Work Email', 'Taylor.Kim@company.com')
    await save(user)
    expect(await screen.findByText(/Enter your current password/)).toBeVisible()

    await user.type(screen.getByLabelText('Current Password'), 'wrong')
    await save(user)
    expect(await screen.findByText(/Incorrect password/)).toBeVisible()

    await replace(user, 'Current Password', password)
    await save(user)
    expect(await screen.findByText('Profile updated')).toBeVisible()
    expect(screen.queryByLabelText('Current Password')).not.toBeInTheDocument()

    const newEmail = 'taylor.kim@company.com'
    const { user: signedIn } = await authService.login({ email: newEmail, password })
    expect(signedIn).toEqual({ ...taylor, email: newEmail })
    await expect(authService.login({ email: taylor.email, password })).rejects.toThrow()
  })

  it.each(['sam@company.com', 'jordan@company.com'])(
    'rejects %s, which is already taken',
    async (email) => {
      const user = await renderSettings()
      await replace(user, 'Work Email', email)
      await user.type(screen.getByLabelText('Current Password'), password)
      await save(user)

      expect(await screen.findByText(/already belongs to an account/)).toBeVisible()
      expect(screen.getByLabelText('Work Email')).toBeInvalid()
      expect(useSessionStore.getState().session?.user.email).toBe(taylor.email)
    },
  )

  it('keeps the entered values after an unexpected failure', async () => {
    vi.spyOn(authService, 'updateProfile').mockRejectedValue(new Error('Network down'))
    const user = await renderSettings()
    await replace(user, 'Full Name', 'Taylor Park')
    await save(user)

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong')
    expect(screen.getByLabelText('Full Name')).toHaveValue('Taylor Park')
  })
})
