'use client'

import { statsQueryOptions } from '@/lib/stats-query'
import { useQuery } from '@tanstack/react-query'

export function useStats() {
  return useQuery(statsQueryOptions())
}
