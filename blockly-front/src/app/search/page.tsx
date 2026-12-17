import { searchMazesQueryOptions } from '@/lib/search-query'
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from '@tanstack/react-query'
import { Metadata } from 'next'
import SearchClient from './_components/SearchClient'

export const metadata: Metadata = { title: 'My BLOCKLY Maze | Busca' }

type Props = { searchParams: Promise<{ q?: string }> }

export default async function Search({ searchParams }: Props) {
  const { q: rawQ } = await searchParams
  const q = rawQ?.trim() ?? ''

  // Os resultados da 1ª página já vêm no HTML; se a API falhar, o cliente
  // busca de novo. Sem termo, não há o que buscar.
  const queryClient = new QueryClient()
  if (q) {
    await queryClient.prefetchQuery(
      searchMazesQueryOptions(q, {}, { cache: 'no-store' }),
    )
  }

  return (
    <main className="min-h-[calc(100vh-72px)] bg-background px-6 py-7 lg:px-9">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <SearchClient q={q} />
      </HydrationBoundary>
    </main>
  )
}
