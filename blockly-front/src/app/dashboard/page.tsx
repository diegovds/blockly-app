import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { Metadata } from 'next'
import DashboardClient from './_components/DashboardClient'

export const metadata: Metadata = { title: 'My BLOCKLY Maze | Dashboard' }

export default async function Dashboard() {
  const session = await getSession()
  if (!session) redirect('/login')

  return <DashboardClient user={session.user} token={session.token} />
}
