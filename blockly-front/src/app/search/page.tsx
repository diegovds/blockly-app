import { searchMazes } from '@/lib/api'
import MazeCard from '@/components/MazeCard'
import { SearchX } from 'lucide-react'
import { Metadata } from 'next'

export const metadata: Metadata = { title: 'My BLOCKLY Maze | Busca' }

type Props = { searchParams: Promise<{ q?: string }> }

export default async function Search({ searchParams }: Props) {
  const { q: rawQ } = await searchParams
  const q = rawQ?.trim() ?? ''
  const mazes = q ? await searchMazes(q).catch(() => []) : []

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">
        {q ? `Resultados para "${q}"` : 'Digite algo para buscar'}
      </h2>
      {q && mazes.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-20 text-muted-foreground">
          <SearchX className="w-12 h-12" />
          <p>Nenhum jogo encontrado</p>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {mazes.map((maze) => (
          <MazeCard key={maze.id} maze={maze} />
        ))}
      </div>
    </div>
  )
}
