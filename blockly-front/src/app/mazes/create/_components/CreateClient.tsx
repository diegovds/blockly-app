'use client'

import MazeBuilder from '@/components/MazeBuilder'
import { useCreateMaze } from '@/hooks/use-create-maze'
import { HttpError } from '@/lib/fetch-client'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function CreateClient({ defaultName }: { defaultName: string }) {
  const router = useRouter()
  const createMaze = useCreateMaze()
  const insertMaze = (
    name: string,
    imageFile: File,
    previewFile: File,
    levels: unknown[],
  ) => {
    const formData = new FormData()
    formData.append('name', name)
    formData.append('image', imageFile)
    formData.append('preview', previewFile)
    formData.append('levels', JSON.stringify(levels))

    const toastId = toast.loading('Salvando jogo...')
    createMaze.mutate(formData, {
      onSuccess: (maze) => {
        toast.dismiss(toastId)
        toast.success('Jogo salvo.')
        router.push(`/mazes/${maze.id}`)
      },
      onError: (error) => {
        toast.dismiss(toastId)
        // 400 traz uma mensagem de validação escrita para o usuário;
        // outros erros (rede, 500) ficam na mensagem genérica
        toast.error(
          error instanceof HttpError && error.status === 400
            ? error.message
            : 'Erro ao salvar o jogo',
        )
      },
    })
  }

  return (
    <MazeBuilder
      defaultName={defaultName}
      insertMaze={insertMaze}
      saving={createMaze.isPending}
      error={createMaze.isError}
    />
  )
}
