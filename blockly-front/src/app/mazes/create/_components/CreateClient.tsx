'use client'

import MazeBuilder from '@/components/MazeBuilder'
import { useCreateMaze } from '@/hooks/use-create-maze'
import {
  getErrorMessage,
  isAuthenticatedSessionRejectionError,
} from '@/lib/fetch-client'
import {
  clearMazeDraft,
  saveMazeDraft,
  takeMazeDraft,
  type MazeDraft,
} from '@/lib/maze-draft'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

export default function CreateClient({ defaultName }: { defaultName: string }) {
  const router = useRouter()
  const createMaze = useCreateMaze()
  const [draft, setDraft] = useState<MazeDraft | null>(null)

  // sessionStorage só existe no navegador: o rascunho entra depois da
  // hidratação, e a key remonta o editor já com ele
  useEffect(() => {
    const saved = takeMazeDraft()
    if (!saved) return
    setDraft(saved)
    toast.success('Rascunho recuperado. Confira e salve de novo.')
  }, [])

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

    // Guardado antes de enviar: se a sessão expirar no meio, o labirinto
    // volta depois do login em vez de se perder
    const draftSaved = saveMazeDraft(name, levels, imageFile)

    const toastId = toast.loading('Salvando jogo…')
    createMaze.mutate(formData, {
      onSuccess: (maze) => {
        void draftSaved.then(clearMazeDraft)
        toast.dismiss(toastId)
        toast.success('Jogo salvo.')
        router.push(`/mazes/${maze.id}`)
      },
      onError: (error) => {
        toast.dismiss(toastId)
        // Sessão expirada: o QueryClient já avisa e leva ao login
        if (isAuthenticatedSessionRejectionError(error)) return
        // 400 traz a validação escrita para o usuário; rede e 5xx chegam
        // traduzidos pelo customFetch
        toast.error(getErrorMessage(error, 'Não foi possível salvar o jogo.'))
      },
    })
  }

  return (
    <MazeBuilder
      key={draft ? 'draft' : 'blank'}
      defaultName={defaultName}
      initialDraft={draft ?? undefined}
      insertMaze={insertMaze}
      saving={createMaze.isPending}
      error={createMaze.isError}
    />
  )
}
