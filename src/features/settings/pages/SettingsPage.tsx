import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { ProfileForm } from '../components/ProfileForm.tsx'

export function SettingsPage() {
  const user = useSessionStore((state) => state.session?.user)
  if (!user) return null

  return (
    <div className="space-y-8 p-4 md:p-5 lg:p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Settings</h1>
        <p className="text-sm text-slate-600">Manage your account.</p>
      </header>
      <section
        aria-labelledby="profile-heading"
        className="max-w-lg space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-6"
      >
        <div className="space-y-1">
          <h2 id="profile-heading" className="text-sm font-semibold text-slate-900">
            Profile
          </h2>
          <p className="text-sm text-slate-600">
            Your name and email are shown to people in your workspaces.
          </p>
        </div>
        <ProfileForm key={user.id} user={user} />
      </section>
    </div>
  )
}
