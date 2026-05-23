import { Metadata } from 'next'
import Link from 'next/link'
import MazePreview from '@/components/MazePreview'
import { BlockChip } from '@/components/ui/block-chip'
import { Icon } from '@/components/ui/icon'
import { LogoMark } from '@/components/ui/logo-mark'

export const metadata: Metadata = {
  title: 'My BLOCKLY Maze | Sobre',
  description: 'Sobre a plataforma My BLOCKLY Maze.',
}

const pillars = [
  {
    step: '01',
    title: 'Crie o caminho',
    text: 'Escolha uma imagem de fundo, desenhe os tiles do caminho, marque onde o personagem começa e onde termina. Organize em quantos níveis quiser.',
    color: 'motion',
  },
  {
    step: '02',
    title: 'Resolva com blocos',
    text: 'Quem joga monta a solução com blocos visuais: move, vira, repete, testa condições. Ao concluir cada nível corretamente, o código JavaScript gerado pelos blocos aparece na tela.',
    color: 'loops',
  },
  {
    step: '03',
    title: 'Publique e compartilhe',
    text: 'Cada jogo recebe um código curto e uma página própria. Cole o link em qualquer lugar e quem abrir já pode jogar, sem cadastro.',
    color: 'funcs',
  },
] as const

const features = [
  'Blockly',
  'múltiplos níveis',
  'código público',
  'JavaScript gerado',
]

export default function About() {
  return (
    <main className="min-h-[calc(100vh-72px)] bg-background">
      <section className="relative overflow-hidden bg-ink px-6 py-12 text-white lg:px-9">
        <div className="absolute inset-0 opacity-10 [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:28px_28px]" />
        <div className="relative grid gap-10 lg:grid-cols-[1fr_420px] lg:items-center">
          <div className="max-w-3xl">
            <BlockChip color="events" className="mb-5 text-ink">
              sobre a plataforma
            </BlockChip>
            <h1 className="flex flex-wrap items-center gap-x-2 gap-y-2 font-display text-[34px] font-semibold leading-none tracking-tight sm:gap-x-3 sm:text-6xl">
              <LogoMark size={40} className="shrink-0 sm:h-16 sm:w-16" />
              <span className="inline-flex items-baseline gap-1.5 sm:gap-2">
                <span className="font-light text-white/70">My</span>
                <span
                  className="font-bold"
                  style={{ color: 'hsl(var(--cat-loops))' }}
                >
                  BLOCKLY
                </span>
                <span className="font-light text-white/70">Maze</span>
              </span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-white/75">
              Crie labirintos, publique com um link e deixe quem jogar resolver
              usando blocos de código. Cada tentativa errada é uma hipótese
              descartada. Cada nível concluído mostra o JavaScript que os blocos
              geraram.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/mazes/create"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-blockly-loops px-5 text-sm font-semibold text-white shadow-[0_2px_0_0_rgb(14_22_38_/_0.18),inset_0_-2px_0_rgb(0_0_0_/_0.15)] transition hover:-translate-y-0.5"
              >
                <Icon name="plus" className="h-4 w-4" />
                Criar jogo
              </Link>
              <Link
                href="/"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/40 px-5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Ver jogos
                <Icon name="arrowRight" className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div className="absolute -right-3 -top-3 h-20 w-20 rounded-md bg-blockly-events" />
            <div className="relative rounded-[14px] border-4 border-white bg-surface p-5 shadow-[12px_12px_0_hsl(var(--cat-events))]">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-3">
                  maze preview
                </span>
                <BlockChip color="loops" size="sm" className="after:hidden">
                  lógica
                </BlockChip>
              </div>
              <MazePreview />
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-8 lg:px-9">
        <div className="mb-4 font-mono text-xs uppercase tracking-[0.12em] text-ink-3">
          // COMO FUNCIONA
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {pillars.map((item) => (
            <article
              key={item.step}
              className="rounded-xl border border-border bg-surface p-5 shadow-[0_1px_0_0_hsl(var(--border))]"
            >
              <BlockChip
                color={item.color}
                size="sm"
                className="mb-5 after:hidden"
              >
                {item.step}
              </BlockChip>
              <h2 className="font-display text-xl font-semibold text-ink">
                {item.title}
              </h2>
              <p className="mt-3 text-sm leading-6 text-ink-3">{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="px-6 pb-10 lg:px-9">
        <div className="grid gap-5 rounded-xl border border-border bg-surface p-5 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <div className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-ink-3">
              // PARA QUEM
            </div>
            <h2 className="font-display text-2xl font-semibold text-ink">
              Feito para aulas, oficinas e desafios rápidos.
            </h2>
            <p className="mt-3 text-sm leading-6 text-ink-3">
              O criador define o labirinto e os níveis. Quem joga descobre na
              prática como sequência, repetição e condição funcionam, sem
              precisar digitar uma linha sequer. O código JavaScript aparece só
              depois de resolver, não antes.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 lg:justify-end">
            {features.map((feature, index) => (
              <span
                key={feature}
                className={`rounded-md border px-3 py-2 text-sm font-semibold ${
                  index === 0
                    ? 'border-ink bg-ink text-white'
                    : 'border-border bg-background text-ink-2'
                }`}
              >
                {feature}
              </span>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
