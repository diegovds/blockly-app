import { getMazes } from '@/http/api'
import { queryOptions } from '@tanstack/react-query'

/** Jogos por página na home; o servidor pré-carrega a página 1 com o mesmo valor. */
export const HOME_PAGE_LIMIT = 10

/** Mesma chave e função no servidor (prefetch) e no cliente (useMazes). */
export function mazesQueryOptions(page = 1, limit = 12, init?: RequestInit) {
  return queryOptions({
    queryKey: ['mazes', page, limit],
    queryFn: () => getMazes({ page, limit }, init),
    staleTime: 30_000,
  })
}
