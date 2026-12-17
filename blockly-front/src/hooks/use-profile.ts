'use client'

import { profileQueryOptions } from '@/lib/profile-query'
import { useQuery } from '@tanstack/react-query'

export function useProfile(page = 1) {
  return useQuery(profileQueryOptions(page))
}
