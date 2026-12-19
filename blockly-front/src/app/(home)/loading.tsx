import { MazeGridSkeleton } from '@/components/MazeGridSkeleton'
import { HOME_PAGE_LIMIT } from '@/lib/mazes-query'
import { HomeHero } from './_components/HomeHero'

// O hero e o rótulo não dependem da API: aparecem já prontos. Só a contagem
// de jogos (no hero) e os cards esperam os dados.
export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Carregando jogos…"
      className="min-h-[calc(100vh-72px)] bg-background"
    >
      <HomeHero loading />

      <section className="px-4 pb-10 pt-6 sm:px-6 sm:pt-8 lg:px-9">
        <h2 className="mb-4 font-mono text-xs font-normal text-ink-3">
          // criados recentemente
        </h2>
        <MazeGridSkeleton count={HOME_PAGE_LIMIT} />
      </section>
    </div>
  )
}
