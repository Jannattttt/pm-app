import { ArrowLeft } from 'lucide-react'
import { AuthLink } from './AuthLink.tsx'

export function BackToSignInLink() {
  return (
    <AuthLink to="/login" className="inline-flex items-center gap-1.5">
      <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
      Back to sign in
    </AuthLink>
  )
}
