'use client'

import { useSearchParams } from 'next/navigation'
import { SearchHeading } from './SearchHeading'
import SearchField from './SearchField'

/**
 * Cabeçalho da busca enquanto a página carrega. O loading.tsx não recebe o
 * termo, então ele vem da URL; o resto é igual ao do SearchClient.
 */
export function SearchLoadingHeader() {
  const q = useSearchParams().get('q')?.trim() ?? ''

  return (
    <>
      <SearchField key={q} q={q} />
      <SearchHeading q={q} status={q ? 'Buscando…' : undefined} />
    </>
  )
}
