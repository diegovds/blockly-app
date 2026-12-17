'use client'

import MazeCard from '@/components/MazeCard'
import { PaginationControls } from '@/components/PaginationControls'
import { useMazes } from '@/hooks/use-mazes'
import { HOME_PAGE_LIMIT } from '@/lib/mazes-query'
import { useState } from 'react'
import { HomeEmptyState } from './HomeEmptyState'
import { HomeHero } from './HomeHero'

// No celular os jogos viram lista, como no painel e na busca
const GRID =
  'grid gap-3 sm:grid-cols-[repeat(auto-fill,minmax(240px,1fr))] sm:gap-5'

export function HomeClient() {
  const [page, setPage] = useState(1)
  const { data, isLoading } = useMazes(page, HOME_PAGE_LIMIT)
  const mazes = data?.data ?? []
  const meta = data?.meta

  return (
    <div className="min-h-[calc(100vh-72px)] bg-background">
      <HomeHero totalMazes={meta?.totalCategories} />

      <section id="jogos" className="px-6 pb-10 pt-8 lg:px-9">
        <h2 className="mb-4 font-mono text-xs font-normal text-ink-3">
          // criados recentemente
        </h2>

        {isLoading ? (
          <div className={GRID}>
            {Array.from({ length: HOME_PAGE_LIMIT }).map((_, i) => (
              <div
                key={i}
                className="maze-card flex animate-pulse flex-row sm:flex-col"
              >
                <div className="aspect-[4/3] w-28 shrink-0 bg-surface-2 sm:w-auto" />
                <div className="flex flex-1 flex-col gap-2 p-3.5">
                  <div className="h-4 w-3/4 rounded bg-surface-2" />
                  <div className="h-3 w-1/2 rounded bg-surface-2" />
                  <div className="h-3 w-1/3 rounded bg-surface-2" />
                </div>
              </div>
            ))}
          </div>
        ) : mazes.length > 0 ? (
          <>
            <div className={GRID}>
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
