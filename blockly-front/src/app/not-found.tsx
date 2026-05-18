import { BlockChip } from '@/components/ui/block-chip'
import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="relative flex min-h-[calc(100vh-72px)] items-center justify-center overflow-hidden bg-background px-6">
      {/* 404 fantasma de fundo */}
      <span
        className="pointer-events-none absolute select-none font-mono font-bold leading-none text-ink"
        style={{ fontSize: 'clamp(140px, 28vw, 300px)', opacity: 0.04 }}
        aria-hidden
      >
        404
      </span>

      {/* Blocos decorativos — esquerda */}
      <div className="pointer-events-none absolute left-8 top-16 hidden flex-col gap-1.5 opacity-40 lg:flex">
        <BlockChip color="events" size="lg">
          quando começar
        </BlockChip>
        <div className="pl-[18px]">
          <BlockChip color="motion" size="lg">
            mover para frente
          </BlockChip>
        </div>
        <div className="pl-9">
          <BlockChip color="loops" size="lg">
            repetir 3 vezes
          </BlockChip>
        </div>
        <div className="pl-[18px]">
          <BlockChip color="vars" size="lg">
            virar à esquerda
          </BlockChip>
        </div>
      </div>

      {/* Blocos decorativos — direita */}
      <div className="pointer-events-none absolute bottom-16 right-8 hidden flex-col items-end gap-1.5 opacity-25 lg:flex">
        <BlockChip color="funcs" size="lg">
          minha função
        </BlockChip>
        <div className="pr-[18px]">
          <BlockChip color="motion" size="lg">
            mover para frente
          </BlockChip>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="relative z-10 max-w-[440px] animate-fade-up text-center">
        <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-ink/35">
          // erro 404
        </p>
        <h1 className="font-display text-[40px] font-semibold leading-[1.1] tracking-tight text-ink">
          Labirinto não encontrado
        </h1>
        <p className="mt-4 text-[14px] leading-relaxed text-ink/50">
          Esta página não existe — talvez o link esteja errado ou o conteúdo foi
          removido.
        </p>

        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-ink px-6 text-sm font-semibold text-white shadow-[0_2px_0_0_rgba(0,0,0,0.2),inset_0_-2px_0_rgba(0,0,0,0.15)] transition hover:-translate-y-0.5"
          >
            ← Voltar ao início
          </Link>
          <Link
            href="/mazes/create"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-border px-6 text-sm font-medium text-ink/60 transition hover:bg-surface-2"
          >
            Criar um labirinto
          </Link>
        </div>
      </div>
    </main>
  )
}
