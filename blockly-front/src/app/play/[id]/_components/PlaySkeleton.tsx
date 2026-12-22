import type { CSSProperties } from 'react'
import TileLegend from '@/components/TileLegend'
import { Icon } from '@/components/ui/icon'

// O labirinto do jogo tem 14 × 12 casas de 50px, como no editor
const MAZE_W = 700
const MAZE_H = 600

const BAR = 'animate-pulse rounded bg-white/10'
const OUTLINE_BTN =
  'flex h-9 w-9 items-center justify-center gap-2 rounded-lg border border-white/15 text-xs font-medium text-white/60 sm:w-auto sm:px-3'

/**
 * Espelha a tela do MazeGame enquanto o servidor busca o jogo: o mesmo painel
 * escuro fixo, a barra do topo com os botões reais (inertes), as abas do
 * celular, a moldura do labirinto com o mesmo "Carregando o labirinto…" que
 * o jogo mostra ao montar, e a coluna do editor de blocos. Só o nome do jogo
 * e o contador de níveis, que vêm da API, ficam em skeleton.
 */
export function PlaySkeleton() {
  return (
    <div
      role="status"
      aria-label="Carregando o jogo…"
      data-fullscreen
      className="bleed-panel fixed bottom-0 left-1/2 top-[72px] z-30 flex w-full max-w-[1600px] -translate-x-1/2 flex-col"
      style={{ background: 'hsl(219,46%,7%)' }}
    >
      {/* ── Barra do topo ── */}
      <div
        aria-hidden
        className="bleed-rule flex h-14 shrink-0 items-center gap-1.5 border-b border-white/10 px-2 sm:gap-2 sm:px-4 md:px-9"
      >
        <span className="flex h-9 shrink-0 items-center gap-2 rounded-lg px-2 text-sm text-white/60 md:-ml-2">
          <Icon name="arrowLeft" />
          <span className="hidden sm:inline">Jogo</span>
        </span>
        <span className="hidden h-4 w-px bg-white/10 sm:block" />

        <div className="flex min-w-0 flex-1 items-center gap-2 sm:pl-1">
          <div className={`h-4 w-32 sm:w-40 ${BAR}`} />
          <div className={`h-3 w-6 lg:hidden ${BAR}`} />
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <span className={OUTLINE_BTN}>
            <Icon name="help" />
            <span className="hidden sm:inline">Ajuda</span>
          </span>
          <span className={OUTLINE_BTN}>
            <Icon name="rotateCcw" />
            <span className="hidden sm:inline">Recomeçar</span>
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 font-mono text-xs font-medium tabular-nums text-white/60 sm:w-10">
            1×
          </span>
          <span className="flex h-9 items-center gap-2 rounded-lg bg-blockly-loops-on-ink px-3 text-sm font-medium text-white opacity-40 sm:px-4">
            <Icon name="play" />
            Carregando…
          </span>
        </div>
      </div>

      {/* ── Abas (só no layout compacto) ── */}
      <div
        aria-hidden
        className="flex shrink-0 gap-1 border-b border-white/10 p-1.5 lg:hidden"
      >
        <span className="flex h-9 flex-1 items-center justify-center rounded-lg bg-white/10 text-sm font-medium text-white/90">
          Labirinto
        </span>
        <span className="flex h-9 flex-1 items-center justify-center rounded-lg text-sm font-medium text-white/60">
          Blocos
        </span>
      </div>

      {/* ── Labirinto e blocos ── */}
      <div className="relative flex flex-1 overflow-hidden">
        <div
          className="absolute inset-0 flex flex-col items-center justify-start overflow-y-auto p-4 lg:static lg:min-w-[calc(var(--maze-w)+60px)] lg:shrink-0 lg:justify-center lg:overflow-visible lg:border-r lg:border-white/10 lg:p-6"
          style={{ '--maze-w': `${MAZE_W}px` } as CSSProperties}
        >
          <div className="w-full max-w-[calc(var(--maze-w)+12px)] shrink-0 rounded-xl bg-white/5 p-1.5 shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_24px_48px_-16px_rgba(0,0,0,0.6)] lg:w-[calc(var(--maze-w)+12px)]">
            <div
              className="relative flex w-full flex-col items-center justify-center gap-3 rounded-[6px] bg-white/[0.03]"
              style={{ aspectRatio: `${MAZE_W} / ${MAZE_H}` }}
            >
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-white/15 border-t-white/70" />
              <p className="text-sm text-white/60">Carregando o labirinto…</p>
            </div>
          </div>
          <TileLegend showEmpty={false} />
        </div>

        {/* Coluna dos blocos: no celular fica atrás da aba "Labirinto" */}
        <div className="invisible absolute inset-0 flex flex-col overflow-hidden lg:visible lg:static lg:flex-1">
          <div className="hidden h-10 shrink-0 items-center border-b border-white/10 px-4 lg:flex">
            <span className="font-mono text-xs text-white/45">
              // editor de blocos
            </span>
            <span className="ml-auto text-xs text-white/45">
              Carregando os blocos…
            </span>
          </div>
          <div className="flex-1" />
        </div>
      </div>
    </div>
  )
}
