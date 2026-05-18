'use client'

import { getMazesSearch, type GetMazesSearch200 } from '@/http/api'
import { useQuery } from '@tanstack/react-query'

export function useSearchMazes(q: string, page = 1, limit = 12) {
  return useQuery<GetMazesSearch200>({
    queryKey: ['mazes', 'search', q, page, limit],
    queryFn: () => getMazesSearch({ q, page, limit }),
    enabled: q.trim().length > 0,
    staleTime: 30_000,
  })
}
