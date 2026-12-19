import type { GetUsersStats200 } from '@/http/api'
import { formatInteger } from '@/lib/format'
import { CountUp } from './CountUp'

type Props = { stats?: GetUsersStats200 }

/**
 * Os três números do painel. Sem dados (carregando), o rótulo fica e só o
 * número e a linha de contexto viram skeleton, com as mesmas alturas.
 */
export function StatTiles({ stats }: Props) {
  const totals = stats?.totals
  const last30 = stats?.daily.reduce((sum, day) => sum + day.completions, 0)

  const tiles = [
    {
      label: 'Jogadas concluídas',
      value: totals && <CountUp value={totals.completions} format="integer" />,
      context:
        last30 === undefined
          ? undefined
          : `${formatInteger(last30)} nos últimos 30 dias`,
    },
    {
      label: 'Tentativas',
      value: totals && <CountUp value={totals.attempts} format="integer" />,
      context: totals && 'Vezes que abriram seus jogos',
    },
    {
      label: 'Taxa de conclusão',
      value:
        totals &&
        (totals.completionRate === null ? (
          '—'
        ) : (
          <CountUp value={totals.completionRate} format="percent" />
        )),
      context: totals && 'Das tentativas chegam ao fim',
    },
  ]

  return (
    // No celular os três ficam lado a lado, só rótulo e número
    <dl className="grid grid-cols-3 gap-2 sm:gap-3">
      {tiles.map((tile) => (
        <div
          key={tile.label}
          className="rounded-xl border border-border bg-surface p-3 sm:p-5"
        >
          <dt className="min-h-8 text-xs leading-4 text-ink-3 sm:min-h-0 sm:text-sm">
            {tile.label}
          </dt>
          <dd className="mt-1">
            <span className="flex h-7 items-center font-display text-xl font-semibold tabular-nums text-ink sm:h-9 sm:text-3xl">
              {tile.value ?? (
                <span className="block h-5 w-12 animate-pulse rounded bg-surface-2 sm:h-6 sm:w-20" />
              )}
            </span>
            <span className="hidden h-5 items-center text-sm tabular-nums text-ink-3 sm:flex">
              {tile.context ?? (
                <span className="block h-3 w-36 animate-pulse rounded bg-surface-2" />
              )}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  )
}
