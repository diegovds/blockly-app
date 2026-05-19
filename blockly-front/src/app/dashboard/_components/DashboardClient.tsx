'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'
import toast from 'react-hot-toast'
import MazeCard from '@/components/MazeCard'
import { PaginationControls } from '@/components/PaginationControls'
import { Icon } from '@/components/ui/icon'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { GetUsers200, GetUsers200MazesItem } from '@/http/api'
import { useDeleteMaze } from '@/hooks/use-delete-maze'
import { useProfile } from '@/hooks/use-profile'

dayjs.locale('pt-br')

type Props = { user: GetUsers200 }
const PAGE_LIMIT = 12

export default function DashboardClient({ user }: Props) {
  const [page, setPage] = useState(1)
  const [toDelete, setToDelete] = useState<GetUsers200MazesItem | null>(null)
  const { data: profile = user, isLoading } = useProfile(page, PAGE_LIMIT, user)
  const deleteMaze = useDeleteMaze()
  const mazes = profile.mazes
  const meta = profile.meta

  const totalExecutions = useMemo(
    () => mazes.reduce((total, maze) => total + maze.executions, 0),
    [mazes],
  )
  const totalLevels = useMemo(
    () => mazes.reduce((total, maze) => total + getLevelCount(maze), 0),
    [mazes],
  )
  const lastMazeDate = mazes[0]?.createdAt
    ? dayjs(mazes[0].createdAt).format('DD/MM')
    : '--'

  const confirmDelete = () => {
    if (!toDelete) return
    deleteMaze.mutate(toDelete.id, {
      onSuccess: () => {
        toast.success('Jogo excluído.')
        setToDelete(null)
      },
      onError: () => {
        toast.error('Erro ao excluir o jogo.')
        setToDelete(null)
      },
    })
  }

  return (
    <main className="min-h-[calc(100vh-72px)] bg-background px-6 py-7 lg:px-9">
      <section className="mb-5 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="mb-1 font-mono text-xs uppercase tracking-[0.12em] text-ink-3">
            // {profile.name}
          </div>
          <h1 className="font-display text-3xl font-semibold leading-tight text-ink">
            Meus jogos
          </h1>
          <p className="mt-1 text-[13px] text-ink-3">
            {meta.totalCategories}{' '}
            {meta.totalCategories === 1 ? 'jogo publicado' : 'jogos publicados'}{' '}
            · {totalExecutions} {totalExecutions === 1 ? 'jogada' : 'jogadas'}{' '}
            nesta página
          </p>
        </div>

        <Link
          href="/mazes/create"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-blockly-loops px-5 text-sm font-semibold text-white shadow-[0_2px_0_0_rgb(14_22_38_/_0.18),inset_0_-2px_0_rgb(0_0_0_/_0.15)] transition hover:-translate-y-0.5"
        >
          <Icon name="plus" className="h-4 w-4" />
          Novo jogo
        </Link>
      </section>

      <section className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="jogos" value={meta.totalCategories} color="motion" />
        <Stat label="jogadas na página" value={totalExecutions} color="loops" />
        <Stat label="níveis na página" value={totalLevels} color="funcs" />
        <Stat label="último jogo" value={lastMazeDate} color="vars" />
      </section>

      <section>
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-6">
            {Array.from({ length: PAGE_LIMIT }).map((_, i) => (
              <div key={i} className="maze-card flex animate-pulse flex-col">
                <div className="bg-surface-2" style={{ aspectRatio: '4/3' }} />
                <div className="flex flex-col gap-2 p-3.5">
                  <div className="h-4 w-3/4 rounded bg-surface-2" />
                  <div className="h-3 w-1/2 rounded bg-surface-2" />
                </div>
              </div>
            ))}
          </div>
        ) : mazes.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center">
            <h2 className="font-display text-lg font-semibold text-ink">
              Você ainda não criou nenhum jogo.
            </h2>
            <p className="mt-1 text-sm text-ink-3">
              Comece criando um labirinto para publicar na comunidade.
            </p>
            <Link
              href="/mazes/create"
              className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blockly-loops px-4 text-sm font-semibold text-white"
            >
              <Icon name="plus" className="h-4 w-4" />
              Criar jogo
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-6">
              {mazes.map((maze, index) => (
                <MazeCard
                  key={maze.id}
                  maze={maze}
                  index={index}
                  authorName={profile.name}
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

      <Dialog
        open={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
      >
        <DialogContent className="overflow-hidden border-0 p-0 shadow-[0_32px_64px_-12px_hsl(var(--ink)/0.35)] [&>button:last-child]:hidden sm:max-w-sm">
          {/* Faixa de perigo */}
          <div className="h-[3px] bg-blockly-danger" />

          <div className="p-6">
            {/* Ícone */}
            <div
              className="mb-4 flex h-11 w-11 items-center justify-center rounded-full"
              style={{
                background: 'hsl(var(--cat-danger)/0.1)',
                border: '1px solid hsl(var(--cat-danger)/0.22)',
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="hsl(var(--cat-danger))"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-1 14H6L5 6" />
                <path d="M10 11v6M14 11v6" />
                <path d="M9 6V4h6v2" />
              </svg>
            </div>

            <DialogHeader className="text-left">
              <DialogTitle className="font-display text-[20px] text-ink">
                Excluir jogo?
              </DialogTitle>
            </DialogHeader>

            {/* Nome do jogo em destaque */}
            <div
              className="mt-4 rounded-lg px-3.5 py-3"
              style={{
                background: 'hsl(var(--cat-danger)/0.06)',
                border: '1px solid hsl(var(--cat-danger)/0.18)',
              }}
            >
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-blockly-danger/70">
                // deletando
              </p>
              <p className="mt-0.5 font-display text-[15px] font-semibold text-ink">
                {toDelete?.name}
              </p>
            </div>

            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-3">
              esta ação não pode ser desfeita.
            </p>

            {/* Botões empilhados */}
            <div className="mt-5 flex flex-col gap-2">
              <button
                onClick={confirmDelete}
                disabled={deleteMaze.isPending}
                className="inline-flex h-11 w-full items-center justify-center rounded-lg text-sm font-semibold text-white transition hover:-translate-y-px disabled:opacity-60"
                style={{
                  background: 'hsl(var(--cat-danger))',
                  boxShadow:
                    '0 2px 0 rgba(0,0,0,0.18), inset 0 -2px 0 rgba(0,0,0,0.14)',
                }}
              >
                {deleteMaze.isPending ? 'Excluindo...' : 'Sim, excluir'}
              </button>
              <button
                onClick={() => setToDelete(null)}
                className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-border text-sm font-medium text-ink-2 transition hover:bg-surface-2"
              >
                Cancelar
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  )
}

function Stat({
  label,
  value,
  color,
}: {
  label: string
  value: string | number
  color: 'motion' | 'loops' | 'funcs' | 'vars'
}) {
  const borderColor = {
    motion: 'border-t-blockly-motion',
    loops: 'border-t-blockly-loops',
    funcs: 'border-t-blockly-funcs',
    vars: 'border-t-blockly-vars',
  }[color]

  return (
    <div
      className={`rounded-[10px] border border-t-4 border-border ${borderColor} bg-surface px-3.5 py-3`}
    >
      <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3">
        {label}
      </div>
      <div className="mt-1 font-display text-[22px] font-semibold leading-none text-ink">
        {value}
      </div>
    </div>
  )
}

function getLevelCount(maze: GetUsers200MazesItem) {
  const levels = 'levels' in maze ? maze.levels : undefined
  if (Array.isArray(levels)) return levels.length
  if (typeof levels === 'string') {
    try {
      const parsed = JSON.parse(levels)
      return Array.isArray(parsed) ? parsed.length : 0
    } catch {
      return 0
    }
  }
  return 0
}
