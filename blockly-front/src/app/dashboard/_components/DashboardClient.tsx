'use client'

import MazeCard from '@/components/MazeCard'
import { PaginationControls } from '@/components/PaginationControls'
import { Icon } from '@/components/ui/icon'
import { useDeleteMaze } from '@/hooks/use-delete-maze'
import { useProfile } from '@/hooks/use-profile'
import type { GetUsers200MazesItem } from '@/http/api'
import { PROFILE_PAGE_LIMIT } from '@/lib/profile-query'
import Link from 'next/link'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { DeleteMazeModal } from './DeleteMazeModal'

const NO_MAZES: GetUsers200MazesItem[] = []

// Celular: lista de uma coluna. Do sm para cima: a grade de cards
const GRID =
  'grid gap-3 sm:grid-cols-[repeat(auto-fill,minmax(240px,1fr))] sm:gap-5'

export default function DashboardClient() {
  const [page, setPage] = useState(1)
  const [toDelete, setToDelete] = useState<GetUsers200MazesItem | null>(null)
  // A página 1 vem do servidor (HydrationBoundary); nas outras, enquanto
  // carrega, os dados da anterior ficam como placeholder
  const { data: profile, isPending, isPlaceholderData } = useProfile(page)
  const isLoading = isPending || isPlaceholderData
  const deleteMaze = useDeleteMaze()
  const mazes = profile?.mazes ?? NO_MAZES
  const meta = profile?.meta
  const totalMazes = meta?.totalCategories ?? 0

  const confirmDelete = () => {
    if (!toDelete) return
    deleteMaze.mutate(toDelete.id, {
      onSuccess: () => {
        toast.success('Jogo excluído.')
        setToDelete(null)
      },
      onError: () => {
        toast.error('Não foi possível excluir o jogo.')
        setToDelete(null)
      },
    })
  }

  return (
    <div className="min-h-[calc(100vh-72px)] bg-background px-6 py-8 lg:px-9">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold leading-tight text-ink">
            Meus jogos
          </h1>
          <p className="mt-1 text-sm tabular-nums text-ink-3">
            {totalMazes}{' '}
            {totalMazes === 1 ? 'jogo publicado' : 'jogos publicados'}
          </p>
        </div>

        <Link
          href="/mazes/create"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-blockly-loops px-5 text-sm font-semibold text-white shadow-[inset_0_-2px_0_rgb(0_0_0_/_0.15)] transition-[filter] hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blockly-motion"
        >
          <Icon name="plus" className="h-4 w-4" />
          Novo jogo
        </Link>
      </header>

      <section aria-label="Jogos publicados">
        {isLoading ? (
          <div className={GRID}>
            {Array.from({ length: PROFILE_PAGE_LIMIT }).map((_, i) => (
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
        ) : mazes.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center">
            <h2 className="font-display text-lg font-semibold text-ink">
              Você ainda não publicou nenhum jogo
            </h2>
            <p className="mt-1 text-sm text-ink-3">
              Desenhe um labirinto sobre uma imagem e compartilhe o link.
            </p>
            <Link
              href="/mazes/create"
              className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blockly-loops px-4 text-sm font-semibold text-white transition-[filter] hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blockly-motion"
            >
              <Icon name="plus" className="h-4 w-4" />
              Criar jogo
            </Link>
          </div>
        ) : (
          <>
            <div className={GRID}>
              {mazes.map((maze, index) => (
                <MazeCard
                  key={maze.id}
                  maze={maze}
                  index={index}
                  hideAuthor
                  compactOnMobile
                  onDelete={() => setToDelete(maze)}
                />
              ))}
            </div>
            <PaginationControls
              meta={meta}
              isLoading={isLoading}
              onPageChange={setPage}
            />
          </>
        )}
      </section>

      <DeleteMazeModal
        maze={toDelete}
        pending={deleteMaze.isPending}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </div>
  )
}
