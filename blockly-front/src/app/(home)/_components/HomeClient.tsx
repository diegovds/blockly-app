'use client'

import MazeCard from '@/components/MazeCard'
import { PaginationControls } from '@/components/PaginationControls'
import { MAZE_GRID, MazeGridSkeleton } from '@/components/MazeGridSkeleton'
import { useMazes } from '@/hooks/use-mazes'
import { useRememberList } from '@/hooks/use-last-list'
import { useClampPage, usePageParam } from '@/hooks/use-page-param'
import { HOME_PAGE_LIMIT } from '@/lib/mazes-query'
import { HomeEmptyState } from './HomeEmptyState'
import { HomeHero } from './HomeHero'

export function HomeClient() {
  const [page, setPage] = usePageParam()
  const { data, isLoading } = useMazes(page, HOME_PAGE_LIMIT)
  const mazes = data?.data ?? []
  const meta = data?.meta
  useClampPage('page', page, meta?.totalPages)
  useRememberList('Jogos')

  return (
    <div className="min-h-[calc(100vh-72px)] bg-background">
      <HomeHero totalMazes={meta?.totalCategories} loading={isLoading} />

      <section id="jogos" className="px-4 pb-10 pt-6 sm:px-6 sm:pt-8 lg:px-9">
        <h2 className="mb-4 font-mono text-xs font-normal text-ink-3">
          // criados recentemente
        </h2>

        {isLoading ? (
          <MazeGridSkeleton count={HOME_PAGE_LIMIT} />
        ) : mazes.length > 0 ? (
          <>
            <div className={MAZE_GRID}>
              {mazes.map((maze, index) => (
                <MazeCard
                  key={maze.id}
                  maze={maze}
                  index={index}
                  compactOnMobile
                />
              ))}
            </div>
            <PaginationControls
              meta={meta}
              isLoading={isLoading}
              onPageChange={setPage}
            />
          </>
        ) : (
          <HomeEmptyState />
        )}
      </section>
    </div>
  )
}
