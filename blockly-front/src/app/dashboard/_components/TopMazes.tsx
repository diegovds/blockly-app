import type { GetUsersStats200TopMazesItem } from '@/http/api'
import { formatInteger, formatPercent } from '@/lib/format'
import Image from 'next/image'
import Link from 'next/link'

type Props = { mazes?: GetUsersStats200TopMazesItem[] }

const SKELETON_ROWS = 5

// Como no grid do celular: a imagem (7:6, 84 × 72; 70 × 60 no celular, para
// sobrar espaço ao texto) fica recuada 4px dentro
// de uma moldura com borda, sem encostar no canto arredondado. Raios
// aninhados: moldura 8px = imagem 4px + 4px de respiro
const FRAME = 'shrink-0 rounded-md border border-border bg-surface p-1'
const THUMB = 'block aspect-[7/6] w-[70px] rounded sm:w-[84px]'

/**
 * Os jogos mais jogados, cada um com a miniatura do primeiro nível, uma
 * barra fina proporcional às jogadas (o mais jogado enche a barra) e a taxa
 * de conclusão. Só a barra do primeiro leva o verde; as outras ficam neutras.
 * As jogadas contam desde a publicação, não só os 30 dias do gráfico ao lado.
 * Cada linha é um link só, com fundo ao passar o mouse.
 */
const ROW = '-mx-2 flex items-center gap-3 rounded-lg p-2'
const TRACK = 'mt-1.5 h-1.5 overflow-hidden rounded-full'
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
                  className={`${ROW} transition-colors hover:bg-surface-2/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blockly-motion`}
                >
                  <span className={FRAME}>
                    <span
                      className={`${THUMB} relative overflow-hidden bg-surface-2`}
                    >
                      <Image
                        src={maze.previewUrl}
                        alt=""
                        fill
                        sizes="84px"
                        className="object-cover"
                      />
                    </span>
                  </span>

                  <span className="block min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="min-w-0 truncate text-sm font-medium text-ink">
                        {maze.name}
                      </span>
                      <span className="shrink-0 text-sm font-medium tabular-nums text-ink">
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
                        className={`block h-full rounded-full ${index === 0 ? 'bg-blockly-loops' : ''}`}
                        style={{
                          width: `${(maze.completions / max) * 100}%`,
                          background:
                            index === 0 ? undefined : 'hsl(var(--ink) / 0.3)',
                        }}
                      />
                    </span>
                    <span className="mt-1 block truncate text-xs tabular-nums text-ink-3">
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
                <div className={FRAME}>
                  <div className={`${THUMB} bg-surface-2`} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex h-5 items-center justify-between gap-3">
                    <div className="h-3 w-32 rounded bg-surface-2" />
                    <div className="h-3 w-16 rounded bg-surface-2" />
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
