'use client'

import { getUsers, type GetUsers200 } from '@/http/api'
import { useQuery } from '@tanstack/react-query'

export function useProfile(page = 1, limit = 12, initialData?: GetUsers200) {
  const canUseInitialData =
    page === 1 &&
    initialData?.meta.page === page &&
    initialData?.meta.limit === limit

  return useQuery<GetUsers200>({
    queryKey: ['profile', page, limit],
    queryFn: () => getUsers({ page, limit }),
    initialData: canUseInitialData ? initialData : undefined,
    staleTime: 30_000,
  })
}
