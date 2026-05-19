'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import MazeCard from '@/components/MazeCard'
import { PaginationControls } from '@/components/PaginationControls'
import { Icon } from '@/components/ui/icon'
import { useSearchMazes } from '@/hooks/use-search-mazes'
import type {
  GetMazesSearch200CodeMeta,
  GetMazesSearch200NameMeta,
} from '@/http/api'

type Props = { q: string }
type SearchMeta = GetMazesSearch200CodeMeta | GetMazesSearch200NameMeta
const PAGE_LIMIT = 10

export default function SearchClient({ q }: Props) {
  const [codePage, setCodePage] = useState(1)
  const [namePage, setNamePage] = useState(1)
  const { data, isLoading } = useSearchMazes(q, {
    codePage,
    namePage,
    codeLimit: PAGE_LIMIT,
    nameLimit: PAGE_LIMIT,
  })
  const codeResults = data?.code.data ?? []
  const nameResults = data?.name.data ?? []
  const codeMeta = data?.code.meta
  const nameMeta = data?.name.meta
  const total =
    (codeMeta?.totalCategories ?? 0) + (nameMeta?.totalCategories ?? 0)

  useEffect(() => {
    setCodePage(1)
    setNamePage(1)
  }, [q])

  return (
    <>
      <header className="mb-6">
        <div className="mb-1 font-mono text-xs uppercase tracking-[0.12em] text-ink-3">
          // RESULTADOS
        </div>
        <h1 className="font-display text-[28px] font-semibold leading-tight text-ink">
          {q ? (
            isLoading ? (
              <span className="text-ink-3">Buscando...</span>
            ) : (
              <>
                {total} {total === 1 ? 'jogo' : 'jogos'} para{' '}
                <span className="text-blockly-motion">&quot;{q}&quot;</span>
              </>
            )
          ) : (
            'Digite algo para buscar'
          )}
        </h1>
        <p className="mt-1 text-[13px] text-ink-3">
          busca por nome ou código do jogo
        </p>
      </header>

      {isLoading && (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-5">
          {Array.from({ length: PAGE_LIMIT }).map((_, i) => (
            <div key={i} className="maze-card flex animate-pulse flex-col">
              <div className="bg-surface-2" style={{ aspectRatio: '4/3' }} />
              <div className="flex flex-col gap-2 p-3.5">
                <div className="h-4 w-3/4 rounded bg-surface-2" />
                <div className="h-3 w-1/2 rounded bg-surface-2" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && !q && (
        <EmptySearch
          title="Comece pela barra de busca"
          description="Pesquise pelo nome do jogo ou pelo código curto exibido nos cards."
        />
      )}

      {!isLoading && q && total === 0 && (
        <EmptySearch
          title="Nenhum jogo encontrado"
          description="Confira o texto digitado ou tente buscar por outro nome ou código."
          query={q}
        />
      )}

      {!isLoading && codeResults.length > 0 && (
        <ResultSection
          title="Encontrados pelo código"
          count={codeMeta?.totalCategories ?? codeResults.length}
          meta={codeMeta}
          isLoading={isLoading}
          onPageChange={setCodePage}
        >
          {codeResults.map((maze, index) => (
            <MazeCard key={maze.id} maze={maze} index={index} />
          ))}
        </ResultSection>
      )}

      {!isLoading && nameResults.length > 0 && (
        <ResultSection
          title="Encontrados pelo nome"
          count={nameMeta?.totalCategories ?? nameResults.length}
          meta={nameMeta}
          isLoading={isLoading}
          onPageChange={setNamePage}
        >
          {nameResults.map((maze, index) => (
            <MazeCard
              key={maze.id}
              maze={maze}
              index={index + codeResults.length}
            />
          ))}
        </ResultSection>
      )}
    </>
  )
}

function ResultSection({
  title,
  count,
  meta,
  isLoading,
  onPageChange,
  children,
}: {
  title: string
  count: number
  meta?: SearchMeta
  isLoading: boolean
  onPageChange: (page: number) => void
  children: ReactNode
}) {
  return (
    <section className="mb-8">
      <div className="mb-3 flex items-center gap-3">
        <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-ink-3">
          {title}
        </h2>
        <span className="rounded bg-surface px-2 py-0.5 font-mono text-[11px] text-ink-3">
          {count}
        </span>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-5">
        {children}
      </div>
      <PaginationControls
        meta={meta}
        isLoading={isLoading}
        onPageChange={onPageChange}
      />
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
        <h2 className="font-display text-[15px] font-semibold text-ink">
          {title}
        </h2>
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
