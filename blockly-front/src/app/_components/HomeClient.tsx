'use client'

import MazeCard from '@/components/MazeCard'
import { PaginationControls } from '@/components/PaginationControls'
import { useMazes } from '@/hooks/use-mazes'
import { HOME_PAGE_LIMIT } from '@/lib/mazes-query'
import { useState } from 'react'
import { HomeEmptyState } from './HomeEmptyState'
import { HomeHero } from './HomeHero'

export function HomeClient() {
  const [page, setPage] = useState(1)
  const { data, isLoading } = useMazes(page, HOME_PAGE_LIMIT)
  const mazes = data?.data ?? []
  const meta = data?.meta

  return (
    <div className="min-h-[calc(100vh-72px)] bg-background">
      <HomeHero totalMazes={meta?.totalCategories} />

      <section id="jogos" className="px-6 pb-8 pt-3 lg:px-9">
        <div className="mb-3 font-mono text-xs text-ink-3">
          // criados recentemente
        </div>

        {isLoading ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-5">
            {Array.from({ length: HOME_PAGE_LIMIT }).map((_, i) => (
              <div key={i} className="maze-card flex animate-pulse flex-col">
                <div className="bg-surface-2" style={{ aspectRatio: '4/3' }} />
                <div className="flex flex-col gap-2 p-3.5">
                  <div className="h-4 w-3/4 rounded bg-surface-2" />
                  <div className="h-3 w-1/2 rounded bg-surface-2" />
                </div>
              </div>
            ))}
          </div>
        ) : mazes.length > 0 ? (
          <>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-5">
              {mazes.map((maze, index) => (
                <MazeCard key={maze.id} maze={maze} index={index} />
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
