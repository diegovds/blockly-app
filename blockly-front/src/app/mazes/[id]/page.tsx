import { getMazesId } from '@/http/api'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import MazeDetailClient from './_components/MazeDetailClient'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const maze = await getMazesId(id, { cache: 'no-store' }).catch(() => null)
  if (!maze) return { title: 'Jogo não encontrado' }
  return {
    title: `My BLOCKLY Maze | ${maze.name}`,
    description: `Jogo criado por ${maze.user?.name}. Resolva o labirinto com blocos.`,
  }
}

export default async function MazePage({ params }: Props) {
  const { id } = await params
  const maze = await getMazesId(id, { cache: 'no-store' }).catch(() => null)
  if (!maze) notFound()

  return <MazeDetailClient maze={maze} />
}
