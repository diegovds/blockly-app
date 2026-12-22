import { getMazesId } from '@/http/api'
import { mazeMetadata } from '@/lib/maze-metadata'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import MazeDetailClient from './_components/MazeDetailClient'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const maze = await getMazesId(id, { cache: 'no-store' }).catch(() => null)
  if (!maze) return { title: 'Jogo não encontrado' }
  // Link compartilhado ('Copiar link' leva a esta página): nome e prévia
  return mazeMetadata(maze, {
    title: `My BLOCKLY Maze | ${maze.name}`,
    path: `/mazes/${id}`,
  })
}

export default async function MazePage({ params }: Props) {
  const { id } = await params
  const maze = await getMazesId(id, { cache: 'no-store' }).catch(() => null)
  if (!maze) notFound()

  return <MazeDetailClient maze={maze} />
}
