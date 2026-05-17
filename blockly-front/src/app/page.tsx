import { getMazes } from '@/lib/api'
import MazeCard from '@/components/MazeCard'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Gamepad2 } from 'lucide-react'

export const metadata = {
  title: 'My BLOCKLY Maze | Home',
  description: 'Plataforma de criação e compartilhamento de jogos de labirinto com blocos visuais.',
}

export default async function Home() {
  const mazes = await getMazes().catch(() => [])

  return (
    <div>
      {mazes.length > 0 ? (
        <>
          <h2 className="text-2xl font-bold mb-6">Jogos criados recentemente:</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {mazes.map((maze) => (
              <MazeCard key={maze.id} maze={maze} />
            ))}
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center gap-4 min-h-[60vh] text-center">
          <Gamepad2 className="w-16 h-16 text-muted-foreground" />
          <p className="text-lg text-muted-foreground">Nenhum jogo encontrado ainda.</p>
          <Button asChild>
            <Link href="/mazes/create">Criar primeiro jogo</Link>
          </Button>
        </div>
      )}
    </div>
  )
}
