'use client'

import { useState } from 'react'
import { User, Maze } from '@/types'
import MazeCard from '@/components/MazeCard'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { User as UserIcon, Gamepad2 } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'

type Props = { user: User; token: string }

export default function DashboardClient({ user, token }: Props) {
  const [mazes, setMazes] = useState<Maze[]>(user.mazes)
  const [toDelete, setToDelete] = useState<Maze | null>(null)
  const [deleting, setDeleting] = useState(false)

  const confirmDelete = async () => {
    if (!toDelete) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/mazes/${toDelete.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      setMazes((prev) => prev.filter((m) => m.id !== toDelete.id))
      toast.success('Jogo excluído com sucesso')
    } catch {
      toast.error('Erro ao excluir o jogo')
    } finally {
      setDeleting(false)
      setToDelete(null)
    }
  }

  return (
    <>
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-primary text-primary-foreground rounded-full p-2">
          <UserIcon className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold">{user.name}</h1>
          <p className="text-sm text-muted-foreground">{mazes.length} {mazes.length === 1 ? 'jogo' : 'jogos'} criados</p>
        </div>
        <Button asChild className="ml-auto">
          <Link href="/mazes/create">Criar novo jogo</Link>
        </Button>
      </div>

      {mazes.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-20 text-muted-foreground">
          <Gamepad2 className="w-12 h-12" />
          <p>Você ainda não criou nenhum jogo.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {mazes.map((maze) => (
            <MazeCard key={maze.id} maze={maze} onDelete={() => setToDelete(maze)} />
          ))}
        </div>
      )}

      <Dialog open={!!toDelete} onOpenChange={(open) => !open && setToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir jogo</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir <strong>{toDelete?.name}</strong>? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3 mt-2">
            <Button variant="outline" onClick={() => setToDelete(null)}>Cancelar</Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={deleting}>
              {deleting ? 'Excluindo...' : 'Excluir'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
