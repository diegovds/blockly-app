'use client'

import { clearAuthCookie } from '@/actions/clear-auth-cookie'
import {
  ERROR_MESSAGES,
  isAuthenticatedSessionRejectionError,
} from '@/lib/fetch-client'
import { loginHref } from '@/lib/login-redirect'
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { ReactNode, useState } from 'react'
import toast from 'react-hot-toast'

export function QueryClientContext({ children }: { children: ReactNode }) {
  const router = useRouter()

  const [queryClient] = useState(() => {
    let isHandlingRejectedSession = false

    const handleRejectedSession = async () => {
      if (isHandlingRejectedSession) return

      isHandlingRejectedSession = true
      // Sem o aviso, cair no login no meio de uma ação parece um bug
      toast.error(ERROR_MESSAGES.session, { id: 'session-expired' })
      // Depois de entrar, a pessoa volta para onde estava
      const from = window.location.pathname + window.location.search
      await queryClient.cancelQueries()
      queryClient.clear()
      await clearAuthCookie()
      router.replace(loginHref(from))
      router.refresh()
      isHandlingRejectedSession = false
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
