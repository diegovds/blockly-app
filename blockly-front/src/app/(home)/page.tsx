import { HOME_PAGE_LIMIT, mazesQueryOptions } from '@/lib/mazes-query'
import { pageMetadata } from '@/lib/page-metadata'
import { parsePage } from '@/lib/page-param'
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from '@tanstack/react-query'
import type { Metadata } from 'next'
import { HomeClient } from './_components/HomeClient'

type Props = { searchParams: Promise<{ page?: string }> }

// Sem title: vale o default do layout (só o nome do site). A partir da
// página 2, cada página da lista é canônica de si mesma
export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const page = parsePage((await searchParams).page)
  return pageMetadata({
    description:
      'Crie, resolva e compartilhe jogos de labirinto com programação visual.',
    path: page > 1 ? `/?page=${page}` : '/',
  })
}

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
