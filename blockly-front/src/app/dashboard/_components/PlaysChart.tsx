'use client'

import type { GetUsersStats200DailyItem } from '@/http/api'
import { formatDay, formatInteger } from '@/lib/format'
import { useState } from 'react'

type Props = { daily?: GetUsersStats200DailyItem[] }

// Área do traço em unidades do viewBox. O SVG estica para a largura do card
// (preserveAspectRatio="none") e o traço não engrossa (non-scaling-stroke);
// textos, marcador e tooltip são HTML posicionado em %, então não distorcem
const W = 600
const H = 160

const SLIDE =
  'transition-[left,top] duration-[120ms] ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none'

/**
 * Topo do eixo: o próximo número redondo acima do máximo, no mínimo 4 e
 * sempre com metade inteira (a linha do meio não mostra 7,5)
 */
function niceMax(max: number) {
  if (max <= 4) return 4
  const step = 10 ** Math.floor(Math.log10(max))
  const unit = 2 * Math.max(1, step / 2)
  return Math.ceil(max / unit) * unit
}

/**
 * Curva monotônica (o mesmo método do curveMonotoneX do d3): passa por todos
 * os pontos e nunca sobe acima de um pico nem desce abaixo de um vale, então
 * suaviza o serrilhado sem inventar valores. Pontos igualmente espaçados.
 */
function monotonePath(points: Array<[number, number]>) {
  const n = points.length
  if (n < 2) return ''
  const h = points[1][0] - points[0][0]
  const slopes = points.slice(1).map(([, y], i) => (y - points[i][1]) / h)
  const tangents = points.map((_, i) => {
    if (i === 0) return slopes[0]
    if (i === n - 1) return slopes[n - 2]
    const a = slopes[i - 1]
    const b = slopes[i]
    if (a * b <= 0) return 0
    return (
      Math.sign(a) * Math.min(Math.abs(a), Math.abs(b), Math.abs(a + b) / 4) * 2
    )
  })

  let d = `M${points[0][0]} ${points[0][1]}`
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = points[i]
    const [x1, y1] = points[i + 1]
    d += ` C${x0 + h / 3} ${y0 + (tangents[i] * h) / 3} ${x1 - h / 3} ${y1 - (tangents[i + 1] * h) / 3} ${x1} ${y1}`
  }
  return d
}

/**
 * Jogadas concluídas por dia, uma linha só. Passar o mouse (ou o dedo)
 * mostra o dia e o número; uma tabela escondida leva os mesmos dados aos
 * leitores de tela.
 */
export function PlaysChart({ daily }: Props) {
  const [hover, setHover] = useState<number | null>(null)

  return (
    <section
      aria-labelledby="plays-chart-title"
      className="flex h-full flex-col rounded-xl border border-border bg-surface p-4 sm:p-5"
    >
      {/* O total do período fica no card de jogadas, acima: aqui não repete */}
      <header>
        <h2
          id="plays-chart-title"
          className="font-display text-base font-semibold text-ink"
        >
          Jogadas concluídas por dia
        </h2>
        <p className="text-sm text-ink-3">Últimos 30 dias</p>
      </header>

      {daily ? (
        <Plot daily={daily} hover={hover} onHover={setHover} />
      ) : (
        <div className="mt-5 min-h-[184px] flex-1 animate-pulse rounded-lg bg-surface-2" />
      )}
    </section>
  )
}

function Plot({
  daily,
  hover,
  onHover,
}: {
  daily: GetUsersStats200DailyItem[]
  hover: number | null
  onHover: (index: number | null) => void
}) {
  const max = niceMax(Math.max(...daily.map((day) => day.completions)))
  const last = daily.length - 1
  const x = (i: number) => (i / last) * W
  const y = (value: number) => H - (value / max) * H
  const line = monotonePath(
    daily.map((day, i) => [x(i), y(day.completions)] as [number, number]),
  )
  const ticks = [max, max / 2, 0]
  const isEmpty = daily.every((day) => day.completions === 0)

  const pick = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const ratio = (event.clientX - rect.left) / rect.width
    onHover(Math.min(last, Math.max(0, Math.round(ratio * last))))
  }

  const active = hover === null ? null : daily[hover]
  const left = (i: number) => `${(i / last) * 100}%`

  return (
    // Cresce até a altura do ranking ao lado (no mínimo 160px de gráfico)
    <div className="mt-5 flex flex-1 flex-col">
      <div className="flex min-h-40 flex-1 gap-3">
        {/* Eixo y: três valores, alinhados às linhas de grade */}
        <div
          aria-hidden
          className="relative w-6 shrink-0 font-mono text-[11px] tabular-nums text-ink-3"
        >
          {ticks.map((tick) => (
            <span
              key={tick}
              className="absolute right-0 -translate-y-1/2"
              style={{ top: `${(1 - tick / max) * 100}%` }}
            >
              {formatInteger(tick)}
            </span>
          ))}
        </div>

        <div
          className="relative flex-1 touch-none"
          onPointerMove={pick}
          onPointerDown={pick}
          onPointerLeave={() => onHover(null)}
        >
          <svg
            aria-hidden
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-visible"
          >
            {ticks.map((tick) => (
              <line
                key={tick}
                x1={0}
                x2={W}
                y1={y(tick)}
                y2={y(tick)}
                stroke="hsl(var(--ink) / 0.08)"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {/* Linha e área entram uma vez, da esquerda para a direita
                (globals.css); o hover só re-renderiza, não reinicia */}
            <g className="chart-reveal">
              <path
                className="chart-area"
                d={`${line} L${W} ${H} L0 ${H} Z`}
                fill="hsl(var(--cat-loops) / 0.08)"
              />
              <path
                d={line}
                fill="none"
                stroke="hsl(var(--cat-loops))"
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </svg>

          {isEmpty && (
            <p className="absolute inset-x-0 top-1/3 text-center text-sm text-ink-3">
              Nenhuma jogada concluída nos últimos 30 dias.
            </p>
          )}

          {/* Marcador desliza entre os dias. Anima left/top, e não
              transform, porque a posição é em % do gráfico; são três
              elementos pequenos e absolutos, sem custo de layout */}
          {active && hover !== null && (
            <>
              <div
                aria-hidden
                className={`pointer-events-none absolute inset-y-0 w-px bg-ink/20 ${SLIDE}`}
                style={{ left: left(hover) }}
              />
              <div
                aria-hidden
                className={`pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blockly-loops ring-2 ring-surface ${SLIDE}`}
                style={{
                  left: left(hover),
                  top: `${(y(active.completions) / H) * 100}%`,
                }}
              />
              <div
                role="status"
                className={`pointer-events-none absolute -top-2 whitespace-nowrap ${SLIDE} rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs shadow-sm ${
                  hover > last * 0.7
                    ? '-translate-x-[calc(100%+8px)]'
                    : 'translate-x-2'
                }`}
                style={{ left: left(hover) }}
              >
                <span className="text-ink-3">{formatDay(active.date)}</span>{' '}
                <span className="font-medium tabular-nums text-ink">
                  {formatInteger(active.completions)}{' '}
                  {active.completions === 1 ? 'jogada' : 'jogadas'}
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Eixo x: primeiro dia, meio e hoje */}
      <div
        aria-hidden
        className="ml-9 mt-2 flex justify-between font-mono text-[11px] text-ink-3"
      >
        <span>{formatDay(daily[0].date)}</span>
        <span>{formatDay(daily[Math.floor(last / 2)].date)}</span>
        <span>hoje</span>
      </div>

      {/* sr-only no div: tabela ignora width de 1px e vazaria para fora da tela */}
      <div className="sr-only">
        <table>
          <caption>Jogadas concluídas por dia nos últimos 30 dias</caption>
          <thead>
            <tr>
              <th scope="col">Dia</th>
              <th scope="col">Jogadas</th>
            </tr>
          </thead>
          <tbody>
            {daily.map((day) => (
              <tr key={day.date}>
                <td>{formatDay(day.date)}</td>
                <td>{day.completions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
