'use client'

import { deleteMazesId } from '@/http/api'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export function useDeleteMaze() {
  const queryClient = useQueryClient()

  return useMutation<void, Error, string>({
    mutationFn: (id: string) => deleteMazesId(id).then(() => undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mazes'] })
      queryClient.invalidateQueries({ queryKey: ['profile'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
    },
  })
}
