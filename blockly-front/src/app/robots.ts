import { env } from '@/lib/env'
import type { MetadataRoute } from 'next'

// Tudo liberado: as páginas de conta e de busca saem dos buscadores pelo
// noindex delas. Bloquear aqui impediria o buscador de ler esse noindex
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: new URL('/sitemap.xml', env.NEXT_PUBLIC_SITE_URL).href,
  }
}
