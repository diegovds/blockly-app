import { ServerUnavailable } from '@/app/_components/ServerUnavailable'
import { getMaze } from '@/lib/get-maze'
import {
  mazeJsonLd,
  mazeMetadata,
  mazeUnavailableMetadata,
} from '@/lib/maze-metadata'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import MazeDetailClient from './_components/MazeDetailClient'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const result = await getMaze(id)
  if (result.status !== 'found') return mazeUnavailableMetadata(result.status)
  // Link compartilhado ('Copiar link' leva a esta página): nome e prévia
  return mazeMetadata(result.maze, {
    title: result.maze.name,
    path: `/mazes/${id}`,
  })
}

export default async function MazePage({ params }: Props) {
  const { id } = await params
  const result = await getMaze(id)
  if (result.status === 'missing') notFound()
  if (result.status === 'unavailable') {
    return <ServerUnavailable variant="public" />
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: mazeJsonLd(result.maze) }}
      />
      <MazeDetailClient maze={result.maze} />
    </>
  )
}
