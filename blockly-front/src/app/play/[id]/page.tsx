import { getMazesId } from '@/http/api'
import { mazeMetadata } from '@/lib/maze-metadata'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import MazeGame from '@/components/MazeGame'

type Props = {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const maze = await getMazesId(id).catch(() => null)
  if (!maze) return { title: 'Jogar' }
  // Quem compartilha a tela de jogar também leva nome e prévia
  return mazeMetadata(maze, {
    title: `Jogar: ${maze.name} — My BLOCKLY Maze`,
    path: `/play/${id}`,
  })
}

export default async function PlayPage({ params }: Props) {
  const { id } = await params

  const maze = await getMazesId(id).catch(() => null)
  if (!maze) notFound()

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
