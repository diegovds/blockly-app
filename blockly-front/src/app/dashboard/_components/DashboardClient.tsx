'use client'

import { useState } from 'react'
import { User, Maze } from '@/types'
import MazeCard from '@/components/MazeCard'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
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
      toast.success('Jogo excluído.')
    } catch {
      toast.error('Erro ao excluir o jogo.')
    } finally {
      setDeleting(false)
      setToDelete(null)
    }
  }

  return (
    <>
      {/* Header */}
      <div className="mb-8 animate-fade-up flex items-end justify-between gap-4">
        <div>
          <p className="tag-mono mb-1">// dashboard</p>
          <h1 className="font-display font-bold text-2xl">{user.name}</h1>
          <p className="text-sm text-muted-foreground mt-0.5 font-mono">
            {mazes.length} {mazes.length === 1 ? 'jogo criado' : 'jogos criados'}
          </p>
        </div>
        <Link
          href="/mazes/create"
          className="glow-btn inline-flex items-center gap-2 rounded border border-primary/50 bg-primary/10 px-5 py-2 text-sm font-semibold text-primary hover:bg-primary/20 transition-all"
        >
          ▣ Novo jogo
        </Link>
      </div>

      {mazes.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-24 text-center animate-fade-up-1">
          <p className="text-muted-foreground">Você ainda não criou nenhum jogo.</p>
          <p className="tag-mono text-[11px]">// comece agora</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {mazes.map((maze, i) => (
            <MazeCard key={maze.id} maze={maze} index={i} onDelete={() => setToDelete(maze)} />
          ))}
        </div>
      )}

      <Dialog open={!!toDelete} onOpenChange={(open) => !open && setToDelete(null)}>
        <DialogContent className="border-destructive/30 bg-card">
          <DialogHeader>
            <DialogTitle className="font-display">Excluir jogo</DialogTitle>
            <DialogDescription className="font-mono text-xs">
              Confirma exclusão de <span className="text-foreground font-medium">{toDelete?.name}</span>? Ação irreversível.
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
