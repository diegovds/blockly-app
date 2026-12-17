'use client'

import {
  searchMazesQueryOptions,
  type SearchMazesPagination,
} from '@/lib/search-query'
import { useQuery } from '@tanstack/react-query'

export function useSearchMazes(
  q: string,
  pagination: SearchMazesPagination = {},
) {
  return useQuery(searchMazesQueryOptions(q, pagination))
}
