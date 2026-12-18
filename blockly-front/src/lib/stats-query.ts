import { getUsersStats } from '@/http/api'
import { queryOptions } from '@tanstack/react-query'

/**
 * Estatísticas do painel. No servidor o token vai no header (init); no
 * cliente o customFetch cuida da autenticação. A chave é a mesma nos dois.
 */
export function statsQueryOptions(init?: RequestInit) {
  return queryOptions({
    queryKey: ['stats'],
    queryFn: () => getUsersStats(init),
    staleTime: 30_000,
  })
}
