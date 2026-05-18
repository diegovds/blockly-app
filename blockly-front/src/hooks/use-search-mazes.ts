'use client'

import { getMazesSearch, GetMazesSearch200Item } from '@/http/api'
import { useQuery } from '@tanstack/react-query'

export function useSearchMazes(q: string) {
  return useQuery<GetMazesSearch200Item[]>({
    queryKey: ['mazes', 'search', q],
    queryFn: () => getMazesSearch({ q }),
    enabled: q.trim().length > 0,
    staleTime: 30_000,
  })
}
