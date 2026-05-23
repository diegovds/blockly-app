'use client'

import { clearAuthCookie } from '@/actions/clear-auth-cookie'
import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

type Props = {
  hasRejectedAuthToken: boolean
}

export function AuthSessionCleanup({ hasRejectedAuthToken }: Props) {
  const queryClient = useQueryClient()
  const router = useRouter()

  useEffect(() => {
    if (!hasRejectedAuthToken) return

    const cleanupRejectedSession = async () => {
      await queryClient.cancelQueries()
      queryClient.clear()
      await clearAuthCookie()
      router.refresh()
    }

    void cleanupRejectedSession()
  }, [hasRejectedAuthToken, queryClient, router])

  return null
}
