import { Metadata } from 'next'
import Link from 'next/link'
import MazeSample from '@/components/MazeSample'
import { BlockChip } from '@/components/ui/block-chip'
import { Icon } from '@/components/ui/icon'

export const metadata: Metadata = {
  title: 'My BLOCKLY Maze | Sobre',
  description: 'Sobre a plataforma My BLOCKLY Maze.',
}

const pillars = [
  {
    step: '01',
    title: 'Crie o caminho',
    text: 'Desenhe o labirinto sobre uma imagem, marque inicio e fim, e organize os niveis como pequenos desafios.',
    color: 'motion',
  },
  {
    step: '02',
    title: 'Resolva com blocos',
    text: 'Quem joga usa comandos visuais para mover o personagem, repetir acoes e tomar decisoes no caminho.',
    color: 'loops',
  },
  {
    step: '03',
    title: 'Compartilhe o codigo',
    text: 'Cada jogo ganha um codigo curto e uma pagina propria para a comunidade acessar, jogar e comparar ideias.',
    color: 'funcs',
  },
] as const

const features = ['Blockly', 'multiplos niveis', 'codigo publico', 'ranking por jogadas']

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
            <h1 className="font-display text-5xl font-semibold leading-none tracking-tight sm:text-6xl">
              My BLOCKLY Maze
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-white/75">
              Um ambiente para criar, publicar e resolver jogos de labirinto com programacao
              visual. A proposta e transformar logica em movimento: blocos entram, caminhos
              aparecem, erros viram tentativa.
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
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-3">maze preview</span>
                <BlockChip color="loops" size="sm" className="after:hidden">
                  logica
                </BlockChip>
              </div>
              <MazeSample size={360} cells={10} seed={9} variant="ink" />
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-8 lg:px-9">
        <div className="mb-4 font-mono text-xs uppercase tracking-[0.12em] text-ink-3">// COMO FUNCIONA</div>
        <div className="grid gap-4 lg:grid-cols-3">
          {pillars.map((item) => (
            <article key={item.step} className="rounded-xl border border-border bg-surface p-5 shadow-[0_1px_0_0_hsl(var(--border))]">
              <BlockChip color={item.color} size="sm" className="mb-5 after:hidden">
                {item.step}
              </BlockChip>
              <h2 className="font-display text-xl font-semibold text-ink">{item.title}</h2>
              <p className="mt-3 text-sm leading-6 text-ink-3">{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="px-6 pb-10 lg:px-9">
        <div className="grid gap-5 rounded-xl border border-border bg-surface p-5 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <div className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-ink-3">// PARA QUEM</div>
            <h2 className="font-display text-2xl font-semibold text-ink">
              Feito para aulas, oficinas e desafios rapidos.
            </h2>
            <p className="mt-3 text-sm leading-6 text-ink-3">
              O criador monta o cenario e define as regras do caminho. Quem joga aprende
              decomposicao, repeticao e condicao testando solucoes em um espaco visual.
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
