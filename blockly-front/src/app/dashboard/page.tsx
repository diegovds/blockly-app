import { redirect } from 'next/navigation'
import { ServerUnavailable } from '@/app/_components/ServerUnavailable'
import { getSessionState } from '@/lib/auth'
import { parsePage } from '@/lib/page-param'
import { profileQueryOptions } from '@/lib/profile-query'
import { statsQueryOptions } from '@/lib/stats-query'
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from '@tanstack/react-query'
import { Metadata } from 'next'
import { pageMetadata } from '@/lib/page-metadata'
import DashboardClient from './_components/DashboardClient'

// Mesmo nome da navbar e do título da página
export const metadata: Metadata = pageMetadata({
  title: 'Meus jogos',
  description: 'Seus labirintos publicados e as estatísticas de quem jogou.',
  path: '/dashboard',
  index: false,
})

type Props = { searchParams: Promise<{ page?: string }> }

export default async function Dashboard({ searchParams }: Props) {
  const state = await getSessionState()
  // Back fora do ar não é sessão encerrada: avisa em vez de mandar ao login
  if (state.status === 'unavailable') return <ServerUnavailable />
  if (state.status !== 'authenticated') redirect('/login')
  const { session } = state

  // A sessão já trouxe a página 1 do perfil: vai direto para o cache, sem
  // uma segunda chamada à API. Outra página da URL (?page=2) é buscada aqui;
  // se falhar, o cliente busca de novo
  const page = parsePage((await searchParams).page)
  const queryClient = new QueryClient()
  queryClient.setQueryData(profileQueryOptions(1).queryKey, session.user)
  // Estatísticas junto, com o token da sessão; se falharem, o cliente tenta
  await Promise.all([
    page > 1 && queryClient.prefetchQuery(profileQueryOptions(page)),
    queryClient.prefetchQuery(
      statsQueryOptions({
        headers: { Authorization: `Bearer ${session.token}` },
      }),
    ),
  ])

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <DashboardClient />
    </HydrationBoundary>
  )
}
