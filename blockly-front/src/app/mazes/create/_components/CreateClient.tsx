'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import MazeBuilder from '@/components/MazeBuilder'
import { Monitor } from 'lucide-react'

type Props = { token: string }

export default function CreateClient({ token }: Props) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1115)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  const insertMaze = async (name: string, imageFile: File, levels: unknown[]) => {
    setSaving(true)
    setError(false)
    const toastId = toast.loading('Salvando jogo...')

    try {
      const formData = new FormData()
      formData.append('name', name)
      formData.append('image', imageFile)
      formData.append('levels', JSON.stringify(levels))

      const res = await fetch('/api/mazes', { method: 'POST', body: formData })
      if (!res.ok) throw new Error()

      const maze = await res.json()
      toast.dismiss(toastId)
      toast.success('Jogo salvo com sucesso!')
      router.push(`/mazes/${maze.id}`)
    } catch {
      toast.dismiss(toastId)
      toast.error('Erro ao salvar o jogo')
      setSaving(false)
      setError(true)
    }
  }

  if (isMobile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center px-4">
        <Monitor className="w-12 h-12 text-muted-foreground" />
        <p className="text-lg text-muted-foreground">
          A criação de jogos não está disponível para essa largura de tela.
          Use um computador.
        </p>
      </div>
    )
  }

  return <MazeBuilder insertMaze={insertMaze} saving={saving} error={error} />
}
