import { Metadata } from 'next'
import { AuthSessionCleanup } from '@/components/AuthSessionCleanup'
import { redirect } from 'next/navigation'
import { getSessionState } from '@/lib/auth'
import { safeNextPath } from '@/lib/login-redirect'
import LoginForm from './_components/LoginForm'

export const metadata: Metadata = { title: 'Login' }

type Props = { searchParams: Promise<{ next?: string | string[] }> }

export default async function Login({ searchParams }: Props) {
  const { next } = await searchParams
  // Para onde voltar depois de entrar (ex.: a criação, com a sessão expirada)
  const nextPath =
    safeNextPath(typeof next === 'string' ? next : null) ?? '/dashboard'

  const { session, hasRejectedAuthToken } = await getSessionState()
  if (session) redirect(nextPath)

  // Uma página protegida que achou o token inválido redireciona para cá numa
  // navegação do app, e o layout (com a navbar) não é renderizado de novo.
  // A limpeza apaga o cookie e dá refresh na árvore toda, navbar inclusive
  return (
    <>
      <AuthSessionCleanup hasRejectedAuthToken={hasRejectedAuthToken} />
      <LoginForm nextPath={nextPath} />
    </>
  )
}
