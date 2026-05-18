import Link from 'next/link'
import MazeSample from '@/components/MazeSample'
import { Icon } from '@/components/ui/icon'

export function HomeEmptyState() {
  return (
    <div className="grid min-h-[420px] items-center gap-8 rounded-[2px] border border-dashed border-ink/25 bg-surface p-6 text-center sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:text-left">
      <div className="mx-auto w-full max-w-[260px] rounded-[2px] border-4 border-ink bg-blockly-events p-4 shadow-[8px_8px_0_hsl(var(--ink))]">
        <MazeSample size={230} variant="sun" />
      </div>
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-3">
          nenhum jogo encontrado
        </p>
        <h3 className="mt-3 font-display text-4xl font-black leading-tight text-ink">
          Seja a primeira pessoa a publicar um labirinto.
        </h3>
        <p className="mt-4 max-w-xl text-sm leading-6 text-ink-3">
          Crie uma fase, defina o caminho e deixe a comunidade tentar resolver
          com blocos.
        </p>
        <Link
          href="/mazes/create"
          className="mt-7 inline-flex items-center justify-center gap-2 rounded-sm bg-ink px-6 py-3 font-display font-black text-white shadow-[5px_5px_0_hsl(var(--cat-events))] transition hover:-translate-y-0.5"
        >
          Criar primeiro jogo
          <Icon name="plus" className="h-4 w-4" />
        </Link>
      </div>
    </div>
  )
}
