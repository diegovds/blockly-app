import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { Metadata } from 'next'
import CreateClient from './_components/CreateClient'

export const metadata: Metadata = { title: 'My BLOCKLY Maze | Criar jogo' }

export default async function Create() {
  const session = await getSession()
  if (!session) redirect('/login')

  return <CreateClient token={session.token} />
}
