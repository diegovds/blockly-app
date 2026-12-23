import type { Metadata } from 'next'

export const SITE_NAME = 'My BLOCKLY Maze'

export const SITE_DESCRIPTION =
  'Crie e compartilhe jogos de labirinto com programação visual em blocos.'

// Tamanho dos cards de link (WhatsApp, LinkedIn, X...)
export const OG_CARD = { width: 1200, height: 630 }

export const DEFAULT_OG_IMAGE = {
  url: '/opengraph-image.png',
  alt: SITE_NAME,
  ...OG_CARD,
}

/**
 * Título do card do link. O template do layout ('My BLOCKLY Maze | %s') só
 * completa o <title> da aba; openGraph e twitter levam o título pronto, no
 * mesmo formato
 */
export function shareTitle(title?: string) {
  return title ? `${SITE_NAME} | ${title}` : SITE_NAME
}

type PageMetadata = {
  /** Só o nome da página; sem ele, vale o default do layout */
  title?: string
  description?: string
  /** Caminho canônico da página (sem o domínio) */
  path: string
  /** false: página de conta ou de busca, fora dos buscadores */
  index?: boolean
}

/**
 * Metadados de uma página comum. O Next não mescla openGraph e twitter com
 * os do layout, troca o objeto inteiro: sem isso, o link de qualquer página
 * levaria o título e a descrição do site, sem URL própria.
 */
export function pageMetadata({
  title,
  description = SITE_DESCRIPTION,
  path,
  index = true,
}: PageMetadata): Metadata {
  const fullTitle = shareTitle(title)

  return {
    ...(title && { title }),
    description,
    alternates: { canonical: path },
    ...(!index && { robots: { index: false } }),
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'pt_BR',
      url: path,
      title: fullTitle,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [DEFAULT_OG_IMAGE.url],
    },
  }
}
