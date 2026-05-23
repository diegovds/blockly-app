'use client'

import { clearAuthCookie } from '@/actions/clear-auth-cookie'
import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useCallback, useTransition } from 'react'

export function useLogout() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [isPending, startTransition] = useTransition()

  const logout = useCallback(() => {
    startTransition(async () => {
      await clearAuthCookie()
      await queryClient.cancelQueries()
      queryClient.clear()
      router.replace('/login')
      router.refresh()
    })
  }, [queryClient, router, startTransition])

  return { logout, isPending }
}
