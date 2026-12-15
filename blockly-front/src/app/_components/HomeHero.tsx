import Link from 'next/link'
import { Icon } from '@/components/ui/icon'

export function HomeHero({ totalMazes }: { totalMazes?: number }) {
  return (
    <section className="relative overflow-hidden bg-blockly-motion px-6 py-8 text-white lg:px-9">
      <div className="absolute inset-0 opacity-10 [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:28px_28px]" />
      <div className="relative flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-[620px]">
          <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight text-white">
            Desenhe um labirinto. Quem jogar resolve com blocos.
          </h1>
          <p className="mt-3 max-w-[500px] text-sm leading-6 text-white/80">
            {totalMazes !== undefined && (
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
            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-blockly-loops px-5 text-sm font-semibold text-white shadow-[0_2px_0_0_rgb(14_22_38_/_0.18),inset_0_-2px_0_rgb(0_0_0_/_0.15)] transition-[filter] hover:brightness-110"
          >
            <Icon name="plus" className="h-4 w-4" />
            Criar meu jogo
          </Link>
          <Link
            href="/about"
            className="inline-flex h-12 items-center justify-center rounded-lg border border-white/50 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
          >
            Como funciona
          </Link>
        </div>
      </div>
    </section>
  )
}
