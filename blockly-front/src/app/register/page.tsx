import { Metadata } from 'next'
import { pageMetadata } from '@/lib/page-metadata'
import { ServerUnavailable } from '@/app/_components/ServerUnavailable'
import { AuthSessionCleanup } from '@/components/AuthSessionCleanup'
import { redirect } from 'next/navigation'
import { getSessionState } from '@/lib/auth'
import RegisterForm from './_components/RegisterForm'

export const metadata: Metadata = pageMetadata({
  title: 'Criar conta',
  description:
    'Crie uma conta para publicar labirintos e compartilhar com um link.',
  path: '/register',
  index: false,
})

export default async function Register() {
  const state = await getSessionState()
  if (state.status === 'authenticated') redirect('/dashboard')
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
      <RegisterForm />
    </>
  )
}
