import Link from 'next/link'
import { Metadata } from 'next'
import type { ReactNode } from 'react'
import { searchMazes } from '@/lib/api'
import MazeCard from '@/components/MazeCard'
import { Icon } from '@/components/ui/icon'

export const metadata: Metadata = { title: 'My BLOCKLY Maze | Busca' }

type Props = { searchParams: Promise<{ q?: string }> }

export default async function Search({ searchParams }: Props) {
  const { q: rawQ } = await searchParams
  const q = rawQ?.trim() ?? ''
  const mazes = q ? await searchMazes(q).catch(() => []) : []
  const normalizedQuery = q.toLowerCase()

  const codeResults = mazes.filter((maze) => maze.code.toLowerCase().includes(normalizedQuery))
  const nameResults = mazes.filter(
    (maze) => maze.name.toLowerCase().includes(normalizedQuery) && !codeResults.some((item) => item.id === maze.id),
  )
  const total = codeResults.length + nameResults.length

  return (
    <main className="min-h-[calc(100vh-72px)] bg-background px-6 py-7 lg:px-9">
      <header className="mb-6">
        <div className="mb-1 font-mono text-xs uppercase tracking-[0.12em] text-ink-3">// RESULTADOS</div>
        <h1 className="font-display text-[28px] font-semibold leading-tight text-ink">
          {q ? (
            <>
              {total} {total === 1 ? 'jogo' : 'jogos'} para{' '}
              <span className="text-blockly-motion">&quot;{q}&quot;</span>
            </>
          ) : (
            'Digite algo para buscar'
          )}
        </h1>
        <p className="mt-1 text-[13px] text-ink-3">busca por nome ou codigo do jogo</p>
      </header>

      {!q && (
        <EmptySearch
          title="Comece pela barra de busca"
          description="Pesquise pelo nome do jogo ou pelo codigo curto exibido nos cards."
        />
      )}

      {q && total === 0 && (
        <EmptySearch
          title="Nenhum jogo encontrado"
          description="Confira o texto digitado ou tente buscar por outro nome ou codigo."
          query={q}
        />
      )}

      {codeResults.length > 0 && (
        <ResultSection title="Encontrados pelo codigo" count={codeResults.length}>
          {codeResults.map((maze, index) => (
            <MazeCard key={maze.id} maze={maze} index={index} />
          ))}
        </ResultSection>
      )}

      {nameResults.length > 0 && (
        <ResultSection title="Encontrados pelo nome" count={nameResults.length}>
          {nameResults.map((maze, index) => (
            <MazeCard key={maze.id} maze={maze} index={index + codeResults.length} />
          ))}
        </ResultSection>
      )}
    </main>
  )
}

function ResultSection({
  title,
  count,
  children,
}: {
  title: string
  count: number
  children: ReactNode
}) {
  return (
    <section className="mb-8">
      <div className="mb-3 flex items-center gap-3">
        <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-ink-3">{title}</h2>
        <span className="rounded bg-surface px-2 py-0.5 font-mono text-[11px] text-ink-3">{count}</span>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-6">{children}</div>
    </section>
  )
}

function EmptySearch({
  title,
  description,
  query,
}: {
  title: string
  description: string
  query?: string
}) {
  return (
    <div className="mt-8 flex items-center justify-between gap-4 rounded-xl border border-dashed border-border bg-surface p-6">
      <div>
        <h2 className="font-display text-[15px] font-semibold text-ink">{title}</h2>
        <p className="mt-1 text-[13px] text-ink-3">{description}</p>
      </div>
      {query && (
        <Link
          href={`/mazes/create?name=${encodeURIComponent(query)}`}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-blockly-loops px-4 text-sm font-semibold text-white shadow-[0_2px_0_0_rgb(14_22_38_/_0.18),inset_0_-2px_0_rgb(0_0_0_/_0.15)]"
        >
          <Icon name="plus" className="h-4 w-4" />
          Criar jogo
        </Link>
      )}
    </div>
  )
}
