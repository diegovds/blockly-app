'use client'

import { postMazesIdExecutions } from '@/http/api'
import { useMutation } from '@tanstack/react-query'

export function useIncrementExecutions() {
  return useMutation<void, Error, { id: string; playToken: string }>({
    mutationFn: ({ id, playToken }) => {
      return postMazesIdExecutions(id, { playToken }, { keepalive: true }).then(
        () => undefined,
      )
    },
  })
}
