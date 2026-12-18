import type { GetUsersStats200TopMazesItem } from '@/http/api'
import { formatInteger, formatPercent } from '@/lib/format'
import Link from 'next/link'

type Props = { mazes?: GetUsersStats200TopMazesItem[] }

const SKELETON_ROWS = 5

/**
 * Os jogos mais jogados, com uma barra fina proporcional às jogadas (o mais
 * jogado enche a barra) e a taxa de conclusão de cada um.
 */
export function TopMazes({ mazes }: Props) {
  const max = Math.max(1, ...(mazes ?? []).map((maze) => maze.completions))

  return (
    <section
      aria-labelledby="top-mazes-title"
      className="h-full rounded-xl border border-border bg-surface p-5"
    >
      <h2
        id="top-mazes-title"
        className="font-display text-base font-semibold text-ink"
      >
        Mais jogados
      </h2>
      <p className="text-sm text-ink-3">Por jogadas concluídas</p>

      <ol className="mt-4 flex flex-col gap-4">
        {mazes
          ? mazes.map((maze) => (
              <li key={maze.id}>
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
                    className="h-full rounded-full bg-blockly-loops"
                    style={{ width: `${(maze.completions / max) * 100}%` }}
                  />
                </div>
                <p className="mt-1 text-xs tabular-nums text-ink-3">
                  {maze.completionRate === null
                    ? 'Sem tentativas registradas'
                    : `${formatPercent(maze.completionRate)} concluem · ${formatInteger(maze.attempts)} ${maze.attempts === 1 ? 'tentativa' : 'tentativas'}`}
                </p>
              </li>
            ))
          : Array.from({ length: SKELETON_ROWS }, (_, i) => (
              <li key={i} className="animate-pulse">
                <div className="flex h-5 items-center justify-between gap-3">
                  <div className="h-3 w-32 rounded bg-surface-2" />
                  <div className="h-3 w-8 rounded bg-surface-2" />
                </div>
                <div className="mt-1.5 h-1 rounded-full bg-surface-2" />
                <div className="mt-1 flex h-4 items-center">
                  <div className="h-2.5 w-40 rounded bg-surface-2" />
                </div>
              </li>
            ))}
      </ol>
    </section>
  )
}
