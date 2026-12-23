import { Icon } from '@/components/ui/icon'
import { Metadata } from 'next'
import { pageMetadata } from '@/lib/page-metadata'
import Link from 'next/link'
import { ExampleLevel } from '@/components/ExampleLevel'

export const metadata: Metadata = pageMetadata({
  title: 'Sobre',
  description:
    'Desenhe um labirinto, publique com um link e deixe quem jogar resolver com blocos de programação.',
  path: '/about',
})

const steps = [
  {
    step: '01',
    title: 'Desenhe o caminho',
    text: 'Envie uma imagem de fundo e clique nas casas (no celular, toque) para marcar o caminho, o início e a chegada. Um jogo pode ter até 10 níveis.',
  },
  {
    step: '02',
    title: 'Resolva com blocos',
    text: 'Quem joga encaixa blocos de mover, virar, testar o caminho e repetir. Quando o personagem chega ao fim, aparece o JavaScript que a pilha gerou. Se travar, dá para ver uma solução.',
  },
  {
    step: '03',
    title: 'Compartilhe o link',
    text: 'Cada jogo ganha uma página e um código curto para a busca. Quem recebe o link joga direto, sem criar conta.',
  },
]

export default function About() {
  return (
    <div className="flex-1 bg-background">
      <section className="bleed-ink bg-ink px-4 py-10 text-white sm:px-6 sm:py-12 lg:px-9 lg:py-16">
        <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-center xl:gap-16">
          <div className="max-w-xl">
            <p className="mb-4 font-mono text-xs text-white/50">
              // sobre o my blockly maze
            </p>
            <h1 className="font-display text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl sm:leading-none">
              Programação em blocos, um labirinto de cada vez
            </h1>
            <p className="mt-5 text-base leading-7 text-white/75">
              Você desenha o caminho sobre uma imagem e publica com um link.
              Quem abre monta uma pilha de blocos até o personagem chegar ao
              fim, sem digitar código.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/mazes/create"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-blockly-loops-on-ink px-5 text-sm font-semibold text-white transition-[filter] hover:brightness-110"
              >
                <Icon name="plus" className="h-4 w-4" />
                Criar jogo
              </Link>
              <Link
                href="/"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/25 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Ver jogos
                <Icon name="arrowRight" className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <ExampleLevel />
        </div>
      </section>

      <section className="grid gap-6 px-4 py-10 sm:px-6 sm:py-12 lg:grid-cols-[280px_1fr] lg:gap-12 lg:px-9">
        <div>
          <p className="mb-2 font-mono text-xs text-ink-3">// como funciona</p>
          <h2 className="font-display text-2xl leading-tight font-semibold text-ink">
            Do desenho ao link
          </h2>
        </div>
        <ol className="divide-y divide-border rounded-xl border border-border bg-surface">
          {steps.map((item) => (
            <li
              key={item.step}
              className="grid gap-2 p-5 sm:grid-cols-[40px_1fr] sm:gap-4"
            >
              <span className="font-mono text-sm text-ink-3 tabular-nums">
                {item.step}
              </span>
              <div>
                <h3 className="font-display text-lg font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="mt-1 max-w-[640px] text-sm leading-6 text-ink-3">
                  {item.text}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
