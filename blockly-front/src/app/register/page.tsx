import { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import RegisterForm from './_components/RegisterForm'

export const metadata: Metadata = { title: 'My BLOCKLY Maze | Cadastro' }

export default async function Register() {
  const session = await getSession()
  if (session) redirect('/dashboard')

  return (
    <div className="flex items-center justify-center min-h-[80vh]">
      <RegisterForm />
    </div>
  )
}
