import { Layers } from 'lucide-react'
import { APP_NAME } from '../../lib/constants.ts'

export function BrandLogo() {
  return (
    <div className="flex items-center gap-2">
      <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand text-white">
        <Layers className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <span className="text-lg font-bold tracking-tight">{APP_NAME}</span>
    </div>
  )
}
