'use client'

import { mazesQueryOptions } from '@/lib/mazes-query'
import { useQuery } from '@tanstack/react-query'

export function useMazes(page = 1, limit = 12) {
  return useQuery(mazesQueryOptions(page, limit))
}
