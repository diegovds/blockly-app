'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import MazeCard from '@/components/MazeCard'
import { PaginationControls } from '@/components/PaginationControls'
import { Icon } from '@/components/ui/icon'
import { useSearchMazes } from '@/hooks/use-search-mazes'
import { SEARCH_PAGE_LIMIT } from '@/lib/search-query'
import type {
  GetMazesSearch200CodeMeta,
  GetMazesSearch200NameMeta,
} from '@/http/api'
import SearchField from './SearchField'

type Props = { q: string }
type SearchMeta = GetMazesSearch200CodeMeta | GetMazesSearch200NameMeta

// No celular os resultados viram lista, como no painel
const GRID =
  'grid gap-3 sm:grid-cols-[repeat(auto-fill,minmax(240px,1fr))] sm:gap-5'

export default function SearchClient({ q }: Props) {
  const [codePage, setCodePage] = useState(1)
  const [namePage, setNamePage] = useState(1)
  const { data, isLoading } = useSearchMazes(q, { codePage, namePage })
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
      {/* key: um novo termo (pela navbar, por exemplo) refaz o campo */}
      <SearchField key={q} q={q} />

      <header className="mb-8">
        <p className="mb-1 font-mono text-xs text-ink-3">// busca</p>
        <h1 className="break-words font-display text-[28px] font-semibold leading-tight text-ink">
          {q ? `"${q}"` : 'Buscar jogos'}
        </h1>
        <p className="mt-1 text-sm tabular-nums text-ink-3">
          {!q
            ? 'Digite o nome do jogo ou o código de 6 caracteres que aparece em cada um.'
            : isLoading
              ? 'Buscando…'
              : total === 0
                ? 'Nenhum jogo encontrado.'
                : `${total} ${total === 1 ? 'jogo encontrado' : 'jogos encontrados'}`}
        </p>
      </header>

      {isLoading && (
        <div className={GRID}>
          {Array.from({ length: SEARCH_PAGE_LIMIT }).map((_, i) => (
            <div
              key={i}
              className="maze-card flex animate-pulse flex-row sm:flex-col"
            >
              <div className="aspect-[4/3] w-28 shrink-0 bg-surface-2 sm:w-auto" />
              <div className="flex flex-1 flex-col gap-2 p-3.5">
                <div className="h-4 w-3/4 rounded bg-surface-2" />
                <div className="h-3 w-1/2 rounded bg-surface-2" />
                <div className="h-3 w-1/3 rounded bg-surface-2" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && q && total === 0 && (
        <div className="flex flex-col gap-4 rounded-xl border border-dashed border-border bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-6 text-ink-3">
            Confira se o nome está escrito certo. Se for um código, ele tem 6
            caracteres, como <span className="font-mono">fa8638</span>.
          </p>
          <Link
            href={`/mazes/create?name=${encodeURIComponent(q)}`}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-blockly-loops px-4 text-sm font-medium text-white transition-[filter] hover:brightness-110"
          >
            <Icon name="plus" />
            Criar jogo com esse nome
          </Link>
        </div>
      )}

      {!isLoading && codeResults.length > 0 && (
        <ResultSection
          title="Pelo código"
          count={codeMeta?.totalCategories ?? codeResults.length}
          meta={codeMeta}
          isLoading={isLoading}
          onPageChange={setCodePage}
        >
          {codeResults.map((maze, index) => (
            <MazeCard
              key={maze.id}
              maze={maze}
              index={index}
              highlight={q}
              compactOnMobile
            />
          ))}
        </ResultSection>
      )}

      {!isLoading && nameResults.length > 0 && (
        <ResultSection
          title="Pelo nome"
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
              highlight={q}
              compactOnMobile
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
    <section className="mb-10">
      <div className="mb-3 flex items-baseline gap-2">
        <h2 className="text-sm font-medium text-ink-2">{title}</h2>
        <span className="font-mono text-xs tabular-nums text-ink-3">
          {count}
        </span>
      </div>
      <div className={GRID}>{children}</div>
      <PaginationControls
        meta={meta}
        isLoading={isLoading}
        onPageChange={onPageChange}
      />
    </section>
  )
}
