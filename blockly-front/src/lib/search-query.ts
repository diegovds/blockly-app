import { getMazesSearch } from '@/http/api'
import { queryOptions } from '@tanstack/react-query'

/** Resultados por página em cada seção da busca (código e nome). */
export const SEARCH_PAGE_LIMIT = 10

export type SearchMazesPagination = {
  codePage?: number
  namePage?: number
  codeLimit?: number
  nameLimit?: number
}

/** Mesma chave no servidor (prefetch) e no cliente (useSearchMazes). */
export function searchMazesQueryOptions(
  q: string,
  pagination: SearchMazesPagination = {},
  init?: RequestInit,
) {
  const codePage = pagination.codePage ?? 1
  const namePage = pagination.namePage ?? 1
  const codeLimit = pagination.codeLimit ?? SEARCH_PAGE_LIMIT
  const nameLimit = pagination.nameLimit ?? SEARCH_PAGE_LIMIT

  return queryOptions({
    queryKey: ['mazes', 'search', q, codePage, namePage, codeLimit, nameLimit],
    queryFn: () =>
      getMazesSearch({ q, codePage, namePage, codeLimit, nameLimit }, init),
    enabled: q.trim().length > 0,
    staleTime: 30_000,
  })
}
