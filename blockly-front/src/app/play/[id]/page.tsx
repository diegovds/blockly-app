import { getMazesId } from '@/http/api'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import MazeGame from '@/components/MazeGame'

type Props = {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const maze = await getMazesId(id).catch(() => null)
  return {
    title: maze ? `Jogar: ${maze.name} — My BLOCKLY Maze` : 'Jogar',
  }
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
