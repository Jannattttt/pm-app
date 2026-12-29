import { Search } from 'lucide-react'
import type { RefObject } from 'react'
import { Input } from '../ui/Input.tsx'

interface GlobalSearchProps {
  inputRef: RefObject<HTMLInputElement | null>
  onSearch: (query: string) => void
}

export function GlobalSearch({ inputRef, onSearch }: GlobalSearchProps) {
  return (
    <form
      role="search"
      className="relative w-full"
      onSubmit={(event) => {
        event.preventDefault()
        const query = inputRef.current?.value.trim()
        if (query) onSearch(query)
      }}
    >
      <Search
        className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-slate-400"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <Input
        ref={inputRef}
        type="search"
        aria-label="Search issues and projects"
        placeholder="Search issues and projects"
        autoComplete="off"
        className="pl-8"
      />
    </form>
  )
}
