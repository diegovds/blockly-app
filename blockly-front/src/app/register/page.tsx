import { Metadata } from 'next'
import { AuthSessionCleanup } from '@/components/AuthSessionCleanup'
import { redirect } from 'next/navigation'
import { getSessionState } from '@/lib/auth'
import RegisterForm from './_components/RegisterForm'

export const metadata: Metadata = { title: 'My BLOCKLY Maze | Cadastro' }

export default async function Register() {
  const { session, hasRejectedAuthToken } = await getSessionState()
  if (session) redirect('/dashboard')

  // Uma página protegida que achou o token inválido redireciona para cá numa
  // navegação do app, e o layout (com a navbar) não é renderizado de novo.
  // A limpeza apaga o cookie e dá refresh na árvore toda, navbar inclusive
  return (
    <>
      <AuthSessionCleanup hasRejectedAuthToken={hasRejectedAuthToken} />
      <RegisterForm />
    </>
  )
}
