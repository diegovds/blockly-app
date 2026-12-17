import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { profileQueryOptions } from '@/lib/profile-query'
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from '@tanstack/react-query'
import { Metadata } from 'next'
import DashboardClient from './_components/DashboardClient'

export const metadata: Metadata = { title: 'My BLOCKLY Maze | Dashboard' }

export default async function Dashboard() {
  const session = await getSession()
  if (!session) redirect('/login')

  // A sessão já trouxe a página 1 do perfil: vai direto para o cache,
  // sem uma segunda chamada à API
  const queryClient = new QueryClient()
  queryClient.setQueryData(profileQueryOptions(1).queryKey, session.user)

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <DashboardClient />
    </HydrationBoundary>
  )
}
