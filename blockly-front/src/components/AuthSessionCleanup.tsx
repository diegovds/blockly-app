'use client'

import { clearAuthCookie } from '@/actions/clear-auth-cookie'
import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import toast from 'react-hot-toast'
import { ERROR_MESSAGES } from '@/lib/fetch-client'

type Props = {
  hasRejectedAuthToken: boolean
}

export function AuthSessionCleanup({ hasRejectedAuthToken }: Props) {
  const queryClient = useQueryClient()
  const router = useRouter()

  useEffect(() => {
    if (!hasRejectedAuthToken) return

    const cleanupRejectedSession = async () => {
      toast.error(ERROR_MESSAGES.session, { id: 'session-expired' })
      await queryClient.cancelQueries()
      queryClient.clear()
      await clearAuthCookie()
      router.refresh()
    }

    void cleanupRejectedSession()
  }, [hasRejectedAuthToken, queryClient, router])

  return null
}
