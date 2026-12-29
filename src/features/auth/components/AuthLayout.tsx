import { Outlet } from 'react-router'
import authIllustration from '../../../assets/auth-illustration.png'
import { BrandLogo } from '../../../components/common/BrandLogo.tsx'

export function AuthLayout() {
  return (
    <div className="grid min-h-screen grid-cols-1 bg-white text-slate-900 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <aside className="sticky top-0 hidden h-screen flex-col justify-between gap-6 border-r border-slate-200/80 bg-[#F9F8FF] p-10 lg:flex">
        <BrandLogo />
        <img
          src={authIllustration}
          alt=""
          width={2000}
          height={2000}
          className="min-h-0 w-full flex-1 object-contain"
        />
        <div className="max-w-md space-y-3">
          <p className="text-2xl font-bold tracking-tight">Plan, track and ship as one team.</p>
          <p className="text-sm text-slate-600">
            Ship faster with structured sprints, clean backlogs, and real-time engineering
            visibility.
          </p>
        </div>
      </aside>

      <main className="flex flex-col items-center justify-center px-6 py-12 sm:px-10 lg:px-0">
        <div className="w-full max-w-md space-y-6 lg:w-[65%] lg:max-w-none">
          <div className="lg:hidden">
            <BrandLogo />
          </div>
          <Outlet />
        </div>
      </main>
    </div>
  )
}
