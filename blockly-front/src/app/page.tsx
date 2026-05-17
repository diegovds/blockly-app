import { getMazes } from '@/lib/api'
import MazeCard from '@/components/MazeCard'
import Link from 'next/link'

export const metadata = {
  title: 'My BLOCKLY Maze',
  description: 'Crie e compartilhe jogos de labirinto com programação visual.',
}

export default async function Home() {
  const mazes = await getMazes().catch(() => [])

  return (
    <div>
      {/* Header */}
      <div className="mb-10 animate-fade-up">
        <p className="tag-mono mb-2">// labirintos recentes</p>
        <h1 className="font-display font-bold text-3xl text-foreground">
          Jogos da comunidade
        </h1>
      </div>

      {mazes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {mazes.map((maze, i) => (
            <MazeCard key={maze.id} maze={maze} index={i} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-5 min-h-[50vh] text-center animate-fade-up">
          {/* Maze icon */}
          <div className="relative w-20 h-20 opacity-30">
            <svg viewBox="0 0 80 80" fill="none" className="w-full h-full">
              <rect x="4" y="4" width="20" height="20" rx="2" stroke="hsl(142 76% 42%)" strokeWidth="2" />
              <rect x="30" y="4" width="20" height="20" rx="2" stroke="hsl(142 76% 42%)" strokeWidth="2" />
              <rect x="56" y="4" width="20" height="20" rx="2" stroke="hsl(142 76% 42%)" strokeWidth="2" fill="hsl(142 76% 42% / 0.15)" />
              <rect x="4" y="30" width="20" height="20" rx="2" stroke="hsl(142 76% 42%)" strokeWidth="2" fill="hsl(142 76% 42% / 0.15)" />
              <rect x="30" y="30" width="20" height="20" rx="2" stroke="hsl(142 76% 42%)" strokeWidth="2" />
              <rect x="56" y="30" width="20" height="20" rx="2" stroke="hsl(142 76% 42%)" strokeWidth="2" />
              <rect x="4" y="56" width="20" height="20" rx="2" stroke="hsl(142 76% 42%)" strokeWidth="2" />
              <rect x="30" y="56" width="20" height="20" rx="2" stroke="hsl(142 76% 42%)" strokeWidth="2" fill="hsl(142 76% 42% / 0.15)" />
              <rect x="56" y="56" width="20" height="20" rx="2" stroke="hsl(142 76% 42%)" strokeWidth="2" />
            </svg>
          </div>
          <div>
            <p className="text-muted-foreground mb-1">Nenhum jogo encontrado ainda.</p>
            <p className="tag-mono text-[11px]">// seja o primeiro a criar</p>
          </div>
          <Link
            href="/mazes/create"
            className="glow-btn inline-flex items-center gap-2 rounded border border-primary/50 bg-primary/10 px-6 py-2.5 font-semibold text-primary hover:bg-primary/20 transition-all"
          >
            ▣ Criar primeiro jogo
          </Link>
        </div>
      )}
    </div>
  )
}
