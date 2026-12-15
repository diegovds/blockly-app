'use client'

import MazeBuilder from '@/components/MazeBuilder'
import { useCreateMaze } from '@/hooks/use-create-maze'
import { HttpError } from '@/lib/fetch-client'
import { Monitor } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

export default function CreateClient() {
  const router = useRouter()
  const createMaze = useCreateMaze()
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1115)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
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

    const toastId = toast.loading('Salvando jogo...')
    createMaze.mutate(formData, {
      onSuccess: (maze) => {
        toast.dismiss(toastId)
        toast.success('Jogo salvo com sucesso!')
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

  if (isMobile) {
    return (
      <main className="grid min-h-[calc(100vh-72px)] place-items-center bg-background px-6">
        <div className="max-w-md rounded-xl border border-border bg-surface p-8 text-center shadow-[0_1px_0_0_hsl(var(--border))]">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-xl bg-ink text-white">
            <Monitor className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-ink">
            Use uma tela maior
          </h1>
          <p className="mt-3 text-sm leading-6 text-ink-3">
            A criação de jogos precisa do canvas completo para desenhar caminhos
            e níveis com precisão.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex h-10 items-center justify-center rounded-lg border border-ink-2 px-4 text-sm font-semibold text-ink-2 hover:bg-surface-2"
          >
            Ver jogos
          </Link>
        </div>
      </main>
    )
  }

  return (
    <MazeBuilder
      insertMaze={insertMaze}
      saving={createMaze.isPending}
      error={createMaze.isError}
    />
  )
}
