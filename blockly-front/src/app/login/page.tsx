import { Metadata } from 'next'
import { pageMetadata } from '@/lib/page-metadata'
import { ServerUnavailable } from '@/app/_components/ServerUnavailable'
import { AuthSessionCleanup } from '@/components/AuthSessionCleanup'
import { redirect } from 'next/navigation'
import { getSessionState } from '@/lib/auth'
import { safeNextPath } from '@/lib/login-redirect'
import LoginForm from './_components/LoginForm'

export const metadata: Metadata = pageMetadata({
  title: 'Entrar',
  description:
    'Entre para criar labirintos e ver as estatísticas dos seus jogos.',
  path: '/login',
  index: false,
})

type Props = { searchParams: Promise<{ next?: string | string[] }> }

export default async function Login({ searchParams }: Props) {
  const { next } = await searchParams
  // Para onde voltar depois de entrar (ex.: a criação, com a sessão expirada)
  const nextPath =
    safeNextPath(typeof next === 'string' ? next : null) ?? '/dashboard'

  const state = await getSessionState()
  if (state.status === 'authenticated') redirect(nextPath)
  // Há sessão, mas o back está fora: o formulário não serviria para nada
  if (state.status === 'unavailable') {
    return <ServerUnavailable variant="signedIn" />
  }

  // Uma página protegida que achou o token inválido redireciona para cá numa
  // navegação do app, e o layout (com a navbar) não é renderizado de novo.
  // A limpeza apaga o cookie e dá refresh na árvore toda, navbar inclusive
  return (
    <>
      <AuthSessionCleanup hasRejectedAuthToken={state.status === 'rejected'} />
      <LoginForm nextPath={nextPath} />
    </>
  )
}
