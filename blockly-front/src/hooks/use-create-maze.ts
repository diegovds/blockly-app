'use client'

import { postMazes, PostMazes201 } from '@/http/api'
import { useMutation } from '@tanstack/react-query'

export function useCreateMaze() {
  return useMutation<PostMazes201, Error, FormData>({
    mutationFn: (formData: FormData) =>
      postMazes({ method: 'POST', body: formData }),
  })
}
