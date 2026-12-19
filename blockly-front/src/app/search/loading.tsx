import { Suspense } from 'react'
import { SearchLoadingHeader } from './_components/SearchLoadingHeader'
import { SearchResultsSkeleton } from './_components/SearchResultsSkeleton'

// Mesmo invólucro da page e o cabeçalho com o termo da URL; só os cards em
// skeleton. O Suspense cobre o useSearchParams do cabeçalho.
export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Buscando jogos…"
      className="min-h-[calc(100vh-72px)] bg-background px-4 py-6 sm:px-6 sm:py-7 lg:px-9"
    >
      <Suspense>
        <SearchLoadingHeader />
      </Suspense>
      <SearchResultsSkeleton />
    </div>
  )
}
