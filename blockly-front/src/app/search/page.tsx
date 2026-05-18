import { Metadata } from 'next'
import SearchClient from './_components/SearchClient'

export const metadata: Metadata = { title: 'My BLOCKLY Maze | Busca' }

type Props = { searchParams: Promise<{ q?: string }> }

export default async function Search({ searchParams }: Props) {
  const { q: rawQ } = await searchParams
  const q = rawQ?.trim() ?? ''

  return (
    <main className="min-h-[calc(100vh-72px)] bg-background px-6 py-7 lg:px-9">
      <SearchClient q={q} />
    </main>
  )
}
