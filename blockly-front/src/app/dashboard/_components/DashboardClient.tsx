'use client'

import MazeCard from '@/components/MazeCard'
import { PaginationControls } from '@/components/PaginationControls'
import { MAZE_GRID, MazeGridSkeleton } from '@/components/MazeGridSkeleton'
import { LoadError } from '@/components/LoadError'
import { Icon } from '@/components/ui/icon'
import { useDeleteMaze } from '@/hooks/use-delete-maze'
import { useRememberList } from '@/hooks/use-last-list'
import { useClampPage, usePageParam } from '@/hooks/use-page-param'
import { useProfile } from '@/hooks/use-profile'
import { useStats } from '@/hooks/use-stats'
import type { GetUsers200MazesItem } from '@/http/api'
import {
  getErrorMessage,
  isAuthenticatedSessionRejectionError,
} from '@/lib/fetch-client'
import { PROFILE_PAGE_LIMIT } from '@/lib/profile-query'
import Link from 'next/link'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { DashboardStats } from './DashboardStats'
import { DeleteMazeModal } from './DeleteMazeModal'

const NO_MAZES: GetUsers200MazesItem[] = []

export default function DashboardClient() {
  const [page, setPage] = usePageParam()
  const [toDelete, setToDelete] = useState<GetUsers200MazesItem | null>(null)
  const [deleteError, setDeleteError] = useState<string>()
  // A página 1 vem do servidor (HydrationBoundary); nas outras, enquanto
  // carrega, os dados da anterior ficam como placeholder
  const {
    data: profile,
    isPending,
    isPlaceholderData,
    isError: profileErrored,
    error: profileError,
    refetch: refetchProfile,
    isFetching: profileFetching,
  } = useProfile(page)
  const isLoading = isPending || isPlaceholderData
  const {
    data: stats,
    isError: statsErrored,
    refetch: refetchStats,
    isFetching: statsFetching,
  } = useStats()
  // Uma revalidação que falha mantém os dados antigos: aí eles continuam na tela
  const profileFailed = profileErrored && !profile
  const statsFailed = statsErrored && !stats
  const deleteMaze = useDeleteMaze()
  const mazes = profile?.mazes ?? NO_MAZES
  const meta = profile?.meta
  useClampPage('page', page, meta?.totalPages)
  useRememberList('Meus jogos')
  const totalMazes = meta?.totalCategories ?? 0
  // Sem jogos, o estado vazio fala sozinho: nada de painel zerado
  // Um erro não é "zero jogos": o painel mostra a falha, não o estado vazio
  const hasNoMazes = !isPending && !profileFailed && totalMazes === 0

  const closeDelete = () => {
    setToDelete(null)
    setDeleteError(undefined)
  }

  const confirmDelete = () => {
    if (!toDelete) return
    deleteMaze.mutate(toDelete.id, {
      onSuccess: () => {
        toast.success('Jogo excluído.')
        closeDelete()
      },
      onError: (error) => {
        // Sessão expirada: o QueryClient avisa e leva ao login
        if (isAuthenticatedSessionRejectionError(error)) return closeDelete()
        // O modal continua aberto, com o motivo, para tentar de novo
        setDeleteError(
          getErrorMessage(error, 'Não foi possível excluir o jogo.'),
        )
      },
    })
  }

  return (
    <div className="flex-1 bg-background px-4 py-6 sm:px-6 sm:py-8 lg:px-9">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl leading-tight font-semibold text-ink">
            Meus jogos
          </h1>
          <p className="mt-1 text-sm text-ink-3 tabular-nums">
            {meta ? (
              <>
                {totalMazes}{' '}
                {totalMazes === 1 ? 'jogo publicado' : 'jogos publicados'}
              </>
            ) : (
              '\u00a0'
            )}
          </p>
        </div>

        <Link
          href="/mazes/create"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-blockly-loops px-5 text-sm font-semibold text-white transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blockly-motion focus-visible:outline-solid"
        >
          <Icon name="plus" className="h-4 w-4" />
          Novo jogo
        </Link>
      </header>

      {!hasNoMazes && (
        <DashboardStats
          stats={stats}
          failed={statsFailed}
          onRetry={() => void refetchStats()}
          retrying={statsFetching}
        />
      )}

      <section aria-label="Seus jogos">
        {!hasNoMazes && (
          <h2 className="mb-3 font-display text-base font-semibold text-ink">
            Seus jogos
          </h2>
        )}
        {isLoading ? (
          <MazeGridSkeleton count={PROFILE_PAGE_LIMIT} />
        ) : profileFailed ? (
          <LoadError
            title="Não foi possível carregar seus jogos."
            description={getErrorMessage(profileError)}
            onRetry={() => void refetchProfile()}
            retrying={profileFetching}
          />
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
              className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blockly-loops px-4 text-sm font-semibold text-white transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blockly-motion focus-visible:outline-solid"
            >
              <Icon name="plus" className="h-4 w-4" />
              Criar jogo
            </Link>
          </div>
        ) : (
          <>
            <div className={MAZE_GRID}>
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
        error={deleteError}
        onConfirm={confirmDelete}
        onClose={closeDelete}
      />
    </div>
  )
}
