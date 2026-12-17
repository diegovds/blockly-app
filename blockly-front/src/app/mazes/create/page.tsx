import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { Metadata } from 'next'
import CreateClient from './_components/CreateClient'

export const metadata: Metadata = { title: 'My BLOCKLY Maze | Criar jogo' }

type Props = { searchParams: Promise<{ name?: string }> }

export default async function Create({ searchParams }: Props) {
  const session = await getSession()
  if (!session) redirect('/login')

  // Vindo da busca sem resultado, o termo buscado já vira o nome do jogo
  const { name } = await searchParams

  return <CreateClient defaultName={name?.trim().slice(0, 24) ?? ''} />
}
