import { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import LoginForm from './_components/LoginForm'

export const metadata: Metadata = { title: 'My BLOCKLY Maze | Login' }

export default async function Login() {
  const session = await getSession()
  if (session) redirect('/dashboard')

  return (
    <div className="flex items-center justify-center min-h-[80vh]">
      <LoginForm />
    </div>
  )
}
