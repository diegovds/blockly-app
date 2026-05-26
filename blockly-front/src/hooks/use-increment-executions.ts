'use client'

import { postMazesIdExecutions } from '@/http/api'
import { useMutation } from '@tanstack/react-query'

export function useIncrementExecutions() {
  return useMutation<void, Error, { id: string }>({
    mutationFn: ({ id }) => {
      return postMazesIdExecutions(id, { keepalive: true }).then(
        () => undefined,
      )
    },
  })
}
