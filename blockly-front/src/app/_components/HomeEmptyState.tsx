import Link from 'next/link'
import { Icon } from '@/components/ui/icon'

/** Nenhum jogo publicado ainda: convida a criar o primeiro */
export function HomeEmptyState() {
  return (
    <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center">
      <h2 className="font-display text-lg font-semibold text-ink">
        Ainda não há jogos publicados
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-3">
        Desenhe um labirinto sobre uma imagem e compartilhe o link para alguém
        resolver com blocos.
      </p>
      <Link
        href="/mazes/create"
        className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-blockly-loops px-5 text-sm font-semibold text-white transition-[filter] hover:brightness-110"
      >
        <Icon name="plus" />
        Criar o primeiro jogo
      </Link>
    </div>
  )
}
