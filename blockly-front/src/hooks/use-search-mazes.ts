'use client'

import { getMazesSearch, type GetMazesSearch200 } from '@/http/api'
import { useQuery } from '@tanstack/react-query'

type SearchMazesPagination = {
  codePage?: number
  namePage?: number
  codeLimit?: number
  nameLimit?: number
}

export function useSearchMazes(
  q: string,
  pagination: SearchMazesPagination = {},
) {
  const codePage = pagination.codePage ?? 1
  const namePage = pagination.namePage ?? 1
  const codeLimit = pagination.codeLimit ?? 12
  const nameLimit = pagination.nameLimit ?? 12

  return useQuery<GetMazesSearch200>({
    queryKey: ['mazes', 'search', q, codePage, namePage, codeLimit, nameLimit],
    queryFn: () =>
      getMazesSearch({ q, codePage, namePage, codeLimit, nameLimit }),
    enabled: q.trim().length > 0,
    staleTime: 30_000,
  })
}
