import type { GetUsersStats200TopMazesItem } from '@/http/api'
import { formatInteger, formatPercent } from '@/lib/format'
import Image from 'next/image'
import Link from 'next/link'

type Props = { mazes?: GetUsersStats200TopMazesItem[] }

const SKELETON_ROWS = 5

// Miniatura solta, sem moldura, em 7:6. No celular segue a lista compacta
// dos cards (112 × 96, canto de 4px); a partir de sm fica em 84 × 72, canto
// de 6px. Cantos pequenos para não cortar o caminho que encosta na borda
const THUMB =
  'relative block aspect-7/6 w-28 shrink-0 overflow-hidden rounded bg-surface-2 sm:w-[84px] sm:rounded-md'
const ROW = '-mx-2 flex items-center gap-3 rounded-lg p-2'
const TRACK = 'mt-1.5 h-1.5 overflow-hidden rounded-full'

/**
 * Os jogos mais jogados, cada um com a miniatura do primeiro nível, uma
 * barra fina proporcional às jogadas (o mais jogado enche a barra) e a taxa
 * de conclusão. Só a barra do primeiro leva o verde; as outras ficam neutras.
 * As jogadas contam desde a publicação, não só os 30 dias do gráfico ao lado.
 * Cada linha é um link só, com fundo ao passar o mouse.
 */
export function TopMazes({ mazes }: Props) {
  const max = Math.max(1, ...(mazes ?? []).map((maze) => maze.completions))

  return (
    <section
      aria-labelledby="top-mazes-title"
      className="h-full rounded-xl border border-border bg-surface p-4 sm:p-5"
    >
      <h2
        id="top-mazes-title"
        className="font-display text-base font-semibold text-ink"
      >
        Mais jogados
      </h2>
      <p className="text-sm text-ink-3">
        Jogadas concluídas desde a publicação
      </p>

      <ol className="mt-3 flex flex-col gap-1">
        {mazes
          ? mazes.map((maze, index) => (
              <li key={maze.id}>
                <Link
                  href={`/mazes/${maze.id}`}
                  className={`${ROW} transition-colors hover:bg-surface-2/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blockly-motion focus-visible:outline-solid`}
                >
                  <span className={THUMB}>
                    <Image
                      src={maze.previewUrl}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 112px, 84px"
                      className="object-cover"
                      // Cinco miniaturas no topo do painel: carregam já (a 1ª costuma
                      // ser o LCP da página)
                      loading="eager"
                    />
                  </span>

                  <span className="block min-w-0 flex-1">
                    {/* No celular e entre lg e xl (coluna estreita ao lado do gráfico),
                        as jogadas descem para baixo do nome, que fica inteiro */}
                    <span className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between sm:gap-3 lg:flex-col lg:items-stretch lg:gap-0 xl:flex-row xl:items-baseline xl:gap-3">
                      {/* No celular, o título segue o dos cards; a partir de sm, texto de lista */}
                      <span className="min-w-0 truncate font-display text-[15px] font-semibold text-ink sm:font-sans sm:text-sm sm:font-medium">
                        {maze.name}
                      </span>
                      <span className="shrink-0 text-sm font-medium text-ink tabular-nums">
                        {formatInteger(maze.completions)}{' '}
                        <span className="text-xs font-normal text-ink-3">
                          {maze.completions === 1 ? 'jogada' : 'jogadas'}
                        </span>
                      </span>
                    </span>
                    <span
                      className={`block ${TRACK}`}
                      style={{ background: 'hsl(var(--ink) / 0.06)' }}
                    >
                      <span
                        className={`bar-grow block h-full rounded-full ${index === 0 ? 'bg-blockly-loops' : ''}`}
                        style={{
                          // Crescem do zero, uma depois da outra (globals.css)
                          animationDelay: `${150 + index * 100}ms`,
                          width: `${(maze.completions / max) * 100}%`,
                          background:
                            index === 0 ? undefined : 'hsl(var(--ink) / 0.3)',
                        }}
                      />
                    </span>
                    <span className="mt-1 block truncate text-xs text-ink-3 tabular-nums lg:whitespace-normal xl:truncate">
                      {maze.completionRate === null
                        ? 'Sem tentativas registradas'
                        : `${formatPercent(maze.completionRate)} de ${formatInteger(maze.attempts)} ${maze.attempts === 1 ? 'tentativa conclui' : 'tentativas concluem'}`}
                    </span>
                  </span>
                </Link>
              </li>
            ))
          : Array.from({ length: SKELETON_ROWS }, (_, i) => (
              <li key={i} className={`${ROW} animate-pulse`}>
                <div className={THUMB} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:gap-3 lg:flex-col lg:gap-0 xl:flex-row xl:gap-3">
                    <div className="flex h-5 items-center">
                      <div className="h-3 w-32 rounded bg-surface-2" />
                    </div>
                    <div className="flex h-5 items-center">
                      <div className="h-3 w-16 rounded bg-surface-2" />
                    </div>
                  </div>
                  <div
                    className={TRACK}
                    style={{ background: 'hsl(var(--ink) / 0.06)' }}
                  />
                  <div className="mt-1 flex h-4 items-center">
                    <div className="h-2.5 w-40 rounded bg-surface-2" />
                  </div>
                </div>
              </li>
            ))}
      </ol>
    </section>
  )
}
