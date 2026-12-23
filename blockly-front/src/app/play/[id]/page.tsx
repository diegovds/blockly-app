import { ServerUnavailable } from '@/app/_components/ServerUnavailable'
import MazeGame from '@/components/MazeGame'
import { getMaze } from '@/lib/get-maze'
import { mazeMetadata, mazeUnavailableMetadata } from '@/lib/maze-metadata'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'

type Props = {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const result = await getMaze(id)
  if (result.status !== 'found') return mazeUnavailableMetadata(result.status)
  // Quem compartilha a tela de jogar também leva nome e prévia
  return mazeMetadata(result.maze, {
    title: `Jogar: ${result.maze.name}`,
    path: `/play/${id}`,
  })
}

export default async function PlayPage({ params }: Props) {
  const { id } = await params
  const result = await getMaze(id)
  if (result.status === 'missing') notFound()
  if (result.status === 'unavailable') {
    return <ServerUnavailable variant="public" />
  }

  const { maze } = result
  const levels = Array.isArray(maze.levels)
    ? (maze.levels as number[][][])
    : (JSON.parse(JSON.stringify(maze.levels)) as number[][][])

  return (
    <MazeGame
      mazeId={maze.id}
      mazeName={maze.name}
      imageUrl={maze.imageUrl}
      levels={levels}
      startLevelIndex={0}
      backUrl={`/mazes/${id}`}
    />
  )
}
