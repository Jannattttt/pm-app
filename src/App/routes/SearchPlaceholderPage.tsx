import { useSearchParams } from 'react-router'
import { PlaceholderPage } from './PlaceholderPage.tsx'

/** Temporary search results. Replace with the real search page. */
export function SearchPlaceholderPage() {
  const query = useSearchParams()[0].get('q')

  return (
    <PlaceholderPage
      title="Search"
      description={
        query
          ? `Results for "${query}" will appear here. Search has not been built yet.`
          : undefined
      }
    />
  )
}
