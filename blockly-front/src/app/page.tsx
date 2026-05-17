import MazeCard from '@/components/MazeCard'
import { getMazes } from '@/lib/api'
import { HomeEmptyState } from './_components/HomeEmptyState'
import { HomeHero } from './_components/HomeHero'

export const metadata = {
  title: 'My Blockly Maze',
  description: 'Crie, resolva e compartilhe jogos de labirinto com programacao visual.',
}

export default async function Home() {
  const mazes = await getMazes().catch(() => [])

  return (
    <div className="min-h-[calc(100vh-72px)] bg-background">
      <HomeHero totalMazes={mazes.length} />
      

      <section id="jogos" className="px-6 pb-8 pt-3 lg:px-9">
        <div className="mb-3 font-mono text-xs uppercase tracking-[0.12em] text-ink-3">// CRIADOS RECENTEMENTE</div>

        {mazes.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-6">
            {mazes.map((maze, index) => (
              <MazeCard key={maze.id} maze={maze} index={index} />
            ))}
          </div>
        ) : (
          <HomeEmptyState />
        )}
      </section>
    </div>
  )
}
