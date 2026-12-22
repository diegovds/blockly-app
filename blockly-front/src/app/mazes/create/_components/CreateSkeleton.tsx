import TileLegend from '@/components/TileLegend'
import type { CSSProperties } from 'react'
import { Icon, type IconName } from '@/components/ui/icon'

// Escala do editor (mazeBuilderUtilities): 14 × 12 casas de 50px
const MAZE_W = 700
const MAZE_H = 600

// O canvas vazio do editor: fundo escuro e casas alternadas (a de cima à
// esquerda clara), 14 × 12, como o MazeBuilder desenha sem imagem
const EMPTY_CANVAS: CSSProperties = {
  aspectRatio: `${MAZE_W} / ${MAZE_H}`,
  backgroundColor: 'hsl(219,46%,10%)',
  backgroundImage:
    'repeating-conic-gradient(transparent 0 25%, rgb(255 255 255 / 0.03) 0 50%)',
  backgroundSize: `${100 / 7}% ${100 / 6}%`,
}

const LEVEL_ACTIONS: { icon: IconName; label: string }[] = [
  { icon: 'plus', label: 'Novo' },
  { icon: 'copy', label: 'Duplicar' },
  { icon: 'minus', label: 'Remover' },
]

/**
 * Espelha o MazeBuilder no estado em que ele abre: sem imagem, com o convite
 * para escolher uma no canvas, o painel com os campos vazios e as ações de
 * nível desativadas. Nada aqui vem da API (o servidor só confere a sessão),
 * então é tudo o real, só que sem interação.
 */
export function CreateSkeleton() {
  return (
    <div
      role="status"
      aria-label="Carregando o editor…"
      data-fullscreen
      className="bleed-panel fixed bottom-0 left-1/2 top-[72px] z-30 flex w-full max-w-[1600px] -translate-x-1/2 flex-col"
      style={{ background: 'hsl(219,46%,7%)' }}
    >
      <div aria-hidden className="contents">
        {/* ── Barra do topo ── */}
        <div className="bleed-rule flex shrink-0 items-center gap-2 border-b border-white/10 px-4 py-2 md:px-9 lg:h-14 lg:py-0">
          <div className="min-w-0 flex-1">
            <p className="hidden font-mono text-xs text-white/45 sm:block">
              // editor de labirinto
            </p>
            <p className="truncate font-display text-base font-medium text-white/90">
              Novo jogo
            </p>
          </div>
          <span className="flex h-9 items-center gap-2 rounded-lg border border-white/15 px-3 text-xs font-medium text-white/60">
            <Icon name="help" />
            <span className="hidden sm:inline">Ajuda</span>
          </span>
          <span className="flex h-9 items-center gap-2 rounded-lg bg-blockly-loops-on-ink px-4 text-sm font-medium text-white">
            <Icon name="save" />
            Salvar
          </span>
        </div>

        {/* ── Canvas e painel ── */}
        <div className="flex flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
          <div className="flex min-w-0 shrink-0 flex-col items-center p-4 lg:flex-1 lg:justify-center lg:p-6">
            <div
              className="w-full rounded-xl bg-white/5 p-1.5 shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_24px_48px_-16px_rgba(0,0,0,0.6)]"
              style={{ maxWidth: MAZE_W + 12 }}
            >
              <div
                className="flex w-full flex-col items-center justify-center gap-2 rounded-[6px] border border-dashed border-white/15 px-6 text-center"
                style={EMPTY_CANVAS}
              >
                <span className="mb-1 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/60">
                  <Icon name="imagePlus" size={18} />
                </span>
                <span className="text-sm font-medium text-white/90">
                  Escolha uma imagem de fundo
                </span>
                <span className="text-xs text-white/60">
                  PNG ou JPG. O labirinto é desenhado por cima dela.
                </span>
              </div>
            </div>
            <TileLegend />
          </div>

          {/* ── Painel ── */}
          <div className="flex w-full shrink-0 flex-col gap-8 border-t border-white/10 p-4 pb-8 lg:w-[320px] lg:overflow-y-auto lg:border-l lg:border-t-0 lg:p-5">
            <div className="flex flex-col gap-4">
              <p className="text-sm font-medium text-white/90">Jogo</p>
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-white/60">
                  Nome do jogo
                </span>
                <span className="flex h-10 w-full items-center rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-white/40">
                  Ex.: Caminho até a lua
                </span>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-white/60">
                  Imagem de fundo
                </span>
                <span className="flex h-10 items-center gap-2 rounded-lg border border-dashed border-white/15 px-3 text-xs text-white/60">
                  <Icon name="imagePlus" />
                  <span className="flex-1 truncate">Escolher imagem</span>
                </span>
              </div>
            </div>

            {/* No celular os níveis vêm logo abaixo do canvas, como no editor */}
            <div className="order-first flex flex-col gap-3 lg:order-none">
              <div className="flex items-baseline justify-between">
                <p className="text-sm font-medium text-white/90">Níveis</p>
              </div>
              <p className="text-xs leading-relaxed text-white/45">
                Escolha uma imagem de fundo para criar o primeiro nível.
              </p>
              <div className="grid grid-cols-3 gap-2">
                {LEVEL_ACTIONS.map(({ icon, label }) => (
                  <span
                    key={label}
                    className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-white/15 px-2 text-xs font-medium text-white/60 opacity-40"
                  >
                    <Icon name={icon} size={16} />
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
