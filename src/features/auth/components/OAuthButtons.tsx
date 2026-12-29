import { Button } from '../../../components/ui/Button.tsx'
import type { OAuthProvider } from '../types.ts'
import { GitHubIcon, GoogleIcon } from './OAuthIcons.tsx'

const PROVIDERS = [
  { id: 'github', name: 'GitHub', Icon: GitHubIcon },
  { id: 'google', name: 'Google', Icon: GoogleIcon },
] as const

interface OAuthButtonsProps {
  /** Text before the provider name, such as "Continue with". */
  actionLabel: string
  disabled: boolean
  onSelect: (provider: OAuthProvider) => void
}

export function OAuthButtons({ actionLabel, disabled, onSelect }: OAuthButtonsProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
      {PROVIDERS.map(({ id, name, Icon }) => (
        <Button
          key={id}
          variant="outline"
          className="w-full"
          disabled={disabled}
          onClick={() => onSelect(id)}
        >
          <Icon />
          {actionLabel} {name}
        </Button>
      ))}
    </div>
  )
}
