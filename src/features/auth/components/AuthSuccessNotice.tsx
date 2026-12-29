import type { ReactNode } from 'react'

export function AuthSuccessNotice({ children }: { children: ReactNode }) {
  return (
    <div
      role="status"
      className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
    >
      {children}
    </div>
  )
}
