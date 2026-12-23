import { getMazes } from '@/http/api'
import { env } from '@/lib/env'
import type { MetadataRoute } from 'next'

// 100 é o limite por página da API; 10 páginas cobrem 1.000 jogos
const PAGE_SIZE = 100
const MAX_PAGES = 10

async function mazeEntries(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = []
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { data, meta } = await getMazes({ page, limit: PAGE_SIZE })
    for (const maze of data) {
      entries.push({
        url: new URL(`/mazes/${maze.id}`, env.NEXT_PUBLIC_SITE_URL).href,
        lastModified: maze.createdAt,
      })
    }
    if (page >= meta.totalPages) break
  }
  return entries
}

/**
 * Páginas públicas: início, Sobre e a página de detalhes de cada jogo. Com o
 * back fora do ar, sai só o que não depende dele, em vez de um erro
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = (path: string) => new URL(path, env.NEXT_PUBLIC_SITE_URL).href
  const mazes = await mazeEntries().catch(() => [])
  return [{ url: site('/') }, { url: site('/about') }, ...mazes]
}
