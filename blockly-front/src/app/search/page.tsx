import { parsePage } from '@/lib/page-param'
import { searchMazesQueryOptions } from '@/lib/search-query'
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from '@tanstack/react-query'
import { pageMetadata } from '@/lib/page-metadata'
import { Metadata } from 'next'
import SearchClient from './_components/SearchClient'

type Props = {
  searchParams: Promise<{ q?: string; codePage?: string; namePage?: string }>
}

// O termo vai no título, como no topo da página. Resultado de busca fica
// fora dos buscadores: muda a cada jogo novo e repete os cards da home
export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const q = (await searchParams).q?.trim() ?? ''
  return pageMetadata({
    title: q ? `Busca: ${q}` : 'Buscar jogos',
    description: q
      ? `Labirintos encontrados para "${q}" pelo nome ou pelo código.`
      : 'Encontre labirintos pelo nome ou pelo código de 6 caracteres.',
    path: q ? `/search?q=${encodeURIComponent(q)}` : '/search',
    index: false,
  })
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
    <div className="flex-1 bg-background px-4 py-6 sm:px-6 sm:py-7 lg:px-9">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <SearchClient q={q} />
      </HydrationBoundary>
    </div>
  )
}
