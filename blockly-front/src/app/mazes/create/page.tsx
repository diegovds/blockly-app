import { redirect } from 'next/navigation'
import { ServerUnavailable } from '@/app/_components/ServerUnavailable'
import { getSessionState } from '@/lib/auth'
import { loginHref } from '@/lib/login-redirect'
import { Metadata } from 'next'
import { pageMetadata } from '@/lib/page-metadata'
import CreateClient from './_components/CreateClient'

export const metadata: Metadata = pageMetadata({
  title: 'Criar jogo',
  description:
    'Envie uma imagem de fundo, desenhe o caminho e publique o labirinto.',
  path: '/mazes/create',
  index: false,
})

type Props = { searchParams: Promise<{ name?: string }> }

export default async function Create({ searchParams }: Props) {
  // Vindo da busca sem resultado, o termo buscado já vira o nome do jogo
  const { name } = await searchParams

  const state = await getSessionState()
  // Back fora do ar não é sessão encerrada: avisa em vez de mandar ao login
  if (state.status === 'unavailable') return <ServerUnavailable />
  if (state.status !== 'authenticated') {
    const query = name ? `?name=${encodeURIComponent(name)}` : ''
    redirect(loginHref(`/mazes/create${query}`))
  }

  return <CreateClient defaultName={name?.trim().slice(0, 24) ?? ''} />
}
