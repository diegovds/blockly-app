'use client'

import { deleteMazesId } from '@/http/api'
import { useMutation } from '@tanstack/react-query'

export function useDeleteMaze() {
  return useMutation<void, Error, string>({
    mutationFn: (id: string) => deleteMazesId(id).then(() => undefined),
  })
}
