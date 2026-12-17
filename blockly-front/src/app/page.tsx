import { HOME_PAGE_LIMIT, mazesQueryOptions } from '@/lib/mazes-query'
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from '@tanstack/react-query'
import { HomeClient } from './_components/HomeClient'

export const metadata = {
  title: 'My Blockly Maze',
  description:
    'Crie, resolva e compartilhe jogos de labirinto com programação visual.',
}

export default async function Home() {
  // A página 1 já vem no HTML; se a API falhar, o cliente busca de novo.
  const queryClient = new QueryClient()
  await queryClient.prefetchQuery(
    mazesQueryOptions(1, HOME_PAGE_LIMIT, { cache: 'no-store' }),
  )

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <HomeClient />
    </HydrationBoundary>
  )
}
