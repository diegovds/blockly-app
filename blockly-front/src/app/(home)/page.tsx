import { HOME_PAGE_LIMIT, mazesQueryOptions } from '@/lib/mazes-query'
import { parsePage } from '@/lib/page-param'
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from '@tanstack/react-query'
import { HomeClient } from './_components/HomeClient'

// Sem title: vale o default do layout (só o nome do site)
export const metadata = {
  description:
    'Crie, resolva e compartilhe jogos de labirinto com programação visual.',
}

type Props = { searchParams: Promise<{ page?: string }> }

export default async function Home({ searchParams }: Props) {
  // A página da URL (?page=2) já vem no HTML; se a API falhar, o cliente
  // busca de novo.
  const page = parsePage((await searchParams).page)
  const queryClient = new QueryClient()
  await queryClient.prefetchQuery(
    mazesQueryOptions(page, HOME_PAGE_LIMIT, { cache: 'no-store' }),
  )

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <HomeClient />
    </HydrationBoundary>
  )
}
