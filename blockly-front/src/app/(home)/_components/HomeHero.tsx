import Link from 'next/link'
import { Icon } from '@/components/ui/icon'

type Props = {
  totalMazes?: number
  /** A contagem ainda vem: reserva o espaço dela para o hero não mudar de altura */
  loading?: boolean
}

export function HomeHero({ totalMazes, loading = false }: Props) {
  return (
    <section className="bleed-ink bg-ink px-4 py-8 text-white sm:px-6 sm:py-10 lg:px-9">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-[620px]">
          <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight text-white">
            Desenhe um labirinto. Quem jogar resolve com blocos.
          </h1>
          <p className="mt-3 max-w-[500px] text-sm leading-6 text-white/75">
            {loading && (
              <>
                <span
                  aria-hidden
                  className="animate-pulse rounded bg-white/10 text-transparent"
                >
                  00 jogos publicados pela comunidade.
                </span>{' '}
              </>
            )}
            {!loading && totalMazes !== undefined && (
              <>
                {totalMazes}{' '}
                {totalMazes === 1 ? 'jogo publicado' : 'jogos publicados'} pela
                comunidade.{' '}
              </>
            )}
            Abra um para jogar ou monte o seu para uma turma, oficina ou amigo.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Link
            href="/mazes/create"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-blockly-loops-on-ink px-5 text-sm font-semibold text-white transition-[filter] hover:brightness-110"
          >
            <Icon name="plus" />
            Criar jogo
          </Link>
          <Link
            href="/about"
            className="inline-flex h-12 items-center justify-center rounded-lg border border-white/30 px-5 text-sm font-semibold text-white transition-colors hover:border-white/50 hover:bg-white/10"
          >
            Como funciona
          </Link>
        </div>
      </div>
    </section>
  )
}
