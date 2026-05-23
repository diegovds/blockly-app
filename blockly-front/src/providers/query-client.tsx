'use client'

import { clearAuthCookie } from '@/actions/clear-auth-cookie'
import { isAuthenticatedSessionRejectionError } from '@/lib/fetch-client'
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { ReactNode, useState } from 'react'

export function QueryClientContext({ children }: { children: ReactNode }) {
  const router = useRouter()

  const [queryClient] = useState(() => {
    let isHandlingRejectedSession = false

    const handleRejectedSession = async () => {
      if (isHandlingRejectedSession) return

      isHandlingRejectedSession = true
      await queryClient.cancelQueries()
      queryClient.clear()
      await clearAuthCookie()
      router.replace('/login')
      router.refresh()
    }

    const queryClient = new QueryClient({
      queryCache: new QueryCache({
        onError: (error) => {
          if (isAuthenticatedSessionRejectionError(error)) {
            void handleRejectedSession()
          }
        },
      }),
      mutationCache: new MutationCache({
        onError: (error) => {
          if (isAuthenticatedSessionRejectionError(error)) {
            void handleRejectedSession()
          }
        },
      }),
    })

    return queryClient
  })

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}
