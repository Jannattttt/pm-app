import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppProviders } from '../../../App/providers/AppProviders.tsx'
import { routes } from '../../../App/routes/routes.tsx'
import { MOCK_INVITATION_TOKEN } from '../../access/services/mockAccessData.ts'
import { AuthError } from '../services/authError.ts'
import {
  authService,
  MOCK_DEMO_ACCOUNT,
  MOCK_MANAGER_ACCOUNT,
  MOCK_RESET_TOKEN,
} from '../services/authService.ts'
import { useSessionStore } from '../stores/sessionStore.ts'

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

const clickButton = (user: ReturnType<typeof userEvent.setup>, name: string) =>
  user.click(screen.getByRole('button', { name }))

beforeEach(() => {
  localStorage.clear()
  useSessionStore.setState({ session: null })
})
afterEach(() => vi.restoreAllMocks())

describe('root route', () => {
  it('redirects signed-out users to login', async () => {
    await renderRoute('/')
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeVisible()
  })
})

describe('LoginPage', () => {
  it('shows validation errors without calling the service', async () => {
    const login = vi.spyOn(authService, 'login')
    const { user } = await renderRoute('/login')

    await clickButton(user, 'Sign in')

    expect(await screen.findByText('Email is required')).toBeVisible()
    expect(screen.getByText('Password is required')).toBeVisible()
    expect(screen.getByLabelText('Work Email')).toBeInvalid()
    expect(login).not.toHaveBeenCalled()
  })

  it('signs in with valid credentials', async () => {
    const { router, user } = await renderRoute('/login')

    await user.type(screen.getByLabelText('Work Email'), MOCK_DEMO_ACCOUNT.user.email)
    await user.type(screen.getByLabelText('Password'), MOCK_DEMO_ACCOUNT.password)
    await clickButton(user, 'Sign in')

    expect(await screen.findByRole('heading', { name: /^Good / })).toBeVisible()
    expect(router.state.location.pathname).toBe('/dashboard')
  })

  it('shows a dismissible banner and keeps the entered values on failure', async () => {
    const { user } = await renderRoute('/login')

    await user.type(screen.getByLabelText('Work Email'), MOCK_DEMO_ACCOUNT.user.email)
    await user.type(screen.getByLabelText('Password'), 'wrong-password')
    await clickButton(user, 'Sign in')

    expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect email or password')
    expect(screen.getByLabelText('Work Email')).toHaveValue(MOCK_DEMO_ACCOUNT.user.email)

    await clickButton(user, 'Dismiss error')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('disables every control while submitting', async () => {
    vi.spyOn(authService, 'login').mockReturnValue(new Promise(() => {}))
    const { user } = await renderRoute('/login')

    await user.type(screen.getByLabelText('Work Email'), 'a@b.co')
    await user.type(screen.getByLabelText('Password'), 'secret')
    await clickButton(user, 'Sign in')

    expect(await screen.findByRole('button', { name: 'Signing in...' })).toBeDisabled()
    expect(screen.getByLabelText('Work Email')).toBeDisabled()
    expect(screen.getByLabelText('Password')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Continue with GitHub' })).toBeDisabled()
  })

  it('shows a banner when OAuth fails', async () => {
    vi.spyOn(authService, 'loginWithOAuth').mockRejectedValue(new AuthError('oauth_failed'))
    const { user } = await renderRoute('/login')

    await clickButton(user, 'Continue with Google')

    expect(await screen.findByRole('alert')).toHaveTextContent('could not sign you in')
  })

  it('toggles password visibility', async () => {
    const { user } = await renderRoute('/login')
    const password = screen.getByLabelText('Password')

    await clickButton(user, 'Show password')
    expect(password).toHaveAttribute('type', 'text')
    await clickButton(user, 'Hide password')
    expect(password).toHaveAttribute('type', 'password')
  })
})

describe('SignupPage', () => {
  const invitedPath = `/signup?token=${MOCK_INVITATION_TOKEN}`

  async function fillSignup(user: ReturnType<typeof userEvent.setup>, password: string) {
    await user.type(await screen.findByLabelText('Full Name'), 'Jordan Blake')
    await user.type(screen.getByLabelText('Password'), password)
    await clickButton(user, 'Create account')
  }

  it('offers no form without an invitation', async () => {
    await renderRoute('/signup')
    expect(screen.getByRole('heading', { name: 'You need an invitation' })).toBeVisible()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('offers no form for an unknown invitation', async () => {
    await renderRoute('/signup?token=wrong')
    expect(await screen.findByText(/invalid or has expired/)).toBeVisible()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('shows what the invitation is for and fixes its email', async () => {
    await renderRoute(invitedPath)
    expect(await screen.findByRole('heading', { name: 'Join Platform Team' })).toBeVisible()
    expect(screen.getByText('Create your account to join as Member')).toBeVisible()
    expect(screen.getByLabelText('Work Email')).toHaveValue('jordan@company.com')
    expect(screen.getByLabelText('Work Email')).toHaveAttribute('readonly')
  })

  it('rejects a short password', async () => {
    const { user } = await renderRoute(invitedPath)
    await fillSignup(user, 'short')
    expect(await screen.findByText('Password must be at least 8 characters')).toBeVisible()
  })

  it('creates an account and signs in, once per invitation', async () => {
    const { user } = await renderRoute(invitedPath)
    await fillSignup(user, 'long-enough')
    expect(await screen.findByRole('heading', { name: /^Good / })).toBeVisible()
    expect(useSessionStore.getState().session?.user.fullName).toBe('Jordan Blake')

    await expect(
      authService.loginWithOAuth({ provider: 'github', invitationToken: MOCK_INVITATION_TOKEN }),
    ).rejects.toThrow('invalid or has expired')
  })
})

describe('ForgotPasswordPage', () => {
  it('replaces the form with the same confirmation for an unknown email', async () => {
    const { user } = await renderRoute('/forgot-password')

    await user.type(screen.getByLabelText('Work Email'), 'nobody@company.com')
    await clickButton(user, 'Send reset link')

    expect(await screen.findByRole('status')).toHaveTextContent('nobody@company.com')
    expect(screen.queryByLabelText('Work Email')).not.toBeInTheDocument()
  })
})

describe('ResetPasswordPage', () => {
  async function fillReset(
    user: ReturnType<typeof userEvent.setup>,
    password: string,
    confirmPassword: string,
  ) {
    await user.type(screen.getByLabelText('New Password'), password)
    await user.type(screen.getByLabelText('Confirm Password'), confirmPassword)
    await clickButton(user, 'Reset password')
  }

  it('requires matching passwords', async () => {
    const { user } = await renderRoute(`/reset-password?token=${MOCK_RESET_TOKEN}`)
    await fillReset(user, 'new-password', 'different')
    expect(await screen.findByText('Passwords do not match')).toBeVisible()
  })

  it('rejects a missing token', async () => {
    const { user } = await renderRoute('/reset-password')
    await fillReset(user, 'new-password', 'new-password')
    expect(await screen.findByRole('alert')).toHaveTextContent('invalid or has expired')
  })

  it('changes the password for the account that requested the reset', async () => {
    const { user: { email }, password: oldPassword } = MOCK_MANAGER_ACCOUNT
    await authService.requestPasswordReset({ email })
    const { user } = await renderRoute(`/reset-password?token=${MOCK_RESET_TOKEN}`)

    await fillReset(user, 'new-password', 'new-password')

    expect(await screen.findByRole('status')).toHaveTextContent('has been reset')
    await expect(authService.login({ email, password: 'new-password' })).resolves.toBeDefined()
    await expect(authService.login({ email, password: oldPassword })).rejects.toThrow(AuthError)
  })
})
