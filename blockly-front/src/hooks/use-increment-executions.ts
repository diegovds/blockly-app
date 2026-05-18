'use client'

import { patchMazesId } from '@/http/api'
import { useMutation } from '@tanstack/react-query'

export function useIncrementExecutions() {
  return useMutation<void, Error, { id: string; executions: number }>({
    mutationFn: ({ id, executions }) => {
      const body = new FormData()
      body.append('executions', String(executions))
      return patchMazesId(id, { body, keepalive: true }).then(() => undefined)
    },
  })
}
