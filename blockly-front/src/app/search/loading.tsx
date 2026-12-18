import { MazeGridSkeleton } from '@/components/MazeGridSkeleton'
import { SEARCH_PAGE_LIMIT } from '@/lib/search-query'
import { Suspense } from 'react'
import { SearchLoadingHeader } from './_components/SearchLoadingHeader'

// Mesmo invólucro da page e o cabeçalho com o termo da URL; só os cards em
// skeleton. O Suspense cobre o useSearchParams do cabeçalho.
export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Buscando jogos…"
      className="min-h-[calc(100vh-72px)] bg-background px-6 py-7 lg:px-9"
    >
      <Suspense>
        <SearchLoadingHeader />
      </Suspense>
      <MazeGridSkeleton count={SEARCH_PAGE_LIMIT} />
    </div>
  )
}
