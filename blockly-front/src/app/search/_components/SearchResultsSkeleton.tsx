import { MazeGridSkeleton } from '@/components/MazeGridSkeleton'
import { SEARCH_PAGE_LIMIT } from '@/lib/search-query'

/** Uma seção de resultados: a linha "Pelo nome 3" e a grade de cards */
export function SearchResultsSkeleton() {
  return (
    <div aria-hidden className="mb-10">
      <div className="mb-3 flex h-5 items-center">
        <div className="h-3 w-24 animate-pulse rounded bg-surface-2" />
      </div>
      <MazeGridSkeleton count={SEARCH_PAGE_LIMIT} />
    </div>
  )
}
