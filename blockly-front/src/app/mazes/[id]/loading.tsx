import { Icon } from '@/components/ui/icon'
import Link from 'next/link'

const BAR = 'animate-pulse rounded bg-white/10'

// Mesma grade do MazeDetailClient. O link de volta é real; nome, labirinto,
// ações e níveis dependem do jogo e ficam em skeleton.
export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Carregando jogo…"
      className="min-h-[calc(100vh-72px)] bg-ink text-white"
    >
      <div className="mx-auto max-w-[1140px] px-6 pb-12 pt-6 lg:px-9">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded text-sm text-white/60 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60"
        >
          <Icon name="arrowLeft" className="h-4 w-4" />
          Jogos
        </Link>

        <div
          aria-hidden
          className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,700px)_320px] lg:grid-rows-[auto_auto_1fr] lg:gap-x-12"
        >
          {/* cód., nome e "por … · data · jogadas", nas alturas do texto */}
          <div className="lg:col-start-2 lg:row-start-1">
            <div className="flex h-4 items-center">
              <div className={`h-3 w-20 ${BAR}`} />
            </div>
            <div className="mt-2 flex h-[37.5px] items-center">
              <div className={`h-7 w-3/4 ${BAR}`} />
            </div>
            <div className="mt-2 flex h-5 items-center">
              <div className={`h-3 w-56 ${BAR}`} />
            </div>
          </div>

          <div className="self-start rounded-xl bg-white/5 p-1.5 ring-1 ring-white/10 lg:col-start-1 lg:row-span-3 lg:row-start-1">
            <div className="aspect-[7/6] animate-pulse rounded-[6px] bg-white/5" />
          </div>

          <div className="flex flex-col gap-2 lg:col-start-2 lg:row-start-3">
            <div className={`h-12 rounded-lg ${BAR}`} />
            <div className="h-10 rounded-lg border border-white/15" />
          </div>

          {/* Quase todo jogo tem de 2 a 4 níveis: reserva uma linha de
              miniaturas, com o "1 de N" */}
          <div className="lg:col-start-2 lg:row-start-2">
            <div className="mb-3 flex h-5 items-center justify-between">
              <div className={`h-3 w-12 ${BAR}`} />
              <div className={`h-3 w-10 ${BAR}`} />
            </div>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-5 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-md bg-white/5 p-1 ring-1 ring-white/10"
                >
                  <div className="aspect-[7/6] animate-pulse rounded bg-white/5" />
                  <div className="flex h-5 items-center justify-center pt-1">
                    <div className="h-2.5 w-2 animate-pulse rounded-sm bg-white/10" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
