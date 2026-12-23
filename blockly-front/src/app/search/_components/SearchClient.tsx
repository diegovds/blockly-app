'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import MazeCard from '@/components/MazeCard'
import { PaginationControls } from '@/components/PaginationControls'
import { MAZE_GRID } from '@/components/MazeGridSkeleton'
import { LoadError } from '@/components/LoadError'
import { Icon } from '@/components/ui/icon'
import { useRememberList } from '@/hooks/use-last-list'
import { useClampPage, usePageParam } from '@/hooks/use-page-param'
import { useSearchMazes } from '@/hooks/use-search-mazes'
import { getErrorMessage } from '@/lib/fetch-client'
import type {
  GetMazesSearch200CodeMeta,
  GetMazesSearch200NameMeta,
} from '@/http/api'
import SearchField from './SearchField'
import { SearchHeading } from './SearchHeading'
import { SearchResultsSkeleton } from './SearchResultsSkeleton'

type Props = { q: string }
type SearchMeta = GetMazesSearch200CodeMeta | GetMazesSearch200NameMeta

export default function SearchClient({ q }: Props) {
  // Na URL, como na home e no painel. Um termo novo abre /search?q=…, sem
  // as páginas, e as duas seções voltam para a 1
  const [codePage, setCodePage] = usePageParam('codePage')
  const [namePage, setNamePage] = usePageParam('namePage')
  const { data, isLoading, isError, error, refetch, isFetching } =
    useSearchMazes(q, { codePage, namePage })
  const codeResults = data?.code.data ?? []
  const nameResults = data?.name.data ?? []
  const codeMeta = data?.code.meta
  const nameMeta = data?.name.meta
  useClampPage('codePage', codePage, codeMeta?.totalPages)
  useClampPage('namePage', namePage, nameMeta?.totalPages)
  useRememberList('Busca')
  const total =
    (codeMeta?.totalCategories ?? 0) + (nameMeta?.totalCategories ?? 0)

  return (
    <>
      {/* key: um novo termo (pela navbar, por exemplo) refaz o campo */}
      <SearchField key={q} q={q} />

      <SearchHeading
        q={q}
        status={
          !q
            ? undefined
            : isLoading
              ? 'Buscando…'
              : isError && !data
                ? 'A busca falhou.'
                : total === 0
                  ? 'Nenhum jogo encontrado.'
                  : `${total} ${total === 1 ? 'jogo encontrado' : 'jogos encontrados'}`
        }
      />

      {isLoading && <SearchResultsSkeleton />}

      {!isLoading && q && isError && !data && (
        <LoadError
          title="Não foi possível buscar os jogos."
          description={getErrorMessage(error)}
          onRetry={() => void refetch()}
          retrying={isFetching}
        />
      )}

      {!isLoading && q && data && total === 0 && (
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
        <span className="font-mono text-xs text-ink-3 tabular-nums">
          {count}
        </span>
      </div>
      <div className={MAZE_GRID}>{children}</div>
      <PaginationControls
        meta={meta}
        isLoading={isLoading}
        onPageChange={onPageChange}
      />
    </section>
  )
}
