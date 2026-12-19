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
      <p className="text-sm text-ink-3">Por jogadas concluídas</p>

      <ol className="mt-4 flex flex-col gap-3">
        {mazes
          ? mazes.map((maze, index) => (
              <li key={maze.id} className="flex items-center gap-3">
                <Link
                  href={`/mazes/${maze.id}`}
                  tabIndex={-1}
                  aria-hidden
                  className={FRAME}
                >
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
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <Link
                      href={`/mazes/${maze.id}`}
                      className="min-w-0 truncate text-sm font-medium text-ink hover:underline"
                    >
                      {maze.name}
                    </Link>
                    <span className="shrink-0 text-sm font-medium tabular-nums text-ink">
                      {formatInteger(maze.completions)}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-surface-2">
                    <div
                      className={`h-full rounded-full ${index === 0 ? 'bg-blockly-loops' : ''}`}
                      style={{
                        width: `${(maze.completions / max) * 100}%`,
                        background:
                          index === 0 ? undefined : 'hsl(var(--ink) / 0.22)',
                      }}
                    />
                  </div>
                  <p className="mt-1 truncate text-xs tabular-nums text-ink-3">
                    {maze.completionRate === null
                      ? 'Sem tentativas registradas'
                      : `${formatPercent(maze.completionRate)} concluem · ${formatInteger(maze.attempts)} ${maze.attempts === 1 ? 'tentativa' : 'tentativas'}`}
                  </p>
                </div>
              </li>
            ))
          : Array.from({ length: SKELETON_ROWS }, (_, i) => (
              <li key={i} className="flex animate-pulse items-center gap-3">
                <div className={FRAME}>
                  <div className={`${THUMB} bg-surface-2`} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex h-5 items-center justify-between gap-3">
                    <div className="h-3 w-32 rounded bg-surface-2" />
                    <div className="h-3 w-8 rounded bg-surface-2" />
                  </div>
                  <div className="mt-1.5 h-1 rounded-full bg-surface-2" />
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
