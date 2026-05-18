'use client'

import { clearAuthCookie } from '@/actions/clear-auth-cookie'
import { useRouter } from 'next/navigation'
import { useCallback, useTransition } from 'react'

export function useLogout() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const logout = useCallback(() => {
    startTransition(async () => {
      await clearAuthCookie()
      router.replace('/login')
      router.refresh()
    })
  }, [router, startTransition])

  return { logout, isPending }
}
