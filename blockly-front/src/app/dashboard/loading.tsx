import { MazeGridSkeleton } from '@/components/MazeGridSkeleton'
import { Icon } from '@/components/ui/icon'
import { PROFILE_PAGE_LIMIT } from '@/lib/profile-query'
import { DashboardStats } from './_components/DashboardStats'
import Link from 'next/link'

// Mesmo cabeçalho do DashboardClient: título e botão reais, só a contagem,
// os números das estatísticas e os cards em skeleton.
export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Carregando seus jogos…"
      className="min-h-[calc(100vh-72px)] bg-background px-6 py-8 lg:px-9"
    >
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold leading-tight text-ink">
            Meus jogos
          </h1>
          <div className="mt-1 flex h-5 items-center">
            <div className="h-3 w-28 animate-pulse rounded bg-surface-2" />
          </div>
        </div>

        <Link
          href="/mazes/create"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-blockly-loops px-5 text-sm font-semibold text-white shadow-[inset_0_-2px_0_rgb(0_0_0_/_0.15)] transition-[filter] hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blockly-motion"
        >
          <Icon name="plus" className="h-4 w-4" />
          Novo jogo
        </Link>
      </header>

      <DashboardStats />

      <h2 className="mb-3 font-display text-base font-semibold text-ink">
        Seus jogos
      </h2>
      <MazeGridSkeleton count={PROFILE_PAGE_LIMIT} />
    </div>
  )
}
