import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { loginHref } from '@/lib/login-redirect'
import { Metadata } from 'next'
import CreateClient from './_components/CreateClient'

export const metadata: Metadata = { title: 'Criar jogo' }

type Props = { searchParams: Promise<{ name?: string }> }

export default async function Create({ searchParams }: Props) {
  // Vindo da busca sem resultado, o termo buscado já vira o nome do jogo
  const { name } = await searchParams

  const session = await getSession()
  if (!session) {
    const query = name ? `?name=${encodeURIComponent(name)}` : ''
    redirect(loginHref(`/mazes/create${query}`))
  }

  return <CreateClient defaultName={name?.trim().slice(0, 24) ?? ''} />
}
