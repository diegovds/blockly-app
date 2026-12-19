import { parsePage } from '@/lib/page-param'
import { searchMazesQueryOptions } from '@/lib/search-query'
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from '@tanstack/react-query'
import { Metadata } from 'next'
import SearchClient from './_components/SearchClient'

export const metadata: Metadata = { title: 'My BLOCKLY Maze | Busca' }

type Props = {
  searchParams: Promise<{ q?: string; codePage?: string; namePage?: string }>
}

export default async function Search({ searchParams }: Props) {
  const { q: rawQ, ...pages } = await searchParams
  const q = rawQ?.trim() ?? ''

  // Os resultados das páginas da URL já vêm no HTML; se a API falhar, o cliente
  // busca de novo. Sem termo, não há o que buscar.
  const queryClient = new QueryClient()
  if (q) {
    await queryClient.prefetchQuery(
      searchMazesQueryOptions(
        q,
        {
          codePage: parsePage(pages.codePage),
          namePage: parsePage(pages.namePage),
        },
        { cache: 'no-store' },
      ),
    )
  }

  return (
    <div className="min-h-[calc(100vh-72px)] bg-background px-4 py-6 sm:px-6 sm:py-7 lg:px-9">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <SearchClient q={q} />
      </HydrationBoundary>
    </div>
  )
}
