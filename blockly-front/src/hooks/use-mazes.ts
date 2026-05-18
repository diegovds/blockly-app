'use client'

import { getMazes, type GetMazes200 } from '@/http/api'
import { useQuery } from '@tanstack/react-query'

export function useMazes(page = 1, limit = 12) {
  return useQuery<GetMazes200>({
    queryKey: ['mazes', page, limit],
    queryFn: () => getMazes({ page, limit }),
    staleTime: 30_000,
  })
}
