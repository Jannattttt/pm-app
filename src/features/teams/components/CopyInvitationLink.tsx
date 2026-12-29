import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../components/ui/Button.tsx'
import type { Invitation } from '../types.ts'

const LABELS = { idle: 'Copy link', copied: 'Copied', failed: 'Copy failed' } as const

export function CopyInvitationLink({ invitation }: { invitation: Invitation }) {
  const [status, setStatus] = useState<keyof typeof LABELS>('idle')
  const Icon = status === 'copied' ? Check : Copy

  const copyLink = async () => {
    const link = `${window.location.origin}/signup?${new URLSearchParams({ token: invitation.token })}`
    try {
      await navigator.clipboard.writeText(link)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <Button variant="outline" size="toolbar" onClick={() => void copyLink()}>
      <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
      <span aria-live="polite">{LABELS[status]}</span>
      <span className="sr-only"> for {invitation.email}</span>
    </Button>
  )
}
