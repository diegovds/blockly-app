'use client'

import { isAuthRejectionError } from '@/lib/fetch-client'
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
    let isHandlingUnauthorized = false

    function handleUnauthorized(error: unknown) {
      if (!isAuthRejectionError(error)) return
      if (isHandlingUnauthorized) return

      isHandlingUnauthorized = true
      void fetch('/api/auth/logout', { method: 'POST' }).finally(async () => {
        await client.cancelQueries()
        client.clear()
        router.replace('/login')
        router.refresh()
        isHandlingUnauthorized = false
      })
    }

    const client = new QueryClient({
      defaultOptions: {
        queries: {
          retry: (count, error) => {
            if (isAuthRejectionError(error)) return false
            return count < 3
          },
        },
        mutations: {
          retry: false,
        },
      },
      queryCache: new QueryCache({
        onError: handleUnauthorized,
      }),
      mutationCache: new MutationCache({
        onError: handleUnauthorized,
      }),
    })

    return client
  })

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}
