import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { parsePage } from '@/lib/page-param'
import { profileQueryOptions } from '@/lib/profile-query'
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from '@tanstack/react-query'
import { Metadata } from 'next'
import DashboardClient from './_components/DashboardClient'

export const metadata: Metadata = { title: 'My BLOCKLY Maze | Dashboard' }

type Props = { searchParams: Promise<{ page?: string }> }

export default async function Dashboard({ searchParams }: Props) {
  const session = await getSession()
  if (!session) redirect('/login')

  // A sessão já trouxe a página 1 do perfil: vai direto para o cache, sem
  // uma segunda chamada à API. Outra página da URL (?page=2) é buscada aqui;
  // se falhar, o cliente busca de novo
  const page = parsePage((await searchParams).page)
  const queryClient = new QueryClient()
  queryClient.setQueryData(profileQueryOptions(1).queryKey, session.user)
  if (page > 1) await queryClient.prefetchQuery(profileQueryOptions(page))

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <DashboardClient />
    </HydrationBoundary>
  )
}
